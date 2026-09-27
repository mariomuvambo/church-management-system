from django.db import models
from members.models import Member
from django.conf import settings


class Sacrament(models.Model):

    class SacramentType(models.TextChoices):
        BAPTISM = "BAPTISM", "Batismo"
        COMMUNION = "COMMUNION", "Primeira Comunhão"
        CONFIRMATION = "CONFIRMATION", "Crisma"
        MARRIAGE = "MARRIAGE", "Casamento"

    member = models.ForeignKey(
        Member,
        on_delete=models.CASCADE,
        related_name="sacraments"
    )

    sacrament_type = models.CharField(
        max_length=20,
        choices=SacramentType.choices
    )

    date = models.DateField()

    celebrant = models.CharField(
        max_length=255
    )

    book = models.CharField(
        max_length=50,
        blank=True,
        null=True
    )

    page = models.CharField(
        max_length=20,
        blank=True,
        null=True
    )

    number = models.CharField(
        max_length=20,
        blank=True,
        null=True
    )

    observations = models.TextField(
        blank=True,
        null=True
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
        return f"{self.member.full_name} - {self.sacrament_type}"

        