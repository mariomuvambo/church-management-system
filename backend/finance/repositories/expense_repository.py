from django.db.models import Sum
from django.db.models.functions import ExtractMonth

from ..models import Expense



class ExpenseRepository:


    def get_queryset(self):

        return (
            Expense.objects
            .select_related(
                "category",
                "created_by"
            )
        )



    def get_all(self):

        return (
            self.get_queryset()
            .order_by(
                "-expense_date"
            )
        )



    def get_by_id(
        self,
        expense_id
    ):

        return (
            self.get_queryset()
            .get(
                id=expense_id
            )
        )



    def filter_by_period(
        self,
        queryset,
        month=None,
        year=None
    ):


        if month:

            queryset = queryset.filter(
                expense_date__month=month
            )


        if year:

            queryset = queryset.filter(
                expense_date__year=year
            )


        return queryset




    def get_total(
        self,
        month=None,
        year=None
    ):


        queryset = self.filter_by_period(
            self.get_queryset(),
            month,
            year
        )


        return (
            queryset
            .aggregate(
                total=Sum("amount")
            )
            .get(
                "total"
            )
            or 0
        )



    def get_latest(
        self,
        month=None,
        year=None,
        limit=5
    ):


        queryset = self.get_queryset()


        if month:

            queryset = queryset.filter(
                expense_date__month=month
            )


        if year:

            queryset = queryset.filter(
                expense_date__year=year
            )


        return (
            queryset
            .order_by(
                "-expense_date"
            )[:limit]
        )

    def monthly_totals(
        self,
        start_date=None,
        end_date=None
    ):

        queryset = self.get_queryset()

        if start_date:

            queryset = queryset.filter(
                expense_date__gte=start_date
            )

        if end_date:

            queryset = queryset.filter(
                expense_date__lte=end_date
            )

        return (
            queryset
            .annotate(
                month=ExtractMonth(
                    "expense_date"
                )
            )
            .values(
                "month"
            )
            .annotate(
                total=Sum("amount")
            )
            .order_by(
                "month"
            )
        )


    def delete(
        self,
        expense
    ):

        expense.delete()

    def create(self, serializer, user):

        return serializer.save(
            created_by=user
    )


    def update(self, serializer):

        return serializer.save()


    def delete(self, expense):

        expense.delete()