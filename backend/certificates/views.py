from io import BytesIO
import qrcode

from django.http import FileResponse

from reportlab.pdfgen import canvas
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import viewsets
from reportlab.lib.utils import ImageReader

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
        # HEADER
        # =========================
        p.setFont("Helvetica-Bold", 20)
        p.drawCentredString(300, 800, "PARÓQUIA SÃO JOÃO BAPTISTA")

        p.setFont("Helvetica-Bold", 16)
        p.drawCentredString(300, 760, "CERTIFICADO PAROQUIAL")

        # =========================
        # CONTENT
        # =========================
        p.setFont("Helvetica", 12)

        p.drawCentredString(
            300,
            700,
            f"Certificamos que {certificate.member.full_name}"
        )

        p.drawCentredString(
            300,
            680,
            f"recebeu o sacramento de {certificate.certificate_type}"
        )

        p.drawCentredString(
            300,
            660,
            f"em {certificate.issue_date}"
        )

        # =========================
        # QR CODE (VERIFICAÇÃO)
        # =========================
        verify_url = request.build_absolute_uri(
            f"/api/certificates/{certificate.id}/verify/"
        )

        qr = qrcode.make(verify_url)

        qr_buffer = BytesIO()
        qr.save(qr_buffer)
        qr_buffer.seek(0)

        qr_image = ImageReader(qr_buffer)

        p.drawImage(
            qr_image,
            450,
            650,
            width=100,
            height=100
        )

      

        # =========================
        # ASSINATURA
        # =========================
        p.drawCentredString(300, 580, "__________________________")
        p.drawCentredString(300, 560, "Pároco")

        p.save()
        buffer.seek(0)

        certificate.generated = True
        certificate.save()

        return FileResponse(
            buffer,
            as_attachment=True,
            filename=f"certificate_{certificate.id}.pdf"
        )

    @action(
        detail=True,
        methods=["get"],
        permission_classes=[AllowAny]
    )
    def verify(self, request, pk=None):

        certificate = self.get_object()

        return Response({
            "valid": True,
            "member": certificate.member.full_name,
            "type": certificate.certificate_type,
            "issue_date": certificate.issue_date,
            "generated": certificate.generated
        })