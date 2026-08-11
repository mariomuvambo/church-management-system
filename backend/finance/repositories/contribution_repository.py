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
        start_date=None,
        end_date=None
    ):

        
        queryset = self.get_queryset()

        if start_date:
            queryset = queryset.filter(
                contribution_date__gte=start_date
            )

        if end_date:
            queryset = queryset.filter(
                contribution_date__lte=end_date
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
