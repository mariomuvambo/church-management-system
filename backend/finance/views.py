from django.db.models import Sum, F

from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from contributions.models import Contribution

from .models import (
    ExpenseCategory,
    Expense
)

from .serializers import (
    ExpenseCategorySerializer,
    ExpenseSerializer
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

        total_income = (
            Contribution.objects.aggregate(
                total=Sum("amount")
            )["total"] or 0
        )

        total_expenses = (
            Expense.objects.aggregate(
                total=Sum("amount")
            )["total"] or 0
        )

        balance = (
            total_income - total_expenses
        )

        expenses_by_category = (
            Expense.objects
            .values(
                category_name=F("category__name")
            )
            .annotate(
                total=Sum("amount")
            )
        )

        return Response({
            "income": total_income,
            "expenses": total_expenses,
            "balance": balance,
            "by_category": expenses_by_category
        })