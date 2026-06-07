from django.db import models
from members.models import Member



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

    # Dados de Batismo

    father_name = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    mother_name = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    godfather_name = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    godmother_name = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    birth_date = models.DateField(
        blank=True,
        null=True
    )

    birth_place = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    # Dados de Crisma

    confirmation_sponsor = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    # Dados de Casamento

    spouse_name = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    witness_1 = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    witness_2 = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.member.full_name} - {self.sacrament_type}"

        