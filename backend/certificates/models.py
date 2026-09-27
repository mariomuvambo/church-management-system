import secrets

from django.conf import settings
from django.db import models

from members.models import Member


def new_verification_code():
    # 10 caracteres sem letras parecidas (0/O, 1/I/L): fácil de ler e impossível de adivinhar
    alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
    return "".join(secrets.choice(alphabet) for _ in range(10))


class Certificate(models.Model):

    class CertificateType(models.TextChoices):
        BAPTISM = "BAPTISM", "Batismo"
        COMMUNION = "COMMUNION", "Primeira Comunhão"
        CONFIRMATION = "CONFIRMATION", "Crisma"
        MARRIAGE = "MARRIAGE", "Matrimónio"
        MEMBER = "MEMBER", "Declaração de Membro"

    member = models.ForeignKey(
        Member,
        on_delete=models.CASCADE,
        related_name="certificates",
    )

    certificate_type = models.CharField(
        max_length=30,
        choices=CertificateType.choices,
    )

    # O registo do sacramento que esta certidão atesta (vazio na declaração de membro)
    sacrament = models.ForeignKey(
        "sacraments.Sacrament",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="certificates",
    )

    # Código impresso no PDF e no QR, para confirmar a autenticidade
    verification_code = models.CharField(
        max_length=16,
        blank=True,
        default="",
        db_index=True,
        editable=False,
    )

    issue_date = models.DateField(auto_now_add=True)

    # Para que serve (ex.: "Para fins de casamento") ou notas à margem
    observations = models.TextField(blank=True, null=True)

    generated = models.BooleanField(default=False)

    issued_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+",
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.verification_code:
            code = new_verification_code()
            while Certificate.objects.filter(verification_code=code).exists():
                code = new_verification_code()
            self.verification_code = code
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.member.full_name} - {self.get_certificate_type_display()}"