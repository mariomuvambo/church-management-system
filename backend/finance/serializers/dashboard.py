from rest_framework import serializers

from rest_framework import serializers

from ..models import FinancialGoal



class DashboardGoalSerializer(
    serializers.ModelSerializer
):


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



    def get_progress(
        self,
        obj
    ):

        if obj.target_amount == 0:
            return 0


        return round(
            (
                obj.current_amount /
                obj.target_amount
            ) * 100,
            2
        )


class FinancePeriodSerializer(
    serializers.Serializer
):

    month = serializers.IntegerField()

    year = serializers.IntegerField()

    label = serializers.CharField()



class FinanceSummarySerializer(
    serializers.Serializer
):

    income = serializers.DecimalField(
        max_digits=12,
        decimal_places=2
    )


    expenses = serializers.DecimalField(
        max_digits=12,
        decimal_places=2
    )


    balance = serializers.DecimalField(
        max_digits=12,
        decimal_places=2
    )


    status = serializers.CharField()



class FinanceCategorySerializer(
    serializers.Serializer
):

    id = serializers.IntegerField()

    name = serializers.CharField()

    amount = serializers.DecimalField(
        max_digits=12,
        decimal_places=2
    )


    percentage = serializers.FloatField()



class ExpenseCategoryInfoSerializer(
    serializers.Serializer
):

    id = serializers.IntegerField()

    name = serializers.CharField()



class LatestExpenseSerializer(
    serializers.Serializer
):

    id = serializers.IntegerField()

    description = serializers.CharField()

    amount = serializers.DecimalField(
        max_digits=12,
        decimal_places=2
    )


    category = ExpenseCategoryInfoSerializer()


    date = serializers.CharField()


    created_by = serializers.CharField()



class MonthlyEvolutionSerializer(
    serializers.Serializer
):

    month = serializers.CharField()


    income = serializers.DecimalField(
        max_digits=12,
        decimal_places=2
    )


    expenses = serializers.DecimalField(
        max_digits=12,
        decimal_places=2
    )

class IncomeVsExpenseChartSerializer(
    serializers.Serializer
):

    month = serializers.CharField()

    income = serializers.FloatField()

    expenses = serializers.FloatField()

class ExpenseByCategoryChartSerializer(
    serializers.Serializer
):

    id = serializers.IntegerField()

    name = serializers.CharField()

    amount = serializers.FloatField()

    percentage = serializers.FloatField()


class GoalProgressChartSerializer(
    serializers.Serializer
):

    id = serializers.IntegerField()

    title = serializers.CharField()

    progress = serializers.FloatField()

    current_amount = serializers.FloatField()

    target_amount = serializers.FloatField()


class FinanceChartsSerializer(
    serializers.Serializer
):

    income_vs_expense = IncomeVsExpenseChartSerializer(
        many=True
    )

    expense_by_category = ExpenseByCategoryChartSerializer(
        many=True
    )

    goals_progress = GoalProgressChartSerializer(
        many=True
    )


class FinanceDashboardSerializer(
    serializers.Serializer
):

    period = FinancePeriodSerializer()

    summary = FinanceSummarySerializer()

    categories = FinanceCategorySerializer(
        many=True
    )

    latest_expenses = LatestExpenseSerializer(
        many=True
    )

    monthly_evolution = MonthlyEvolutionSerializer(
        many=True
    )

    charts = FinanceChartsSerializer()