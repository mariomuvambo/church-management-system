from io import BytesIO

from django.http import FileResponse

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from reportlab.pdfgen import canvas
import qrcode
from reportlab.lib.utils import ImageReader
from PIL import Image

from .models import Certificate
from .serializers import CertificateSerializer


class CertificateViewSet(viewsets.ModelViewSet):
    queryset = Certificate.objects.all().order_by("-created_at")
    serializer_class = CertificateSerializer
    permission_classes = [IsAuthenticated]

    @action(detail=True, methods=["get"])
    def pdf(self, request, pk=None):
        certificate = self.get_object()

        buffer = BytesIO()
        p = canvas.Canvas(buffer)

        # =========================
        # CABEÇALHO (CENTRALIZADO)
        # =========================
        p.setFont("Helvetica-Bold", 20)
        p.drawCentredString(300, 800, "PARÓQUIA SÃO JOÃO BAPTISTA")

        p.setFont("Helvetica-Bold", 18)
        p.drawCentredString(300, 750, "CERTIFICADO")

        # =========================
        # CONTEÚDO
        # =========================
        p.setFont("Helvetica", 12)
        p.drawCentredString(
            300,
            700,
            f"Certificamos que {certificate.member.full_name}"
        )

        p.drawCentredString(
            300,
            670,
            f"recebeu o sacramento de {certificate.certificate_type}"
        )

        p.drawCentredString(
            300,
            640,
            f"em {certificate.issue_date}"
        )

        # =========================
        # LINHA ASSINATURA
        # =========================
        p.drawCentredString(300, 600, "__________________________")
        p.drawCentredString(300, 580, "Pároco")

        # =========================
        # QR CODE (ANTES DO SAVE)
        # =========================
        verify_url = f"http://127.0.0.1:8000/api/certificates/{certificate.id}/verify/"
        qr = qrcode.make(verify_url)
        qr = qrcode.make(verify_url)

        qr_buffer = BytesIO()
        qr.save(qr_buffer)
        qr_buffer.seek(0)

        qr_image = ImageReader(qr_buffer)
        qr = qrcode.make(verify_url).convert("RGB")

        p.drawImage(qr_image, 450, 650, width=100, height=100)


     

        # FINALIZA PDF
        p.save()
        buffer.seek(0)

        # marca como gerado
        certificate.generated = True
        certificate.save()

        return FileResponse(
            buffer,
            as_attachment=True,
            filename=f"certificate_{certificate.id}.pdf"
        )

    @action(detail=True, methods=["get"], permission_classes=[])
    def verify(self, request, pk=None):
        try:
            certificate = self.get_object()
        except Exception:
            return Response(
                {"valid": False},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response({
            "valid": True,
            "member": certificate.member.full_name,
            "type": certificate.certificate_type,
            "issue_date": certificate.issue_date,
            "generated": certificate.generated
        })