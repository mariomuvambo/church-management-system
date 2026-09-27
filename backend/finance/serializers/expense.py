from rest_framework import serializers

from ..models import (
    ExpenseCategory,
    Expense
)
from django.utils import timezone


class ExpenseCategorySerializer(
    serializers.ModelSerializer
):

    class Meta:
        model = ExpenseCategory
        fields = "__all__"



class ExpenseSerializer(
    serializers.ModelSerializer
):

    category_name = serializers.CharField(
        source="category.name",
        read_only=True
    )


    class Meta:

        model = Expense

        fields = "__all__"

        read_only_fields = (
            "created_by",
        )
    
    def validate_amount(self, value):
        if value is None or value <= 0:
            raise serializers.ValidationError("O valor tem de ser maior que zero.")
        return value

    def validate_expense_date(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError("A data não pode ser no futuro.")
        return value