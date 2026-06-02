from django.db import models
from members.models import Member


class Group(models.Model):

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

class GroupMember(models.Model):

    group = models.ForeignKey(
        Group,
        on_delete=models.CASCADE,
        related_name="members"
    )

    member = models.ForeignKey(
        Member,
        on_delete=models.CASCADE
    )

    joined_at = models.DateField(
        auto_now_add=True
    )

    leadership = models.BooleanField(
        default=False
    )

    class Meta:
        unique_together = (
            "group",
            "member"
        )

    def __str__(self):
        return (
            f"{self.member.full_name} - "
            f"{self.group.name}"
        )