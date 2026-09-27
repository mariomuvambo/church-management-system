from django.db.models import Count, F, ProtectedError, Q, Sum
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import (
    FINANCE_ROLES,
    FinanceWriteOwnRead,
    IsFinanceTeam,
    has_role,
)
from notifications.models import Notification
from notifications.services import notify

from .models import Contribution, ContributionCategory
from .serializers import ContributionCategorySerializer, ContributionSerializer


# ---------- Categorias ----------

class ContributionCategoryListCreateView(generics.ListCreateAPIView):
    """GET ?active=1 só as ativas (para o formulário)."""

    serializer_class = ContributionCategorySerializer
    permission_classes = [IsFinanceTeam]

    def get_queryset(self):
        qs = ContributionCategory.objects.all().order_by("-active", "name")
        if self.request.query_params.get("active") in ("1", "true"):
            qs = qs.filter(active=True)
        return qs


class ContributionCategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = ContributionCategory.objects.all()
    serializer_class = ContributionCategorySerializer
    permission_classes = [IsFinanceTeam]

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "Esta categoria já tem contribuições. Desative-a em vez de a apagar."},
                status=status.HTTP_400_BAD_REQUEST,
            )


# ---------- Contribuições ----------

def contributions_for(user):
    qs = Contribution.objects.select_related("member", "category", "created_by")
    if not has_role(user, FINANCE_ROLES):
        # Cada membro só vê as suas próprias contribuições
        qs = qs.filter(member__user=user)
    return qs


class ContributionListCreateView(generics.ListCreateAPIView):
    """GET ?member=  ?category=  ?month=  ?year=  ?search= (nome ou recibo)"""

    serializer_class = ContributionSerializer
    permission_classes = [FinanceWriteOwnRead]

    def get_queryset(self):
        qs = contributions_for(self.request.user)
        p = self.request.query_params

        if p.get("member"):
            qs = qs.filter(member_id=p["member"])
        if p.get("category"):
            qs = qs.filter(category_id=p["category"])
        if p.get("month"):
            qs = qs.filter(contribution_date__month=p["month"])
        if p.get("year"):
            qs = qs.filter(contribution_date__year=p["year"])
        if p.get("search"):
            term = p["search"].strip()
            qs = qs.filter(
                Q(receipt_number__icontains=term)
                | Q(member__first_name__icontains=term)
                | Q(member__last_name__icontains=term)
                | Q(member__member_code__icontains=term)
            )

        return qs.order_by("-contribution_date", "-id")

    def perform_create(self, serializer):
        row = serializer.save(created_by=self.request.user)

        # Recibo digital: avisa o membro no sino e no telemóvel
        member_user = getattr(row.member, "user", None)
        if member_user:
            notify(
                member_user,
                title="Contribuição recebida",
                body=f"{row.amount} MT · {row.category.name} · recibo {row.receipt_number}. Obrigado!",
                kind=Notification.Kind.SYSTEM,
                data={"route": "/contributions"},
                email=False,
            )


class ContributionDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ContributionSerializer
    permission_classes = [FinanceWriteOwnRead]

    def get_queryset(self):
        return contributions_for(self.request.user)


class ContributionDashboardView(APIView):
    permission_classes = [IsFinanceTeam]

    def get(self, request):
        today = timezone.localdate()
        month_qs = Contribution.objects.filter(
            contribution_date__month=today.month, contribution_date__year=today.year
        )

        return Response({
            "total_contributions": Contribution.objects.aggregate(t=Sum("amount"))["t"] or 0,
            "this_month": month_qs.aggregate(t=Sum("amount"))["t"] or 0,
            "this_month_count": month_qs.count(),
            "contributors": Contribution.objects.values("member").distinct().count(),
            "by_category": list(
                Contribution.objects.values(category_name=F("category__name"))
                .annotate(total=Sum("amount"), count=Count("id"))
                .order_by("-total")
            ),
        })