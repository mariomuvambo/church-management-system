from django.urls import path

from .views import (
    ContributionCategoryDetailView,
    ContributionCategoryListCreateView,
    ContributionDashboardView,
    ContributionDetailView,
    ContributionListCreateView,
)

urlpatterns = [
    path("categories/", ContributionCategoryListCreateView.as_view(), name="contribution-categories"),
    path("categories/<int:pk>/", ContributionCategoryDetailView.as_view(), name="contribution-category-detail"),
    path("", ContributionListCreateView.as_view(), name="contributions"),
    path("dashboard/", ContributionDashboardView.as_view(), name="contributions-dashboard"),
    path("<int:pk>/", ContributionDetailView.as_view(), name="contribution-detail"),
]