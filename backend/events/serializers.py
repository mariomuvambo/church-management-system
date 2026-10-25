from rest_framework import serializers

from .models import Event, EventParticipant
from .images import image_urls

class EventSerializer(serializers.ModelSerializer):

    status_display = serializers.CharField(source="get_status_display", read_only=True)

    # Estes três vêm calculados da consulta (annotate), sem uma query por evento
    participant_count = serializers.IntegerField(read_only=True, default=0)
    attended_count = serializers.IntegerField(read_only=True, default=0)
    my_participation = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()
    image_thumb = serializers.SerializerMethodField()
 

    class Meta:
        model = Event
        fields = [
            "id",
            "title",
            "description",
            "start_date",
            "end_date",
            "location",
            "organizer",
            "status",
            "status_display",
            "active",
            "participant_count",
            "attended_count",
            "my_participation",
            "image",
            "image_thumb",
            "created_by",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_by", "created_at", "updated_at"]

    def get_my_participation(self, obj):
        """A inscrição de quem pede: {id, attended} ou null."""
        pid = getattr(obj, "my_participant_id", None)
        if pid is None:
            return None
        return {"id": pid, "attended": bool(getattr(obj, "my_attended", False))}

    def validate_title(self, value):
        value = (value or "").strip()
        if not value:
            raise serializers.ValidationError("Indique o título do evento.")
        return value

    def validate_location(self, value):
        value = (value or "").strip()
        if not value:
            raise serializers.ValidationError("Indique o local.")
        return value

    def validate(self, attrs):
        start = attrs.get("start_date", getattr(self.instance, "start_date", None))
        end = attrs.get("end_date", getattr(self.instance, "end_date", None))
        if start and end and end <= start:
            raise serializers.ValidationError({"end_date": "O fim tem de ser depois do início."})
        return attrs
    
    def get_image(self, obj):
        return image_urls(obj.image_public_id)[0]
 
    def get_image_thumb(self, obj):
        return image_urls(obj.image_public_id)[1]


class EventParticipantSerializer(serializers.ModelSerializer):

    member_name = serializers.CharField(source="member.full_name", read_only=True)
    member_code = serializers.CharField(source="member.member_code", read_only=True)
    event_title = serializers.CharField(source="event.title", read_only=True)

    class Meta:
        model = EventParticipant
        fields = [
            "id",
            "event",
            "event_title",
            "member",
            "member_name",
            "member_code",
            "attended",
            "notes",
            "registered_at",
        ]
        read_only_fields = ["registered_at"]
        # Troca a mensagem inglesa do unique_together por uma em português
        validators = []

    def validate(self, attrs):
        event = attrs.get("event", getattr(self.instance, "event", None))
        member = attrs.get("member", getattr(self.instance, "member", None))

        if self.instance is None and event and member:
            if EventParticipant.objects.filter(event=event, member=member).exists():
                raise serializers.ValidationError(
                    {"member": f"{member.full_name} já está inscrito neste evento."}
                )
            if not member.active:
                raise serializers.ValidationError(
                    {"member": "Este membro está inativo. Reative-o antes de o inscrever."}
                )
        return attrs