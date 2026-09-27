from django.db.models import Count, OuterRef, Prefetch, Q, Subquery
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.filters import SearchFilter
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import (
    MEMBER_MANAGER_ROLES,
    STAFF_ROLES,
    CanManageMembers,
    IsParishStaff,
    has_role,
)
from notifications.models import Notification
from notifications.services import notify

from .models import Group, GroupMember
from .serializers import GroupMemberSerializer, GroupSerializer


def is_manager(user):
    return has_role(user, MEMBER_MANAGER_ROLES)


def leads(user, group_id):
    """O utilizador é líder deste grupo?"""
    return GroupMember.objects.filter(
        group_id=group_id, member__user=user, leadership=True
    ).exists()


def can_manage_members_of(user, group_id):
    """Adicionar e remover pessoas: equipa de gestão ou líder do grupo."""
    return is_manager(user) or leads(user, group_id)


def groups_for(user):
    mine = GroupMember.objects.filter(group=OuterRef("pk"), member__user=user)
    qs = (
        Group.objects.annotate(
            member_count=Count("members", distinct=True),
            my_membership_id=Subquery(mine.values("id")[:1]),
            my_leadership=Subquery(mine.values("leadership")[:1]),
        )
        .prefetch_related(
            Prefetch(
                "members",
                queryset=GroupMember.objects.filter(leadership=True).select_related("member"),
                to_attr="leader_rows",
            )
        )
    )
    if not has_role(user, STAFF_ROLES):
        qs = qs.filter(active=True)
    return qs


# ---------- Grupos ----------

class GroupListCreateView(generics.ListCreateAPIView):
    """GET ?search=  ?mine=1 (só os meus grupos)"""

    serializer_class = GroupSerializer
    permission_classes = [CanManageMembers]
    filter_backends = [SearchFilter]
    search_fields = ["name", "description"]

    def get_queryset(self):
        qs = groups_for(self.request.user)
        if self.request.query_params.get("mine") in ("1", "true"):
            qs = qs.filter(members__member__user=self.request.user)
        return qs.order_by("-active", "name")

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class GroupDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Editar: secretaria/padre/admin. Apagar: padre/admin."""

    serializer_class = GroupSerializer
    permission_classes = [CanManageMembers]

    def get_queryset(self):
        return groups_for(self.request.user)


class JoinGroupView(APIView):
    """O próprio membro junta-se (POST) ou sai (DELETE)."""

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        group = get_object_or_404(Group, pk=pk, active=True)
        member = getattr(request.user, "member", None)
        if member is None:
            return Response(
                {"detail": "A sua conta ainda não está ligada a uma ficha de membro."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        row, _ = GroupMember.objects.get_or_create(group=group, member=member)
        return Response({"id": row.id, "leadership": row.leadership}, status=status.HTTP_201_CREATED)

    def delete(self, request, pk):
        member = getattr(request.user, "member", None)
        if member is not None:
            GroupMember.objects.filter(group_id=pk, member=member).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ---------- Membros dos grupos ----------

class GroupMemberListCreateView(generics.ListCreateAPIView):
    """GET ?group=3. A equipa vê tudo; os outros veem os seus grupos e os líderes."""

    serializer_class = GroupMemberSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        qs = GroupMember.objects.select_related("member", "group")

        if not has_role(user, STAFF_ROLES):
            my_groups = GroupMember.objects.filter(member__user=user).values("group_id")
            qs = qs.filter(Q(group_id__in=my_groups) | Q(leadership=True))

        group_id = self.request.query_params.get("group")
        if group_id:
            qs = qs.filter(group_id=group_id)

        return qs.order_by("-leadership", "member__first_name", "member__last_name")

    def perform_create(self, serializer):
        user = self.request.user
        group = serializer.validated_data["group"]

        if not can_manage_members_of(user, group.pk):
            raise PermissionDenied("Só a equipa paroquial ou um líder deste grupo pode adicionar membros.")

        # Só a equipa de gestão escolhe líderes
        if serializer.validated_data.get("leadership") and not is_manager(user):
            raise PermissionDenied("Só a secretaria, o padre ou um administrador pode escolher líderes.")

        row = serializer.save()

        # Avisa a pessoa, se foi outra pessoa a adicioná-la
        member_user = getattr(row.member, "user", None)
        if member_user and member_user.pk != user.pk:
            notify(
                member_user,
                title=f"Faz agora parte de {group.name}",
                body="Foi adicionado a este grupo da paróquia.",
                kind=Notification.Kind.SYSTEM,
                data={"route": f"/groups/{group.pk}"},
            )


class GroupMemberDetailView(generics.RetrieveUpdateDestroyAPIView):
    """PATCH (liderança): equipa de gestão. DELETE: gestão ou líder, exceto remover líderes."""

    serializer_class = GroupMemberSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return GroupMember.objects.select_related("member", "group")

    def perform_update(self, serializer):
        if not is_manager(self.request.user):
            raise PermissionDenied("Só a secretaria, o padre ou um administrador pode escolher líderes.")

        was_leader = serializer.instance.leadership
        row = serializer.save()

        member_user = getattr(row.member, "user", None)
        if row.leadership and not was_leader and member_user:
            notify(
                member_user,
                title=f"É agora líder de {row.group.name}",
                body="Pode adicionar e remover membros deste grupo na app.",
                kind=Notification.Kind.SYSTEM,
                data={"route": f"/groups/{row.group_id}"},
            )

    def perform_destroy(self, instance):
        user = self.request.user
        if is_manager(user):
            instance.delete()
            return
        if not leads(user, instance.group_id):
            raise PermissionDenied("Só a equipa paroquial ou um líder deste grupo pode remover membros.")
        if instance.leadership:
            raise PermissionDenied("Só a secretaria, o padre ou um administrador pode remover um líder.")
        instance.delete()


# ---------- Painel ----------

class GroupDashboardView(APIView):
    permission_classes = [IsParishStaff]

    def get(self, request):
        return Response({
            "groups": Group.objects.filter(active=True).count(),
            "memberships": GroupMember.objects.filter(group__active=True).count(),
            "leaders": GroupMember.objects.filter(group__active=True, leadership=True).count(),
            "without_leader": Group.objects.filter(active=True)
            .exclude(members__leadership=True)
            .count(),
        })