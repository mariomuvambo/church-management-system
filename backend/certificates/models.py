from django.db import models

from members.models import Member


class Certificate(models.Model):

    class CertificateType(models.TextChoices):
        BAPTISM = "BAPTISM", "Batismo"
        CONFIRMATION = "CONFIRMATION", "Crisma"
        MARRIAGE = "MARRIAGE", "Casamento"
        MEMBER = "MEMBER", "Declaração de Membro"

    member = models.ForeignKey(
        Member,
        on_delete=models.CASCADE,
        related_name="certificates"
    )

    certificate_type = models.CharField(
        max_length=30,
        choices=CertificateType.choices
    )

    issue_date = models.DateField(
        auto_now_add=True
    )

    observations = models.TextField(
        blank=True,
        null=True
    )

    generated = models.BooleanField(
        default=False
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return (
            f"{self.member.full_name} - "
            f"{self.certificate_type}"
        )