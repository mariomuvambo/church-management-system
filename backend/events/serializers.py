from rest_framework import serializers

from .models import (
    Event,
    EventParticipant
)


class EventSerializer(
    serializers.ModelSerializer
):

    participant_count = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = "__all__"

    def get_participant_count(
        self,
        obj
    ):
        return obj.participants.count()


class EventParticipantSerializer(
    serializers.ModelSerializer
):

    member_name = serializers.CharField(
        source="member.full_name",
        read_only=True
    )

    event_title = serializers.CharField(
        source="event.title",
        read_only=True
    )

    class Meta:
        model = EventParticipant
        fields = "__all__"