from django.urls import path

from .views import (
    EventDashboardView,
    EventDetailView,
    EventListCreateView,
    EventParticipantDetailView,
    EventParticipantListCreateView,
    JoinEventView,
)
from .images import EventImageView

urlpatterns = [
    path("", EventListCreateView.as_view(), name="events"),
    path("dashboard/", EventDashboardView.as_view(), name="events-dashboard"),
    path("<int:pk>/", EventDetailView.as_view(), name="event-detail"),
    path("<int:pk>/join/", JoinEventView.as_view(), name="event-join"),
    path("participants/", EventParticipantListCreateView.as_view(), name="event-participants"),
    path("participants/<int:pk>/", EventParticipantDetailView.as_view(), name="event-participant-detail"),
    path("<int:pk>/image/", EventImageView.as_view(), name="event-image"),
]