from django.db.models import Count, Sum

from ..models import Expense

from contributions.models import Contribution


class ReportRepository:

    def filter_expenses_by_period(
        self,
        queryset,
        start_date=None,
        end_date=None
    ):

        if start_date:

            queryset = queryset.filter(
                expense_date__gte=start_date
            )

        if end_date:

            queryset = queryset.filter(
                expense_date__lte=end_date
            )

        return queryset

    def filter_contributions_by_period(
        self,
        queryset,
        start_date=None,
        end_date=None
    ):

        if start_date:

            queryset = queryset.filter(
                contribution_date__gte=start_date
            )

        if end_date:

            queryset = queryset.filter(
                contribution_date__lte=end_date
            )

        return queryset

    def get_expenses(
        self,
        start_date=None,
        end_date=None
    ):

        return self.filter_expenses_by_period(
            Expense.objects.select_related(
                "category"
            ),
            start_date,
            end_date
        )

    def get_contributions(
        self,
        start_date=None,
        end_date=None
    ):

        return self.filter_contributions_by_period(
            Contribution.objects.select_related(
                "member",
                "category"
            ),
            start_date,
            end_date
        )

    def get_expense_details(
        self,
        start_date=None,
        end_date=None
    ):

        return self.get_expenses(
            start_date,
            end_date
        ).order_by(
            "-expense_date",
            "-id"
        )

    def get_income_details(
        self,
        start_date=None,
        end_date=None
    ):

        return self.get_contributions(
            start_date,
            end_date
        ).order_by(
            "-contribution_date",
            "-id"
        )

    def get_expenses_by_category(
        self,
        start_date=None,
        end_date=None
    ):

        return (
            self.get_expenses(
                start_date,
                end_date
            )
            .values("category__name")
            .annotate(
                total=Sum("amount"),
                transactions=Count("id")
            )
            .order_by("-total", "category__name")
        )

    def get_income_by_category(
        self,
        start_date=None,
        end_date=None
    ):

        return (
            self.get_contributions(
                start_date,
                end_date
            )
            .values("category__name")
            .annotate(
                total=Sum("amount"),
                transactions=Count("id")
            )
            .order_by("-total", "category__name")
        )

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
