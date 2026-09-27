from rest_framework import serializers

from finance.serializers import DashboardGoalSerializer


class DashboardSummarySerializer(serializers.Serializer):

    members = serializers.IntegerField()

    families = serializers.IntegerField()

    events = serializers.IntegerField()

    groups = serializers.IntegerField()

    sacraments = serializers.IntegerField()


class DashboardFinanceSerializer(serializers.Serializer):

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


class ParishProgressSerializer(serializers.Serializer):

    title = serializers.CharField()

    current = serializers.IntegerField()

    target = serializers.IntegerField()

    percent = serializers.FloatField()


class DashboardSerializer(serializers.Serializer):
    summary = DashboardSummarySerializer()
    finance = DashboardFinanceSerializer()
    parish_progress = ParishProgressSerializer()
    goals = DashboardGoalSerializer(many=True)