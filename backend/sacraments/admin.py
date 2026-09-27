from django.contrib import admin

from .models import Sacrament


@admin.register(Sacrament)
class SacramentAdmin(admin.ModelAdmin):
    list_display = ("member", "sacrament_type", "date", "celebrant", "book", "page", "number")
    list_filter = ("sacrament_type", "date")
    search_fields = ("member__first_name", "member__last_name", "member__member_code", "celebrant")
    date_hierarchy = "date"
    readonly_fields = ("created_by", "created_at", "updated_at")

    def save_model(self, request, obj, form, change):
        if not obj.created_by_id:
            obj.created_by = request.user
        super().save_model(request, obj, form, change)