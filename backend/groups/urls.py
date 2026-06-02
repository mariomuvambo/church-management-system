from django.urls import path

from .views import (
    GroupListCreateView,
    GroupDetailView,
    GroupMemberListCreateView,
    GroupMemberDetailView,
    GroupDashboardView
)

urlpatterns = [

    path(
        "",
        GroupListCreateView.as_view()
    ),

    path(
        "dashboard/",
        GroupDashboardView.as_view()
    ),

    path(
        "<int:pk>/",
        GroupDetailView.as_view()
    ),

    path(
        "members/",
        GroupMemberListCreateView.as_view()
    ),

    path(
        "members/<int:pk>/",
        GroupMemberDetailView.as_view()
    ),
]