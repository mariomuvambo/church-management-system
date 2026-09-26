from django.db import models
from django.conf import settings
from members.models import Member

import uuid
from django.db import transaction


class ContributionCategory(models.Model):

    name = models.CharField(
        max_length=100,
        unique=True
    )

    description = models.TextField(
        blank=True,
        null=True
    )

    active = models.BooleanField(
        default=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.name

class Contribution(models.Model):

    class PaymentMethod(models.TextChoices):
        CASH = "CASH", "Dinheiro"
        MPESA = "MPESA", "M-Pesa"
        EMOLA = "EMOLA", "e-Mola"
        BANK = "BANK", "Transferência"

    member = models.ForeignKey(
        Member,
        on_delete=models.CASCADE,
        related_name="contributions"
    )

    category = models.ForeignKey(
        ContributionCategory,
        on_delete=models.PROTECT
    )

    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    contribution_date = models.DateField()

    payment_method = models.CharField(
        max_length=20,
        choices=PaymentMethod.choices,
        default=PaymentMethod.CASH
    )

    receipt_number = models.CharField(
        max_length=50,
        unique=True,
        blank=True
    )

    notes = models.TextField(
        blank=True,
        null=True
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )
    def save(self, *args, **kwargs):
        # O número vem do id da própria contribuição, que é único para sempre.
        # Assim nunca se repete, mesmo que uma contribuição seja apagada.
        if self.receipt_number:
            return super().save(*args, **kwargs)

        with transaction.atomic():
            self.receipt_number = f"TMP{uuid.uuid4().hex[:12]}"
            super().save(*args, **kwargs)
            self.receipt_number = f"REC{self.pk:05d}"
            super().save(update_fields=["receipt_number"])

    def __str__(self):
        return self.receipt_number