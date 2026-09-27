from django.db import models

# Create your models here.
from django.conf import settings
from django.db import models


class Notification(models.Model):
    """Um aviso para um utilizador. Aparece no sino da app e, se o
    telemóvel tiver push ativo, também no ecrã bloqueado."""

    class Kind(models.TextChoices):
        ANNOUNCEMENT = "ANNOUNCEMENT", "Aviso"
        EVENT = "EVENT", "Evento"
        SACRAMENT = "SACRAMENT", "Sacramento"
        ACCOUNT = "ACCOUNT", "Conta"
        SYSTEM = "SYSTEM", "Sistema"

    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )
    kind = models.CharField(max_length=20, choices=Kind.choices, default=Kind.SYSTEM)
    title = models.CharField(max_length=120)
    body = models.TextField(blank=True)
    # Ex.: {"route": "/members/3"} para o app abrir o ecrã certo ao tocar
    data = models.JSONField(default=dict, blank=True)
    read_at = models.DateTimeField(null=True, blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["recipient", "read_at"])]

    def __str__(self):
        return f"{self.title} → {self.recipient}"


class PushToken(models.Model):
    """Token do serviço de push do Expo, um por telemóvel."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="push_tokens",
    )
    token = models.CharField(max_length=255, unique=True)
    platform = models.CharField(max_length=10, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    last_seen_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user} · {self.platform or '?'}"