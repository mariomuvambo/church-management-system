from django.db.models import Sum, F

from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from contributions.models import Contribution
from django.db.models.functions import ExtractMonth

from .models import (
    ExpenseCategory,
    Expense,
    FinancialGoal,
    GoalContribution
)

from .serializers import (
    ExpenseCategorySerializer,
    ExpenseSerializer,
    FinancialGoalSerializer,
    GoalContributionSerializer,
)



class ExpenseCategoryViewSet(
    viewsets.ModelViewSet
):

    queryset = ExpenseCategory.objects.all()
    serializer_class = ExpenseCategorySerializer
    permission_classes = [IsAuthenticated]


class ExpenseViewSet(
    viewsets.ModelViewSet
):
    
    

    queryset = Expense.objects.all().order_by(
        "-expense_date"
    )

    serializer_class = ExpenseSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(
        self,
        serializer
    ):
        serializer.save(
            created_by=self.request.user
        )

    @action(
    detail=False,
    methods=["get"]
)
    
    def dashboard(self, request):

        month = request.query_params.get("month")
        year = request.query_params.get("year")

        if month:
            month = int(month)

        if year:
            year = int(year)

        contributions = Contribution.objects.all()
        expenses = Expense.objects.all()

        if month:
            contributions = contributions.filter(
                contribution_date__month=month
            )

            expenses = expenses.filter(
                expense_date__month=month
            )

        if year:
            contributions = contributions.filter(
                contribution_date__year=year
            )

            expenses = expenses.filter(
                expense_date__year=year
            )

        total_income = (
            contributions.aggregate(
                total=Sum("amount")
            )["total"] or 0
        )

        total_expenses = (
            expenses.aggregate(
                total=Sum("amount")
            )["total"] or 0
        )

        balance = (
            total_income -
            total_expenses
        )

        expenses_by_category = (
            expenses
            .values(
                category_name=F("category__name")
            )
            .annotate(
                total=Sum("amount")
            )
            .order_by("-total")
        )

        latest_expenses = (
            expenses
            .order_by("-expense_date")[:5]
            .values(
                "description",
                "amount",
                "expense_date"
            )
        )

        return Response({
            "income": total_income,
            "expenses": total_expenses,
            "balance": balance,
            "by_category": expenses_by_category,
            "latest_expenses": latest_expenses,
            "month": month,
            "year": year,
        })
    
    @action(
    detail=False,
    methods=["get"]
)
    def monthly_summary(self, request):

        income_data = (
            Contribution.objects
            .annotate(
                month=ExtractMonth(
                    "contribution_date"
                )
            )
            .values("month")
            .annotate(
                total=Sum("amount")
            )
            .order_by("month")
        )

        expense_data = (
            Expense.objects
            .annotate(
                month=ExtractMonth(
                    "expense_date"
                )
            )
            .values("month")
            .annotate(
                total=Sum("amount")
            )
            .order_by("month")
        )

        return Response({
            "income": income_data,
            "expenses": expense_data,
        })



class GoalContributionViewSet(
    viewsets.ModelViewSet
):

    queryset = GoalContribution.objects.all()

    serializer_class = (
        GoalContributionSerializer
    )

    permission_classes = [
        IsAuthenticated
    ]

    def perform_create(
        self,
        serializer
    ):

        contribution = serializer.save()

        goal = contribution.goal

        goal.current_amount += (
            contribution.amount
        )

        goal.save()

class FinancialGoalViewSet(
    viewsets.ModelViewSet
):

    queryset = FinancialGoal.objects.all()

    serializer_class = FinancialGoalSerializer

    permission_classes = [
        IsAuthenticated
    ]

    @action(
        detail=True,
        methods=["get"]
    )
    def contributions(self, request, pk=None):

        goal = self.get_object()

        serializer = GoalContributionSerializer(
            goal.contributions.all().order_by(
                "-contribution_date"
            ),
            many=True
        )

        return Response(serializer.data)
    

    @contributions.mapping.post
    def add_contribution(
        self,
        request,
        pk=None
    ):

        goal = self.get_object()

        serializer = GoalContributionSerializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        contribution = serializer.save(
            goal=goal
        )

        goal.current_amount += contribution.amount
        goal.save()

        return Response(
            GoalContributionSerializer(
                contribution
            ).data
        )