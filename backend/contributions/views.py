from django.db.models import Sum, F

from django.utils import timezone

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    Contribution,
    ContributionCategory
)

from .serializers import (
    ContributionSerializer,
    ContributionCategorySerializer
)


#category views
class ContributionCategoryListCreateView(
    generics.ListCreateAPIView
):

    queryset = ContributionCategory.objects.all()
    serializer_class = (
        ContributionCategorySerializer
    )

    permission_classes = [
        IsAuthenticated
    ]

#contribution views
class ContributionListCreateView(
    generics.ListCreateAPIView
):

    serializer_class = ContributionSerializer

    permission_classes = [
        IsAuthenticated
    ]

    def get_queryset(self):

        queryset = (
            Contribution.objects
            .all()
            .order_by("-id")
        )

        member = self.request.query_params.get(
            "member"
        )

        if member:
            queryset = queryset.filter(
                member_id=member
            )

        return queryset

    def perform_create(
        self,
        serializer
    ):
        serializer.save(
            created_by=self.request.user
        )

#details view
class ContributionDetailView(
    generics.RetrieveUpdateDestroyAPIView
):

    queryset = Contribution.objects.all()

    serializer_class = (
        ContributionSerializer
    )

    permission_classes = [
        IsAuthenticated
    ]

#dashboard financial summary view
class ContributionDashboardView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def get(self, request):

        current_month = (
            timezone.now().month
        )

        current_year = (
            timezone.now().year
        )

        total = (
            Contribution.objects.aggregate(
                total=Sum("amount")
            )["total"]
            or 0
        )

        month_total = (
            Contribution.objects.filter(
                contribution_date__month=
                current_month,

                contribution_date__year=
                current_year
            ).aggregate(
                total=Sum("amount")
            )["total"]
            or 0
        )

        contributors = (
            Contribution.objects
            .values("member")
            .distinct()
            .count()
        )

        by_category = (
            Contribution.objects
            .values(category_name=F("category__name"))
            .annotate(total=Sum("amount"))
        )

        return Response({
            "total_contributions": total,
            "this_month": month_total,
            "contributors": contributors,
            "by_category": by_category
        })
    

    def get_queryset(self):

        queryset = (
            Contribution.objects
            .all()
            .order_by("-id")
        )

        member = self.request.query_params.get(
            "member"
        )

        month = self.request.query_params.get(
            "month"
        )

        year = self.request.query_params.get(
            "year"
        )

        category = self.request.query_params.get(
            "category"
        )

        if member:
            queryset = queryset.filter(
                member_id=member
            )

        if month:
            queryset = queryset.filter(
                contribution_date__month=month
            )

        if year:
            queryset = queryset.filter(
                contribution_date__year=year
            )

        if category:
            queryset = queryset.filter(
                category_id=category
            )

        return queryset