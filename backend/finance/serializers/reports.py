from rest_framework import serializers


class ReportSummarySerializer(
    serializers.Serializer
):

    income = serializers.FloatField()

    expenses = serializers.FloatField()

    balance = serializers.FloatField()


class ReportMonthlyEvolutionSerializer(
    serializers.Serializer
):

    month = serializers.CharField()

    income = serializers.FloatField()

    expenses = serializers.FloatField()


class FinancialReportSerializer(
    serializers.Serializer
):

    summary = ReportSummarySerializer()

    monthly_evolution = (
        ReportMonthlyEvolutionSerializer(
            many=True
        )
    )