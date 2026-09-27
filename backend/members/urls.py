from django.urls import path

from .views import (
    MemberListCreateView,
    MemberDetailView,
    MemberDashboardView,
    MemberSacramentHistoryView,
    MemberInviteView,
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
    path(
        "<int:member_id>/sacraments/",
        MemberSacramentHistoryView.as_view(),
        name="member-sacraments"
    ),
    path("<int:pk>/invite/", MemberInviteView.as_view(), name="member-invite"),
]