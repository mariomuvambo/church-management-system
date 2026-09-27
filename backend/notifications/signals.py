"""Notificações automáticas. Ajuste os textos à vontade."""
from django.contrib.auth import get_user_model
from django.db.models.signals import post_save
from django.dispatch import receiver

from .models import Notification
from .services import notify
from django.utils import timezone


@receiver(post_save, sender="sacraments.Sacrament")
def sacrament_registered(sender, instance, created, **kwargs):
    """Avisa o fiel quando a paróquia regista um sacramento dele."""
    if not created:
        return

    member = getattr(instance, "member", None)
    user = getattr(member, "user", None) if member else None
    if user is None:
        return

    label = (
        instance.get_sacrament_type_display()
        if hasattr(instance, "get_sacrament_type_display")
        else "Sacramento"
    )
    notify(
        user,
        title=f"{label} registado",
        body="A paróquia registou um novo sacramento na sua ficha.",
        kind=Notification.Kind.SACRAMENT,
        data={"route": f"/members/{member.pk}"},
    )


@receiver(post_save, sender="events.Event")
def event_created(sender, instance, created, **kwargs):
    """Avisa a comunidade quando há um evento novo (não cancelado)."""
    if not created or not instance.active or instance.status == "CANCELLED":
        return

    when = timezone.localtime(instance.start_date).strftime("%d/%m às %H:%M")

    User = get_user_model()
    notify(
        User.objects.filter(is_active=True),
        title=f"Novo evento: {instance.title}",
        body=f"{when} · {instance.location}",
        kind=Notification.Kind.EVENT,
        data={"route": f"/events/{instance.pk}"},
    )