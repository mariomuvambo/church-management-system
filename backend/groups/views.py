from rest_framework import generics
from rest_framework.filters import SearchFilter
from rest_framework.permissions import (
    IsAuthenticated
)
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    Group,
    GroupMember
)

from .serializers import (
    GroupSerializer,
    GroupMemberSerializer
)


#Grupos
class GroupListCreateView(
    generics.ListCreateAPIView
):
    queryset = (
        Group.objects.all()
        .order_by("name")
    )

    serializer_class = GroupSerializer

    permission_classes = [
        IsAuthenticated
    ]

    filter_backends = [
        SearchFilter
    ]

    search_fields = [
        "name",
        "description",
    ]

#detail de grupo
class GroupDetailView(
    generics.RetrieveUpdateDestroyAPIView
):

    queryset = Group.objects.all()

    serializer_class = GroupSerializer

    permission_classes = [
        IsAuthenticated
    ]

#membros de grupo


class GroupMemberListCreateView(
    generics.ListCreateAPIView
):
    serializer_class = GroupMemberSerializer

    permission_classes = [
        IsAuthenticated
    ]

    def get_queryset(self):
        queryset = (
            GroupMember.objects.all()
            .order_by("-id")
        )

        group_id = self.request.query_params.get(
            "group"
        )

        if group_id:
            queryset = queryset.filter(
                group_id=group_id
            )

        return queryset
#actualizar participação do membro no grupo
class GroupMemberDetailView(
    generics.RetrieveUpdateDestroyAPIView
):

    queryset = (
        GroupMember.objects.all()
    )

    serializer_class = (
        GroupMemberSerializer
    )

    permission_classes = [
        IsAuthenticated
    ]

#detalhes do grupo com membros
class GroupDashboardView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def get(self, request):

        groups = Group.objects.count()

        memberships = (
            GroupMember.objects.count()
        )

        leaders = (
            GroupMember.objects.filter(
                leadership=True
            ).count()
        )

        return Response({
            "groups": groups,
            "memberships": memberships,
            "leaders": leaders
        })
