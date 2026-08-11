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


class FinancialIncomeDetailSerializer(
    serializers.Serializer
):

    id = serializers.IntegerField()

    contribution_date = serializers.DateField()

    amount = serializers.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    member_name = serializers.CharField(
        source="member.full_name"
    )

    category_name = serializers.CharField(
        source="category.name"
    )

    payment_method = serializers.CharField()

    receipt_number = serializers.CharField()


class FinancialExpenseDetailSerializer(
    serializers.Serializer
):

    id = serializers.IntegerField()

    expense_date = serializers.DateField()

    description = serializers.CharField()

    amount = serializers.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    category_name = serializers.CharField(
        source="category.name"
    )

    supplier = serializers.CharField(
        allow_null=True,
        allow_blank=True
    )

    invoice_number = serializers.CharField(
        allow_null=True,
        allow_blank=True
    )


class FinancialCategoryTotalSerializer(
    serializers.Serializer
):

    category = serializers.CharField()

    total = serializers.FloatField()

    transactions = serializers.IntegerField()


class FinancialReportDetailsSerializer(
    serializers.Serializer
):

    income = FinancialIncomeDetailSerializer(
        many=True
    )

    expenses = FinancialExpenseDetailSerializer(
        many=True
    )

    income_by_category = FinancialCategoryTotalSerializer(
        many=True
    )

    expenses_by_category = FinancialCategoryTotalSerializer(
        many=True
    )
