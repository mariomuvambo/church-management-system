from django.urls import path

from .views import (
    EventListCreateView,
    EventDetailView,
    EventParticipantListCreateView,
    EventParticipantDetailView,
    EventDashboardView
)

urlpatterns = [

    path(
        "",
        EventListCreateView.as_view()
    ),

    path(
        "dashboard/",
        EventDashboardView.as_view()
    ),

    path(
        "<int:pk>/",
        EventDetailView.as_view()
    ),

    path(
        "participants/",
        EventParticipantListCreateView.as_view()
    ),

    path(
        "participants/<int:pk>/",
        EventParticipantDetailView.as_view()
    ),
]