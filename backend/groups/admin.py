from django.contrib import admin

from .models import Group, GroupMember


class GroupMemberInline(admin.TabularInline):
    model = GroupMember
    extra = 0
    fields = ("member", "leadership", "joined_at")
    readonly_fields = ("joined_at",)


@admin.register(Group)
class ParishGroupAdmin(admin.ModelAdmin):
    list_display = ("name", "meeting_info", "active", "created_at")
    list_filter = ("active",)
    search_fields = ("name", "description")
    inlines = [GroupMemberInline]
    readonly_fields = ("created_by", "created_at", "updated_at")