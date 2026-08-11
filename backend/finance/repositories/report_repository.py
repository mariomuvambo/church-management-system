from django.db.models import Sum

from ..models import Expense

from contributions.models import Contribution


class ReportRepository:

    def get_expenses(
        self,
        start_date=None,
        end_date=None
    ):

        queryset = Expense.objects.all()

        if start_date:

            queryset = queryset.filter(
                expense_date__gte=start_date
            )

        if end_date:

            queryset = queryset.filter(
                expense_date__lte=end_date
            )

        return queryset

    def get_contributions(
        self,
        start_date=None,
        end_date=None
    ):

        queryset = Contribution.objects.all()

        if start_date:

            queryset = queryset.filter(
                contribution_date__gte=start_date
            )

        if end_date:

            queryset = queryset.filter(
                contribution_date__lte=end_date
            )

        return queryset

    def get_total_expenses(
        self,
        start_date=None,
        end_date=None
    ):

        queryset = self.get_expenses(
            start_date,
            end_date
        )

        return (
            queryset
            .aggregate(
                total=Sum("amount")
            )
            .get("total")
            or 0
        )

    def get_total_income(
        self,
        start_date=None,
        end_date=None
    ):

        queryset = self.get_contributions(
            start_date,
            end_date
        )

        return (
            queryset
            .aggregate(
                total=Sum("amount")
            )
            .get("total")
            or 0
        )