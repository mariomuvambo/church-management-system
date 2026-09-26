from decimal import Decimal

from django.db import transaction
from django.db.models import ProtectedError, Sum
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsFinanceTeam
from contributions.models import Contribution

from .models import Expense, ExpenseCategory, FinancialGoal, GoalContribution
from .serializers import (
    ExpenseCategorySerializer,
    ExpenseSerializer,
    FinanceDashboardSerializer,
    FinancialGoalSerializer,
    GoalContributionSerializer,
)
from .serializers.reports import (
    FinancialReportDetailsSerializer,
    FinancialReportSerializer,
)
from .services.reports import ReportService

# Toda esta app é da tesouraria: ver/registar = admin, padre, tesoureiro;
# apagar = admin, tesoureiro (regra dentro do IsFinanceTeam).
#
# As operações simples (listar, criar, editar, apagar) usam a base de dados
# diretamente. Os serviços antigos chamados aqui antes (CategoryService.list,
# ExpenseService.list/update_expense/delete_expense) não existiam e davam erro 500.


MONTHS_PT = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
]


def recalculate_goal(goal):
    """O valor atual de uma meta é sempre a soma dos seus contributos."""
    goal.current_amount = goal.contributions.aggregate(t=Sum("amount"))["t"] or 0
    goal.save(update_fields=["current_amount"])


class ExpenseCategoryViewSet(viewsets.ModelViewSet):
    """GET ?active=1 só as ativas."""

    serializer_class = ExpenseCategorySerializer
    permission_classes = [IsFinanceTeam]

    def get_queryset(self):
        qs = ExpenseCategory.objects.all().order_by("-active", "name")
        if self.request.query_params.get("active") in ("1", "true"):
            qs = qs.filter(active=True)
        return qs

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "Esta categoria já tem despesas. Desative-a em vez de a apagar."},
                status=status.HTTP_400_BAD_REQUEST,
            )


class ExpenseViewSet(viewsets.ModelViewSet):
    """GET ?month=9&year=2026  ?category=3"""

    serializer_class = ExpenseSerializer
    permission_classes = [IsFinanceTeam]

    def get_queryset(self):
        qs = Expense.objects.select_related("category", "created_by")
        p = self.request.query_params
        if p.get("month"):
            qs = qs.filter(expense_date__month=p["month"])
        if p.get("year"):
            qs = qs.filter(expense_date__year=p["year"])
        if p.get("category"):
            qs = qs.filter(category_id=p["category"])
        return qs.order_by("-expense_date", "-id")

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=False, methods=["get"])
    def dashboard(self, request):
        """Resumo de um mês (?month=9&year=2026). Sem parâmetros: o mês atual.
        Calculado aqui diretamente: o FinanceDashboardService dava erro 500."""
        today = timezone.localdate()
        try:
            month = int(request.query_params.get("month") or today.month)
            year = int(request.query_params.get("year") or today.year)
            if not 1 <= month <= 12:
                raise ValueError
        except ValueError:
            return Response({"detail": "Mês e ano inválidos."}, status=status.HTTP_400_BAD_REQUEST)

        month_expenses = Expense.objects.filter(expense_date__year=year, expense_date__month=month)
        month_income = Contribution.objects.filter(contribution_date__year=year, contribution_date__month=month)

        income = month_income.aggregate(t=Sum("amount"))["t"] or Decimal("0")
        expenses = month_expenses.aggregate(t=Sum("amount"))["t"] or Decimal("0")
        balance = income - expenses

        # Despesas do mês por categoria, com a percentagem de cada uma
        categories = [
            {
                "id": row["category__id"],
                "name": row["category__name"],
                "amount": row["total"],
                "percentage": round(float(row["total"]) / float(expenses) * 100, 1) if expenses else 0.0,
            }
            for row in month_expenses.values("category__id", "category__name")
            .annotate(total=Sum("amount"))
            .order_by("-total")
        ]

        latest = [
            {
                "id": e.id,
                "description": e.description,
                "amount": e.amount,
                "category": {"id": e.category_id, "name": e.category.name},
                "date": e.expense_date.isoformat(),
                "created_by": (e.created_by.get_full_name() or e.created_by.email) if e.created_by else "",
            }
            for e in month_expenses.select_related("category", "created_by").order_by("-expense_date", "-id")[:5]
        ]

        # Os 6 meses até ao escolhido, para o gráfico de evolução
        evolution = []
        for i in range(5, -1, -1):
            m, y = month - i, year
            while m < 1:
                m += 12
                y -= 1
            inc = Contribution.objects.filter(contribution_date__year=y, contribution_date__month=m).aggregate(t=Sum("amount"))["t"] or Decimal("0")
            exp = Expense.objects.filter(expense_date__year=y, expense_date__month=m).aggregate(t=Sum("amount"))["t"] or Decimal("0")
            evolution.append({"month": f"{y}-{m:02d}", "income": inc, "expenses": exp})

        goals = FinancialGoal.objects.filter(active=True).order_by("-created_at")
        goals_progress = [
            {
                "id": g.id,
                "title": g.title,
                "progress": min(100.0, float(g.current_amount) / float(g.target_amount) * 100) if g.target_amount else 0.0,
                "current_amount": float(g.current_amount),
                "target_amount": float(g.target_amount),
            }
            for g in goals
        ]

        data = {
            "period": {"month": month, "year": year, "label": f"{MONTHS_PT[month - 1]} {year}"},
            "summary": {
                "income": income,
                "expenses": expenses,
                "balance": balance,
                "status": "positive" if balance >= 0 else "negative",
            },
            "categories": categories,
            "latest_expenses": latest,
            "monthly_evolution": evolution,
            "charts": {
                "income_vs_expense": [
                    {"month": r["month"], "income": float(r["income"]), "expenses": float(r["expenses"])} for r in evolution
                ],
                "expense_by_category": [
                    {"id": c["id"], "name": c["name"], "amount": float(c["amount"]), "percentage": c["percentage"]}
                    for c in categories
                ],
                "goals_progress": goals_progress,
            },
        }
        return Response(FinanceDashboardSerializer(data).data)


class GoalContributionViewSet(viewsets.ModelViewSet):
    """Só registar e consultar: editar ou apagar deixaria a meta com o valor errado.
    Para corrigir um engano, regista-se um contributo de acerto."""

    serializer_class = GoalContributionSerializer
    permission_classes = [IsFinanceTeam]
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        qs = GoalContribution.objects.select_related("goal").order_by("-id")
        goal_id = self.request.query_params.get("goal")
        return qs.filter(goal_id=goal_id) if goal_id else qs

    def perform_create(self, serializer):
        with transaction.atomic():
            row = serializer.save()
            recalculate_goal(row.goal)


class FinancialGoalViewSet(viewsets.ModelViewSet):

    serializer_class = FinancialGoalSerializer
    permission_classes = [IsFinanceTeam]

    def get_queryset(self):
        return (
            FinancialGoal.objects.prefetch_related("contributions")
            .select_related("created_by")
            .order_by("-active", "-created_at")
        )

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class FinancialReportView(APIView):
    permission_classes = [IsFinanceTeam]

    def get(self, request):
        data = ReportService.build(
            start_date=request.query_params.get("start_date"),
            end_date=request.query_params.get("end_date"),
        )
        return Response(FinancialReportSerializer(data).data)


class FinancialReportDetailsView(APIView):
    permission_classes = [IsFinanceTeam]

    def get(self, request):
        data = ReportService.details(
            start_date=request.query_params.get("start_date"),
            end_date=request.query_params.get("end_date"),
        )
        return Response(FinancialReportDetailsSerializer(data).data)