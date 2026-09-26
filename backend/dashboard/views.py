from django.db.models import Sum
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import FINANCE_ROLES, IsParishStaff, has_role
from contributions.models import Contribution
from dashboard.serializers import DashboardSerializer
from events.models import Event
from finance.models import Expense, FinancialGoal
from groups.models import Group
from members.models import Family, Member
from sacraments.models import Sacrament


class SystemDashboardView(APIView):
    """Painel inicial. A equipa vê os números da comunidade;
    só a tesouraria (admin, padre, tesoureiro) vê o dinheiro e as metas."""

    permission_classes = [IsParishStaff]

    def get(self, request):
        finance_visible = has_role(request.user, FINANCE_ROLES)

        members = Member.objects.count()
        active_members = Member.objects.filter(active=True).count()

        if finance_visible:
            income = Contribution.objects.aggregate(t=Sum("amount"))["t"] or 0
            expenses = Expense.objects.aggregate(t=Sum("amount"))["t"] or 0
            goals = FinancialGoal.objects.filter(active=True).order_by("-created_at")
        else:
            income = expenses = 0
            goals = FinancialGoal.objects.none()

        data = {
            "summary": {
                "members": members,
                "families": Family.objects.count(),
                "events": Event.objects.filter(active=True).count(),
                "groups": Group.objects.filter(active=True).count(),
                "sacraments": Sacrament.objects.count(),
            },
            "finance": {
                "income": income,
                "expenses": expenses,
                "balance": income - expenses,
            },
            # Antes somava tudo e dividia por 100 (passava dos 100%).
            # Agora é uma medida real: a parte da comunidade que está ativa.
            "parish_progress": {
                "title": "Membros ativos",
                "current": active_members,
                "target": members,
                "percent": round(active_members / members * 100, 1) if members else 0,
            },
            "goals": goals,
        }

        payload = dict(DashboardSerializer(instance=data).data)
        if not finance_visible:
            # Nem sequer enviamos os campos de dinheiro a quem não os pode ver
            payload["finance"] = None
            payload["goals"] = []
        return Response(payload)