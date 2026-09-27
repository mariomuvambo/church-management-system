from django.db.models import Count
from django.utils import timezone
from rest_framework import generics
from rest_framework.filters import SearchFilter
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import (
    STAFF_ROLES,
    CanManageMembers,
    IsParishStaff,
    has_role,
)

from .models import Sacrament
from .serializers import SacramentSerializer


def visible_sacraments(user):
    """Equipa paroquial vê todos; MEMBRO só vê os seus."""
    qs = Sacrament.objects.select_related("member", "created_by")
    if has_role(user, STAFF_ROLES):
        return qs
    return qs.filter(member__user=user)


class SacramentListCreateView(generics.ListCreateAPIView):
    """GET lista (filtros: ?type=BAPTISM, ?member=3, ?year=2026, ?search=)."""

    serializer_class = SacramentSerializer
    permission_classes = [CanManageMembers]

    filter_backends = [SearchFilter]
    search_fields = [
        "member__first_name",
        "member__last_name",
        "member__member_code",
        "celebrant",
    ]

    def get_queryset(self):
        qs = visible_sacraments(self.request.user)
        params = self.request.query_params

        if params.get("type"):
            qs = qs.filter(sacrament_type=params["type"])
        if params.get("member"):
            qs = qs.filter(member_id=params["member"])
        if params.get("year"):
            qs = qs.filter(date__year=params["year"])

        return qs.order_by("-date", "-id")

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class SacramentDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Ver: quem o pode ver. Editar: secretaria/padre/admin. Apagar: padre/admin."""

    serializer_class = SacramentSerializer
    permission_classes = [CanManageMembers]

    def get_queryset(self):
        return visible_sacraments(self.request.user)


class SacramentDashboardView(APIView):
    """Totais por tipo, numa só consulta. Só para a equipa paroquial."""

    permission_classes = [IsParishStaff]

    def get(self, request):
        counts = dict(
            Sacrament.objects.values_list("sacrament_type")
            .annotate(n=Count("id"))
            .values_list("sacrament_type", "n")
        )
        T = Sacrament.SacramentType

        return Response({
            "baptisms": counts.get(T.BAPTISM, 0),
            "communions": counts.get(T.COMMUNION, 0),
            "confirmations": counts.get(T.CONFIRMATION, 0),
            "marriages": counts.get(T.MARRIAGE, 0),
            "total": sum(counts.values()),
            "this_year": Sacrament.objects.filter(
                date__year=timezone.localdate().year
            ).count(),
        })