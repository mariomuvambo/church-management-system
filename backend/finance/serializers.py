from rest_framework import serializers

from .models import (
    ExpenseCategory,
    Expense,
    FinancialGoal,
    GoalContribution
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


class GoalContributionSerializer(serializers.ModelSerializer):

    class Meta:
        model = GoalContribution
        fields = "__all__"


class FinancialGoalSerializer(serializers.ModelSerializer):

    progress = serializers.SerializerMethodField()

    contributions = GoalContributionSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = FinancialGoal
        fields = "__all__"

    def get_progress(self, obj):

        if obj.target_amount == 0:
            return 0

        return round(
            (obj.current_amount / obj.target_amount) * 100,
            2
        )

class DashboardGoalSerializer(serializers.ModelSerializer):

    progress = serializers.SerializerMethodField()

    class Meta:
        model = FinancialGoal
        fields = [
            "id",
            "title",
            "target_amount",
            "current_amount",
            "progress",
        ]

    def get_progress(self, obj):

        if obj.target_amount == 0:
            return 0

        return round(
            (obj.current_amount / obj.target_amount) * 100,
            2
        )