from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):

    class Role(models.TextChoices):
        ADMIN = "ADMIN", "Administrador"
        PADRE = "PADRE", "Padre"
        SECRETARIO = "SECRETARIO", "Secretário"
        TESOUREIRO = "TESOUREIRO", "Tesoureiro"
        CATEQUISTA = "CATEQUISTA", "Catequista"
        MEMBRO = "MEMBRO", "Membro"

    class ApprovalStatus(models.TextChoices):
        PENDING = "PENDING", "Pendente"
        APPROVED = "APPROVED", "Aprovado"
        REJECTED = "REJECTED", "Recusado"

    class AuthProvider(models.TextChoices):
        EMAIL = "EMAIL", "Email"
        GOOGLE = "GOOGLE", "Google"

    username = models.CharField(
        max_length=150,
        unique=True
    )

    email = models.EmailField(
        unique=True
    )

    telefone = models.CharField(
        max_length=20,
        blank=True,
        null=True
    )

    email_notifications = models.BooleanField(
        default=True,
        help_text="Receber avisos da paróquia por email",
    )

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.MEMBRO
    )

    # ---------- Registo com aprovação ----------
    # Contas que já existem, e as criadas por convite, ficam aprovadas.
    # Só o registo feito pela própria pessoa começa como PENDING.
    approval_status = models.CharField(
        max_length=10,
        choices=ApprovalStatus.choices,
        default=ApprovalStatus.APPROVED,
        db_index=True,
    )
    auth_provider = models.CharField(
        max_length=10,
        choices=AuthProvider.choices,
        default=AuthProvider.EMAIL,
    )
    # O que a pessoa escreveu ao pedir acesso (ajuda o admin a decidir)
    signup_phone = models.CharField(max_length=30, blank=True, default="")
    signup_note = models.TextField(blank=True, default="")

    approved_by = models.ForeignKey(
        "self",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+",
    )
    approved_at = models.DateTimeField(null=True, blank=True)
    rejection_reason = models.TextField(blank=True, default="")

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    def __str__(self):
        return self.email


class AccessCode(models.Model):
    """Código de 6 dígitos para convite ou recuperação. Só o hash é guardado."""

    class Purpose(models.TextChoices):
        INVITE = "INVITE", "Convite"
        RESET = "RESET", "Recuperação de senha"

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="access_codes")
    purpose = models.CharField(max_length=10, choices=Purpose.choices)
    code_hash = models.CharField(max_length=128)
    expires_at = models.DateTimeField()
    attempts = models.PositiveSmallIntegerField(default=0)
    used_at = models.DateTimeField(null=True, blank=True)
    created_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True, related_name="+"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [models.Index(fields=["user", "purpose"])]