from django.contrib.auth import get_user_model
from django.core import signing
from django.shortcuts import render
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views import View
from django.views.decorators.csrf import csrf_exempt
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from accounts.permissions import IsMemberManager

from .emails import UNSUBSCRIBE_SALT
from .models import Notification, PushToken
from .serializers import AnnouncementSerializer, NotificationSerializer, PushTokenSerializer
from .services import notify


class NotificationListView(generics.ListAPIView):
    """As últimas 100 notificações de quem pede. ?unread=1 só as não lidas."""
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        qs = Notification.objects.filter(recipient=self.request.user)
        if self.request.query_params.get("unread") in ("1", "true"):
            qs = qs.filter(read_at__isnull=True)
        return qs[:100]


class UnreadCountView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        count = Notification.objects.filter(recipient=request.user, read_at__isnull=True).count()
        return Response({"unread": count})


class MarkReadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        updated = Notification.objects.filter(
            pk=pk, recipient=request.user, read_at__isnull=True
        ).update(read_at=timezone.now())
        return Response({"updated": updated})


class MarkAllReadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        updated = Notification.objects.filter(
            recipient=request.user, read_at__isnull=True
        ).update(read_at=timezone.now())
        return Response({"updated": updated})


class AnnouncementView(APIView):
    """Aviso da paróquia: secretaria, padre ou admin."""
    permission_classes = [IsMemberManager]

    def post(self, request):
        serializer = AnnouncementSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        roles = serializer.validated_data["roles"]

        users = User.objects.filter(is_active=True)
        if roles:
            users = users.filter(role__in=roles)

        sent = notify(
            users,
            title=serializer.validated_data["title"],
            body=serializer.validated_data["body"],
            kind=Notification.Kind.ANNOUNCEMENT,
            created_by=request.user,
            email=serializer.validated_data["send_email"],
        )
        return Response({"sent": sent}, status=status.HTTP_201_CREATED)


class PushTokenView(APIView):
    """POST regista o telemóvel; DELETE remove-o (no logout)."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = PushTokenSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        PushToken.objects.update_or_create(
            token=serializer.validated_data["token"],
            defaults={
                "user": request.user,
                "platform": serializer.validated_data["platform"],
            },
        )
        return Response({"detail": "Telemóvel registado para notificações."})

    def delete(self, request):
        token = request.data.get("token")
        if token:
            PushToken.objects.filter(token=token, user=request.user).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@method_decorator(csrf_exempt, name="dispatch")
class EmailUnsubscribeView(View):
    """Link "não quero receber estes emails", sem login.

    GET mostra uma página com um botão (os filtros de spam abrem os links
    sozinhos, por isso um simples GET não pode cancelar nada).
    POST cancela: vem do botão da página ou do botão do Gmail/Outlook.
    O próprio token assinado é a autorização, por isso não há CSRF.
    """

    MAX_AGE = 60 * 60 * 24 * 365  # links válidos durante um ano

    def _user(self, token):
        try:
            pk = signing.loads(token, salt=UNSUBSCRIBE_SALT, max_age=self.MAX_AGE)
        except signing.BadSignature:
            return None
        return get_user_model().objects.filter(pk=pk).first()

    def get(self, request, token):
        user = self._user(token)
        if user is None:
            return render(request, "notifications/unsubscribe.html", {"state": "invalid"}, status=400)
        state = "confirm" if user.email_notifications else "done"
        return render(request, "notifications/unsubscribe.html", {"state": state, "email": user.email})

    def post(self, request, token):
        user = self._user(token)
        if user is None:
            return render(request, "notifications/unsubscribe.html", {"state": "invalid"}, status=400)
        if user.email_notifications:
            user.email_notifications = False
            user.save(update_fields=["email_notifications"])
        return render(request, "notifications/unsubscribe.html", {"state": "done", "email": user.email})