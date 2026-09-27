from django.conf import settings
from django.core import signing
from django.http import FileResponse, HttpResponse
from django.utils.html import escape
from rest_framework import status, viewsets
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.views import APIView

from accounts.permissions import STAFF_ROLES, CanManageMembers, has_role
from notifications.models import Notification
from notifications.services import notify

from .models import Certificate
from .pdf import build_certificate_pdf, long_date
from .serializers import CertificateSerializer


def certificates_for(user):
    """A equipa vê todas; um membro só vê as suas."""
    qs = Certificate.objects.select_related("member", "sacrament", "issued_by")
    if has_role(user, STAFF_ROLES):
        return qs
    return qs.filter(member__user=user)


class CertificateViewSet(viewsets.ModelViewSet):
    """GET ?member=3  ?type=BAPTISM
    Emitir e editar observações: secretaria, padre, admin. Apagar: padre, admin."""

    serializer_class = CertificateSerializer
    permission_classes = [CanManageMembers]

    def get_queryset(self):
        qs = certificates_for(self.request.user)
        p = self.request.query_params
        if p.get("member"):
            qs = qs.filter(member_id=p["member"])
        if p.get("type"):
            qs = qs.filter(certificate_type=p["type"])
        return qs.order_by("-created_at")

    def perform_create(self, serializer):
        cert = serializer.save(issued_by=self.request.user)

        member_user = getattr(cert.member, "user", None)
        if member_user and member_user.pk != self.request.user.pk:
            notify(
                member_user,
                title=f"{cert.get_certificate_type_display()}: certidão emitida",
                body="Pode ver e descarregar a sua certidão na app.",
                kind=Notification.Kind.SYSTEM,
                data={"route": f"/certificates/{cert.pk}"},
                email=False,
            )

    @action(detail=True, methods=["get"])
    def pdf(self, request, pk=None):
        """Descarregar o PDF. Quem pode ver a certidão pode descarregá-la."""
        cert = self.get_object()

        # Certidões emitidas antes desta versão não tinham o sacramento ligado
        if cert.certificate_type != "MEMBER" and cert.sacrament_id is None:
            from .serializers import SACRAMENT_FOR
            from sacraments.models import Sacrament

            cert.sacrament = (
                Sacrament.objects.filter(member=cert.member, sacrament_type=SACRAMENT_FOR[cert.certificate_type])
                .order_by("-date")
                .first()
            )
            if cert.sacrament is None:
                return Response(
                    {"detail": "Esta certidão antiga não tem o sacramento registado. Registe o sacramento e emita uma certidão nova."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            cert.save(update_fields=["sacrament"])

        buffer = build_certificate_pdf(cert)

        if not cert.generated:
            cert.generated = True
            cert.save(update_fields=["generated"])

        return pdf_response(cert, buffer)

    @action(detail=True, methods=["get"], url_path="download-link")
    def download_link(self, request, pk=None):
        """Link temporário (5 minutos) para abrir o PDF no navegador do telemóvel,
        que não tem o token da app. Só o recebe quem pode ver a certidão."""
        cert = self.get_object()
        token = signing.dumps(cert.pk, salt=DOWNLOAD_SALT)
        base = getattr(settings, "SITE_URL", "").rstrip("/") or request.build_absolute_uri("/").rstrip("/")
        return Response({"url": f"{base}/api/certificates/download/{token}/", "expires_in": DOWNLOAD_MAX_AGE})


DOWNLOAD_SALT = "certificates.download"
DOWNLOAD_MAX_AGE = 5 * 60  # segundos


def pdf_response(cert, buffer, inline=False):
    name = cert.member.full_name.replace(" ", "_")
    return FileResponse(
        buffer,
        as_attachment=not inline,
        filename=f"certidao_{cert.certificate_type.lower()}_{name}_{cert.verification_code}.pdf",
        content_type="application/pdf",
    )


class CertificateDownloadView(APIView):
    """Descarga pelo link temporário. O token assinado é a autorização."""

    permission_classes = []
    authentication_classes = []

    def get(self, request, token):
        try:
            pk = signing.loads(token, salt=DOWNLOAD_SALT, max_age=DOWNLOAD_MAX_AGE)
        except signing.SignatureExpired:
            return HttpResponse(page("""
              <div class="icon bad">&#9203;</div>
              <h1>Link expirado</h1>
              <p>Por segurança, o link do PDF só é válido durante 5 minutos. Volte à app e toque outra vez em «Abrir PDF».</p>"""), status=410)
        except signing.BadSignature:
            return HttpResponse(page("""
              <div class="icon bad">&#10007;</div>
              <h1>Link inválido</h1>
              <p>Abra a certidão a partir da app da paróquia.</p>"""), status=400)

        cert = Certificate.objects.select_related("member", "sacrament", "issued_by").filter(pk=pk).first()
        if cert is None:
            return HttpResponse(page("<h1>Certidão não encontrada</h1>"), status=404)

        buffer = build_certificate_pdf(cert)
        if not cert.generated:
            cert.generated = True
            cert.save(update_fields=["generated"])
        # inline: o navegador mostra o PDF em vez de o descarregar logo
        return pdf_response(cert, buffer, inline=True)


class CertificateVerifyView(APIView):
    """Página pública aberta pelo QR code. Não precisa de login.
    Usa o código aleatório (não o número da certidão), por isso ninguém consegue
    percorrer as certidões da paróquia."""

    permission_classes = []
    authentication_classes = []

    def get(self, request, code):
        cert = (
            Certificate.objects.select_related("member", "sacrament")
            .filter(verification_code=code.strip().upper())
            .first()
        )

        if cert is None:
            body = """
              <div class="icon bad">&#10007;</div>
              <h1>Certidão não encontrada</h1>
              <p>Este código não corresponde a nenhuma certidão emitida pela paróquia.
                 Confirme se o código foi escrito corretamente.</p>"""
            return HttpResponse(page(body), status=404)

        rows = [
            ("Tipo", cert.get_certificate_type_display()),
            ("Nome", cert.member.full_name),
            ("Código de membro", cert.member.member_code),
        ]
        if cert.sacrament:
            rows.append(("Data do sacramento", long_date(cert.sacrament.date)))
        rows.append(("Emitida em", long_date(cert.issue_date)))
        rows.append(("Código", cert.verification_code))

        table = "".join(f"<tr><th>{escape(k)}</th><td>{escape(v)}</td></tr>" for k, v in rows)
        body = f"""
          <div class="icon ok">&#10003;</div>
          <h1>Certidão autêntica</h1>
          <p>Este documento foi emitido pela secretaria paroquial.</p>
          <table>{table}</table>"""
        return HttpResponse(page(body))


def page(body):
    from django.conf import settings

    parish = escape(getattr(settings, "PARISH_NAME", "Paróquia"))
    return f"""<!DOCTYPE html>
<html lang="pt"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Verificação de certidão</title>
<style>
  body {{ margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center;
         background:linear-gradient(170deg,#4A0E1C,#1E1030); font-family:Arial,Helvetica,sans-serif; padding:20px; box-sizing:border-box; }}
  .card {{ background:#FAF6EE; max-width:440px; width:100%; border-radius:24px; padding:30px 26px; text-align:center;
          border-top:3px solid #C9A24A; color:#2B1B17; }}
  .parish {{ color:#A8832F; font-size:13px; font-weight:bold; letter-spacing:1px; text-transform:uppercase; }}
  .icon {{ width:64px; height:64px; border-radius:32px; margin:16px auto 8px; display:flex; align-items:center;
          justify-content:center; font-size:32px; color:#fff; }}
  .ok {{ background:#2F6B4F; }} .bad {{ background:#B3261E; }}
  h1 {{ font-family:Georgia,serif; font-size:24px; margin:8px 0; }}
  p {{ color:#7A6A5A; line-height:1.5; margin:0 0 16px; }}
  table {{ width:100%; border-collapse:collapse; text-align:left; font-size:14px; }}
  th {{ color:#7A6A5A; font-weight:normal; padding:9px 4px; border-top:1px solid #E6DCCB; width:45%; }}
  td {{ font-weight:bold; padding:9px 4px; border-top:1px solid #E6DCCB; }}
</style></head>
<body><div class="card"><div class="parish">&#10013; {parish}</div>{body}</div></body></html>"""