from django.db import models
from django.conf import settings
from members.models import Member


class Event(models.Model):

    class Status(models.TextChoices):
        PLANNED = "PLANNED", "Planeado"
        ONGOING = "ONGOING", "Em andamento"
        COMPLETED = "COMPLETED", "Concluído"
        CANCELLED = "CANCELLED", "Cancelado"

    title = models.CharField(
        max_length=255
    )

    description = models.TextField(
        blank=True,
        null=True
    )

    start_date = models.DateTimeField()

    end_date = models.DateTimeField()
    
    image_public_id = models.CharField(max_length=255, blank=True, default="")

    location = models.CharField(
        max_length=255
    )

    organizer = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PLANNED
    )

    active = models.BooleanField(
        default=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )
    
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+",
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.title


class EventParticipant(models.Model):

    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="participants"
    )

    member = models.ForeignKey(
        Member,
        on_delete=models.CASCADE
    )

    attended = models.BooleanField(
        default=False
    )

    registered_at = models.DateTimeField(
        auto_now_add=True
    )

    notes = models.TextField(
        blank=True,
        null=True
    )

    class Meta:
        unique_together = (
            "event",
            "member"
        )

    def __str__(self):
        return (
            f"{self.member.full_name} - "
            f"{self.event.title}"
        )