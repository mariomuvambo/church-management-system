from django.db import models

# Create your models here.
from django.db import models


class Family(models.Model):

    family_code = models.CharField(
        max_length=20,
        unique=True
    )

    family_name = models.CharField(
        max_length=200
    )

    address = models.TextField(
        blank=True,
        null=True
    )

    phone = models.CharField(
        max_length=20,
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.family_name



class Member(models.Model):
    
    user = models.OneToOneField(
        "accounts.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="member"
    )

    class Gender(models.TextChoices):
        MALE = "M", "Masculino"
        FEMALE = "F", "Feminino"

    class MaritalStatus(models.TextChoices):
        SINGLE = "SINGLE", "Solteiro"
        MARRIED = "MARRIED", "Casado"
        DIVORCED = "DIVORCED", "Divorciado"
        WIDOWED = "WIDOWED", "Viúvo"


    member_code = models.CharField(
        max_length=20,
        unique=True,
        blank=True
    )

    family = models.ForeignKey(
        Family,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="members"
    )

    first_name = models.CharField(
        max_length=100
    )

    last_name = models.CharField(
        max_length=100
    )

    gender = models.CharField(
        max_length=1,
        choices=Gender.choices
    )

    birth_date = models.DateField(
        null=True,
        blank=True
    )

    marital_status = models.CharField(
        max_length=20,
        choices=MaritalStatus.choices,
        default=MaritalStatus.SINGLE
    )

    phone = models.CharField(
        max_length=20,
        blank=True,
        null=True
    )

    email = models.EmailField(
        blank=True,
        null=True
    )

    profession = models.CharField(
        max_length=150,
        blank=True,
        null=True
    )

    address = models.TextField(
        blank=True,
        null=True
    )

    active = models.BooleanField(
        default=True
    )

    notes = models.TextField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"

    def __str__(self):
        return self.full_name
    
    def save(self, *args, **kwargs):

        if not self.member_code:

            last_member = Member.objects.order_by('-id').first()

            if last_member:
                last_id = last_member.id + 1
            else:
                last_id = 1

            self.member_code = f"MEM{last_id:04d}"

        super().save(*args, **kwargs)