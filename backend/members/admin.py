from django.contrib import admin

from .models import (
    Family,
    Member
)


@admin.register(Family)
class FamilyAdmin(admin.ModelAdmin):

    list_display = (
        "family_code",
        "family_name",
        "phone"
    )


@admin.register(Member)
class MemberAdmin(admin.ModelAdmin):

    list_display = (
        "member_code",
        "first_name",
        "last_name",
        "phone",
        "active"
    )

    search_fields = (
        "member_code",
        "first_name",
        "last_name",
        "phone",
    )