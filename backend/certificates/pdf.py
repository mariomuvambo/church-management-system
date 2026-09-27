"""PDF da certidão, em A4, com o aspeto de um documento paroquial."""
from io import BytesIO

import qrcode
from django.conf import settings
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfgen import canvas

WINE = HexColor("#4A0E1C")
GOLD = HexColor("#C9A24A")
INK = HexColor("#2B1B17")
MUTED = HexColor("#7A6A5A")

MONTHS = [
    "janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
]

TITLES = {
    "BAPTISM": "CERTIDÃO DE BATISMO",
    "COMMUNION": "CERTIDÃO DE PRIMEIRA COMUNHÃO",
    "CONFIRMATION": "CERTIDÃO DE CRISMA",
    "MARRIAGE": "CERTIDÃO DE MATRIMÓNIO",
    "MEMBER": "DECLARAÇÃO DE MEMBRO",
}

SACRAMENT_NAMES = {
    "BAPTISM": "o sacramento do Batismo",
    "COMMUNION": "a Primeira Comunhão",
    "CONFIRMATION": "o sacramento do Crisma",
    "MARRIAGE": "o sacramento do Matrimónio",
}


def long_date(d):
    """date -> "12 de abril de 2015" """
    return f"{d.day} de {MONTHS[d.month - 1]} de {d.year}" if d else "-"


def verify_url(certificate):
    base = getattr(settings, "SITE_URL", "").rstrip("/")
    return f"{base}/api/certificates/verify/{certificate.verification_code}/"


def body_text(c):
    """O texto principal, conforme o tipo de certidão."""
    m = c.member
    name = m.full_name.upper()

    if c.certificate_type == "MEMBER":
        status = "membro ativo" if m.active else "membro"
        return (
            f"Declara-se, para os devidos efeitos, que {name}, "
            f"com o código de membro {m.member_code}, é {status} desta paróquia, "
            f"inscrito desde {long_date(m.created_at.date())}."
        )

    s = c.sacrament
    text = (
        f"Certifica-se, para os devidos efeitos, que {name}, "
        f"com o código de membro {m.member_code}, recebeu {SACRAMENT_NAMES[c.certificate_type]} "
        f"no dia {long_date(s.date)}, sendo celebrante {s.celebrant}"
    )
    registo = []
    if s.book:
        registo.append(f"no Livro {s.book}")
    if s.page:
        registo.append(f"folha {s.page}")
    if s.number:
        registo.append(f"sob o n.º {s.number}")
    if registo:
        text += ", conforme consta " + ", ".join(registo) + " dos registos desta paróquia"
    return text + "."


def draw_cross(p, x, y, size):
    p.setStrokeColor(GOLD)
    p.setLineWidth(size / 7)
    p.line(x, y - size / 2, x, y + size / 2)
    p.line(x - size / 3, y + size / 6, x + size / 3, y + size / 6)


def build_certificate_pdf(c) -> BytesIO:
    parish = getattr(settings, "PARISH_NAME", "Paróquia")
    width, height = A4
    buffer = BytesIO()
    p = canvas.Canvas(buffer, pagesize=A4)
    p.setTitle(f"{TITLES[c.certificate_type].title()} - {c.member.full_name}")

    # ---------- Moldura dupla ----------
    p.setStrokeColor(WINE)
    p.setLineWidth(2.5)
    p.rect(28, 28, width - 56, height - 56)
    p.setStrokeColor(GOLD)
    p.setLineWidth(0.8)
    p.rect(36, 36, width - 72, height - 72)

    # ---------- Cabeçalho ----------
    draw_cross(p, width / 2, height - 95, 34)
    p.setFillColor(WINE)
    p.setFont("Times-Bold", 22)
    p.drawCentredString(width / 2, height - 140, parish.upper())
    p.setFillColor(MUTED)
    p.setFont("Helvetica", 9)
    p.drawCentredString(width / 2, height - 156, "SECRETARIA PAROQUIAL")

    p.setStrokeColor(GOLD)
    p.setLineWidth(1)
    p.line(width / 2 - 90, height - 172, width / 2 + 90, height - 172)

    p.setFillColor(INK)
    p.setFont("Times-Bold", 18)
    p.drawCentredString(width / 2, height - 205, TITLES[c.certificate_type])

    # ---------- Texto ----------
    margin = 80
    text_width = width - 2 * margin
    y = height - 260
    p.setFont("Times-Roman", 13)
    for line in simpleSplit(body_text(c), "Times-Roman", 13, text_width):
        p.drawString(margin, y, line)
        y -= 21

    if c.observations:
        y -= 10
        p.setFont("Times-Italic", 11)
        p.setFillColor(MUTED)
        for line in simpleSplit(f"Observações: {c.observations}", "Times-Italic", 11, text_width):
            p.drawString(margin, y, line)
            y -= 17
        p.setFillColor(INK)

    y -= 22
    p.setFont("Times-Roman", 13)
    p.drawString(margin, y, "Por ser verdade, passa-se a presente certidão.")

    # ---------- Local, data e assinatura ----------
    y -= 50
    p.drawRightString(width - margin, y, f"{parish}, {long_date(c.issue_date)}.")

    sig_y = 230
    p.setStrokeColor(INK)
    p.setLineWidth(0.7)
    p.line(width / 2 - 110, sig_y, width / 2 + 110, sig_y)
    p.setFont("Helvetica", 10)
    p.setFillColor(MUTED)
    p.drawCentredString(width / 2, sig_y - 15, "O Pároco")

    # ---------- QR de verificação, no rodapé ----------
    qr_img = qrcode.make(verify_url(c), box_size=6, border=1)
    qr_buffer = BytesIO()
    qr_img.save(qr_buffer, format="PNG")
    qr_buffer.seek(0)
    qr_size = 78
    p.drawImage(ImageReader(qr_buffer), margin, 62, width=qr_size, height=qr_size)

    tx = margin + qr_size + 14
    p.setFillColor(INK)
    p.setFont("Helvetica-Bold", 9)
    p.drawString(tx, 124, "Verificar autenticidade")
    p.setFont("Helvetica", 8.5)
    p.setFillColor(MUTED)
    p.drawString(tx, 110, "Leia o código QR com o telemóvel, ou use o código:")
    p.setFont("Courier-Bold", 13)
    p.setFillColor(WINE)
    p.drawString(tx, 92, c.verification_code)
    p.setFont("Helvetica", 7.5)
    p.setFillColor(MUTED)
    issued_by = (c.issued_by.get_full_name() or c.issued_by.email) if c.issued_by else ""
    p.drawString(tx, 76, f"Emitida em {c.issue_date.strftime('%d/%m/%Y')}" + (f" por {issued_by}" if issued_by else ""))

    p.showPage()
    p.save()
    buffer.seek(0)
    return buffer