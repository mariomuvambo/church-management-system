from django.urls import path

from .views import (
    ContributionListCreateView,
    ContributionDetailView,
    ContributionCategoryListCreateView,
    ContributionDashboardView
)

urlpatterns = [

    path(
        "categories/",
        ContributionCategoryListCreateView.as_view()
    ),

    path(
        "",
        ContributionListCreateView.as_view()
    ),

    path(
        "dashboard/",
        ContributionDashboardView.as_view()
    ),

    path(
        "<int:pk>/",
        ContributionDetailView.as_view()
    ),
]