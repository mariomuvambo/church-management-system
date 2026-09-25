from django.urls import path

from .views import (
    GroupDashboardView,
    GroupDetailView,
    GroupListCreateView,
    GroupMemberDetailView,
    GroupMemberListCreateView,
    JoinGroupView,
)

urlpatterns = [
    path("", GroupListCreateView.as_view(), name="groups"),
    path("dashboard/", GroupDashboardView.as_view(), name="groups-dashboard"),
    path("<int:pk>/", GroupDetailView.as_view(), name="group-detail"),
    path("<int:pk>/join/", JoinGroupView.as_view(), name="group-join"),
    path("members/", GroupMemberListCreateView.as_view(), name="group-members"),
    path("members/<int:pk>/", GroupMemberDetailView.as_view(), name="group-member-detail"),
]