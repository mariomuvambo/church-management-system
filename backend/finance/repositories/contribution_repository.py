from django.db.models import Sum
from django.db.models.functions import ExtractMonth

from contributions.models import Contribution



class ContributionRepository:



    def get_queryset(
        self
    ):

        return Contribution.objects.all()



    def filter_by_period(
        self,
        queryset,
        month=None,
        year=None
    ):


        if month:

            queryset = queryset.filter(
                contribution_date__month=month
            )


        if year:

            queryset = queryset.filter(
                contribution_date__year=year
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
            .get("total")
            or 0
        )


    def monthly_totals(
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
            .annotate(
                month=ExtractMonth("contribution_date")
            )
            .values("month")
            .annotate(
                total=Sum("amount")
            )
            .order_by("month")
        )
