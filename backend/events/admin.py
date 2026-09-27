from django.contrib import admin

from .models import Event, EventParticipant


class ParticipantInline(admin.TabularInline):
    model = EventParticipant
    extra = 0
    fields = ("member", "attended", "notes", "registered_at")
    readonly_fields = ("registered_at",)


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ("title", "start_date", "location", "status", "active")
    list_filter = ("status", "active", "start_date")
    search_fields = ("title", "location", "organizer")
    date_hierarchy = "start_date"
    inlines = [ParticipantInline]
    readonly_fields = ("created_by", "created_at", "updated_at")

    def save_model(self, request, obj, form, change):
        if not obj.created_by_id:
            obj.created_by = request.user
        super().save_model(request, obj, form, change)