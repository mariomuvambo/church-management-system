from django.shortcuts import get_object_or_404
from rest_framework import generics
from rest_framework.filters import SearchFilter
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import (
    STAFF_ROLES,
    CanManageMembers,
    IsParishStaff,
    has_role,
)
from sacraments.models import Sacrament
from sacraments.serializers import SacramentSerializer

from .models import Family, Member
from .serializers import MemberSerializer


def visible_members(user):
    """Membros que este utilizador pode ver.
    Equipa paroquial: todos. MEMBRO: só o próprio registo."""
    qs = Member.objects.select_related("family", "user")

    if has_role(user, STAFF_ROLES):
        return qs

    return qs.filter(user=user)


class MemberListCreateView(generics.ListCreateAPIView):

    serializer_class = MemberSerializer
    permission_classes = [CanManageMembers]

    filter_backends = [SearchFilter]
    search_fields = [
        "first_name",
        "last_name",
        "member_code",
        "phone",
        "email",
    ]

    def get_queryset(self):
        return visible_members(self.request.user).order_by("-id")


class MemberDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = MemberSerializer
    permission_classes = [CanManageMembers]

    def get_queryset(self):
        # Um MEMBRO que tente abrir outro id recebe 404, não os dados
        return visible_members(self.request.user)

    def perform_destroy(self, instance):
        # Desativa em vez de apagar: sacramentos, contribuições e grupos
        # continuam ligados ao membro e o histórico não se perde.
        instance.active = False
        instance.save(update_fields=["active", "updated_at"])


class MemberDashboardView(APIView):

    permission_classes = [IsParishStaff]

    def get(self, request):
        return Response({
            "total_members": Member.objects.count(),
            "active_members": Member.objects.filter(active=True).count(),
            "inactive_members": Member.objects.filter(active=False).count(),
            "families": Family.objects.count(),
        })


class MemberSacramentHistoryView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, member_id):
        # Mesma regra de visibilidade: um MEMBRO só vê os próprios sacramentos
        member = get_object_or_404(visible_members(request.user), pk=member_id)

        sacraments = Sacrament.objects.filter(member=member).order_by("date")

        return Response(SacramentSerializer(sacraments, many=True).data)