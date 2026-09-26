from django.db.models import ProtectedError
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsFinanceTeam

from .models import ExpenseCategory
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
from .services.categories import CategoryService
from .services.dashboard import FinanceDashboardService
from .services.expenses import ExpenseService
from .services.goals import GoalService
from .services.reports import ReportService

# Toda esta app é da tesouraria: ver/registar = admin, padre, tesoureiro;
# apagar = admin, tesoureiro (regra dentro do IsFinanceTeam).


class ExpenseCategoryViewSet(viewsets.ModelViewSet):

    serializer_class = ExpenseCategorySerializer
    permission_classes = [IsFinanceTeam]

    def get_queryset(self):
        return CategoryService.list()

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "Esta categoria já tem despesas. Desative-a em vez de a apagar."},
                status=status.HTTP_400_BAD_REQUEST,
            )


class ExpenseViewSet(viewsets.ModelViewSet):

    serializer_class = ExpenseSerializer
    permission_classes = [IsFinanceTeam]

    def get_queryset(self):
        return ExpenseService.list()

    def perform_create(self, serializer):
        ExpenseService.create_expense(serializer, self.request.user)

    def perform_update(self, serializer):
        ExpenseService.update_expense(serializer)

    def perform_destroy(self, instance):
        ExpenseService.delete_expense(instance)

    @action(detail=False, methods=["get"])
    def dashboard(self, request):
        month = request.query_params.get("month")
        year = request.query_params.get("year")

        try:
            month = int(month) if month else None
            year = int(year) if year else None
        except ValueError:
            return Response(
                {"detail": "Mês e ano têm de ser números."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        data = FinanceDashboardService(month=month, year=year).build()
        return Response(FinanceDashboardSerializer(data).data)


class GoalContributionViewSet(viewsets.ModelViewSet):
    """Só registar e consultar. Editar ou apagar deixaria o valor da meta errado,
    porque o total é somado no momento do registo."""

    serializer_class = GoalContributionSerializer
    permission_classes = [IsFinanceTeam]
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        return GoalService.repository.get_contributions()

    def perform_create(self, serializer):
        GoalService.add_contribution(serializer)


class FinancialGoalViewSet(viewsets.ModelViewSet):

    serializer_class = FinancialGoalSerializer
    permission_classes = [IsFinanceTeam]

    def get_queryset(self):
        return GoalService.repository.get_goals()

    def perform_create(self, serializer):
        GoalService.create_goal(serializer, self.request.user)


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