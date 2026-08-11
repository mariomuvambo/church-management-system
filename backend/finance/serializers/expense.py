from rest_framework import serializers

from ..models import (
    ExpenseCategory,
    Expense
)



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