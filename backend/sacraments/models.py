from django.db import models
from members.models import Member

from certificates.models import Certificate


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

    def __str__(self):
        return f"{self.member.full_name} - {self.sacrament_type}"
    

    def generate_certificate(self):

        certificate_map = {
            "BAPTISM": "BAPTISM",
            "CONFIRMATION": "CONFIRMATION",
            "MARRIAGE": "MARRIAGE",
        }

        certificate_type = certificate_map.get(self.sacrament_type)

        if not certificate_type:
            return None

        existing = Certificate.objects.filter(
            member=self.member,
            certificate_type=certificate_type
        ).first()

        if existing:
            return existing

        return Certificate.objects.create(
            member=self.member,
            certificate_type=certificate_type,
            observations=(
                f"Gerado automaticamente a partir do sacramento "
                f"{self.sacrament_type}"
            )
        )
    

    def save(self, *args, **kwargs):
        is_new = self.pk is None

        super().save(*args, **kwargs)

        if is_new:
            self.generate_certificate()

        