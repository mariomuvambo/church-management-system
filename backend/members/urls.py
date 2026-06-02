from django.urls import path

from .views import (
    MemberListCreateView,
    MemberDetailView,
    MemberDashboardView,
)

urlpatterns = [
    path(
        "",
        MemberListCreateView.as_view(),
        name="member-list"
    ),

    path(
        "<int:pk>/",
        MemberDetailView.as_view(),
        name="member-detail"
    ),
    path(
        "dashboard/",
        MemberDashboardView.as_view(),
        name="member-dashboard"
    ),
]