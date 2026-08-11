from django.db.models import Sum

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from finance.models import Expense, FinancialGoal
from finance.serializers import DashboardGoalSerializer

from members.models import Member, Family
from sacraments.models import Sacrament
from contributions.models import Contribution
from events.models import Event
from groups.models import Group

from dashboard.serializers import DashboardSerializer


class SystemDashboardView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        members = Member.objects.count()
        families = Family.objects.count()
        sacraments = Sacrament.objects.count()
        events = Event.objects.count()
        groups = Group.objects.count()

        income = (
            Contribution.objects.aggregate(
                total=Sum("amount")
            )["total"] or 0
        )

        expenses = (
            Expense.objects.aggregate(
                total=Sum("amount")
            )["total"] or 0
        )

        balance = income - expenses

        active_goals = FinancialGoal.objects.filter(
            active=True
        ).order_by("-created_at")

        current = (
            members +
            families +
            sacraments +
            events +
            groups
        )

        target = 100

        percent = round(
            (current / target) * 100,
            2
        )if target else 0
        data = {
            "summary": {
                "members": members,
                "families": families,
                "events": events,
                "groups": groups,
                "sacraments": sacraments,
            },

            "finance": {
                "income": income,
                "expenses": expenses,
                "balance": balance,
            },

            "parish_progress": {
                "title": "Progresso da Paróquia",
                "current": current,
                "target": target,
                "percent": percent,
            },

            "goals": active_goals,
        }

        serializer = DashboardSerializer(instance=data)

        return Response(serializer.data)
