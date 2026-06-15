from rest_framework import generics
from rest_framework.permissions import (
    IsAuthenticated
)
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.filters import SearchFilter

from .models import (
    Event,
    EventParticipant
)

from .serializers import (
    EventSerializer,
    EventParticipantSerializer
)
#Event Views

class EventListCreateView(
    generics.ListCreateAPIView
):

    queryset = (
        Event.objects.all()
        .order_by("-id")
    )

    serializer_class = EventSerializer

    permission_classes = [
        IsAuthenticated
    ]

#detail view for event
class EventDetailView(
    generics.RetrieveUpdateDestroyAPIView
):

    queryset = Event.objects.all()

    serializer_class = EventSerializer

    permission_classes = [
        IsAuthenticated
    ]

#participant views
class EventParticipantListCreateView(
    generics.ListCreateAPIView
):

    queryset = (
        EventParticipant.objects.all()
        .order_by("-id")
    )

    serializer_class = (
        EventParticipantSerializer
    )

    permission_classes = [
        IsAuthenticated
    ]

#update participant attendance and notes
class EventParticipantDetailView(
    generics.RetrieveUpdateDestroyAPIView
):

    queryset = (
        EventParticipant.objects.all()
    )

    serializer_class = (
        EventParticipantSerializer
    )

    permission_classes = [
        IsAuthenticated
    ]

#dashboard view for events and attendance stats

class EventDashboardView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def get(self, request):

        total_events = (
            Event.objects.count()
        )

        total_participants = (
            EventParticipant.objects.count()
        )

        attended = (
            EventParticipant.objects.filter(
                attended=True
            ).count()
        )

        attendance_rate = 0

        if total_participants > 0:

            attendance_rate = round(
                (
                    attended /
                    total_participants
                ) * 100,
                2
            )

        return Response({

            "events":
                total_events,

            "participants":
                total_participants,

            "attendance_rate":
                attendance_rate
        })


class EventListCreateView(
    generics.ListCreateAPIView
):
    queryset = (
        Event.objects.all()
        .order_by("-id")
    )

    serializer_class = EventSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [SearchFilter]

    search_fields = [
        "title",
        "location",
        "organizer",
        "status",
    ]