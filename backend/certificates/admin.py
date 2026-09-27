from django.contrib import admin
from django.urls import reverse
from django.utils.html import format_html

from .models import Certificate

# Títulos do admin em português (valem para o site inteiro)
admin.site.site_header = "Paróquia Digital · Administração"
admin.site.site_title = "Paróquia Digital"
admin.site.index_title = "Gestão da paróquia"


@admin.register(Certificate)
class CertificateAdmin(admin.ModelAdmin):
    list_display = ("member", "certificate_type", "issue_date", "verification_code", "generated", "issued_by", "pdf_link")
    list_filter = ("certificate_type", "generated", "issue_date")
    search_fields = ("member__first_name", "member__last_name", "member__member_code", "verification_code")
    date_hierarchy = "issue_date"
    # O sacramento e o código são escolhidos pelo sistema, na API (a app)
    readonly_fields = ("sacrament", "verification_code", "issue_date", "generated", "issued_by", "created_at")

    @admin.display(description="PDF")
    def pdf_link(self, obj):
        url = reverse("certificates-pdf", args=[obj.pk])
        return format_html('<a href="{}" target="_blank">Descarregar</a>', url)

    def has_add_permission(self, request):
        # Emitir pelo admin saltaria a verificação do sacramento: emite-se pela app ou pela API
        return False