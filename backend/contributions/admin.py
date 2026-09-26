from django.contrib import admin

from .models import Contribution, ContributionCategory


@admin.register(ContributionCategory)
class ContributionCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "active", "created_at")
    list_filter = ("active",)
    search_fields = ("name",)


@admin.register(Contribution)
class ContributionAdmin(admin.ModelAdmin):
    list_display = ("receipt_number", "contribution_date", "member", "category", "amount", "payment_method", "created_by")
    list_filter = ("category", "payment_method", "contribution_date")
    search_fields = ("receipt_number", "member__first_name", "member__last_name", "member__member_code")
    date_hierarchy = "contribution_date"
    # "member" fica como lista normal: a pesquisa automática exige search_fields no admin dos membros
    autocomplete_fields = ("category",)
    # O número do recibo é gerado pelo sistema
    readonly_fields = ("receipt_number", "created_by", "created_at")

    def save_model(self, request, obj, form, change):
        if not obj.created_by_id:
            obj.created_by = request.user
        super().save_model(request, obj, form, change)