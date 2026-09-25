from rest_framework import serializers

from accounts.models import User

from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    read = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = ["id", "kind", "title", "body", "data", "read", "created_at"]

    def get_read(self, obj):
        return obj.read_at is not None


class AnnouncementSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=120)
    body = serializers.CharField(max_length=1000, allow_blank=True, required=False, default="")
    # Vazio = todos os utilizadores ativos
    roles = serializers.ListField(
        child=serializers.ChoiceField(choices=User.Role.choices),
        required=False,
        allow_empty=True,
        default=list,
    )
    # Avisos seguem também por email, a menos que se desligue aqui
    send_email = serializers.BooleanField(required=False, default=True)


class PushTokenSerializer(serializers.Serializer):
    token = serializers.CharField(max_length=255)
    platform = serializers.CharField(max_length=10, required=False, allow_blank=True, default="")