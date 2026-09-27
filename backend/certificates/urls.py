from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import CertificateDownloadView, CertificateVerifyView, CertificateViewSet

router = DefaultRouter()
router.register("", CertificateViewSet, basename="certificates")

urlpatterns = [
    # Público, aberto pelo QR code. Tem de vir antes das rotas do router.
    path("verify/<str:code>/", CertificateVerifyView.as_view(), name="certificate-verify"),
    path("download/<str:token>/", CertificateDownloadView.as_view(), name="certificate-download"),
] + router.urls