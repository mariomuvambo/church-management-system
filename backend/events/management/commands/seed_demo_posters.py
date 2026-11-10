"""
Cartazes de exemplo para os eventos da paróquia de demonstração.

    python manage.py seed_demo_posters

Desenha um cartaz para cada evento (tema vinho e dourado, cruz, título, data e local),
envia-o para o Cloudinary e liga-o ao evento. As imagens são geradas aqui: não há
fotografias de terceiros nem direitos de autor envolvidos.

SEGURANÇA: tal como o seed_demo, só corre numa base de dados com "demo" no nome e com
o DEBUG ligado (--force salta esta verificação; é usado pelos testes).
Precisa da CLOUDINARY_URL configurada.
"""
import io
import os

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import connection
from django.utils import timezone

from events.images import _cloudinary, destroy_image, folder
from events.models import Event

MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho",
          "agosto", "setembro", "outubro", "novembro", "dezembro"]
WEEKDAYS = ["segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado", "domingo"]

# Pares de cores (topo, fundo) para os cartazes não serem todos iguais
PALETTES = [
    ((74, 14, 28), (30, 16, 48)),    # vinho → noite
    ((46, 15, 42), (14, 30, 52)),    # ameixa → azul-noite
    ((60, 34, 16), (30, 16, 48)),    # castanho → noite
    ((24, 50, 44), (16, 22, 40)),    # verde-escuro → azul
]
GOLD = (201, 162, 74)
IVORY = (250, 246, 238)


def _font(size, bold=False):
    """Uma fonte com acentos. A Vera vem com o ReportLab (já instalado, usado nas certidões),
    por isso existe sempre no servidor; a DejaVu fica como alternativa."""
    from PIL import ImageFont

    candidates = []
    try:
        import reportlab

        fonts_dir = os.path.join(os.path.dirname(reportlab.__file__), "fonts")
        candidates.append(os.path.join(fonts_dir, "VeraBd.ttf" if bold else "Vera.ttf"))
    except ImportError:
        pass
    candidates += [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default(size=size)


def _wrap(draw, text, font, max_width):
    words, lines, line = text.split(), [], ""
    for w in words:
        test = f"{line} {w}".strip()
        if draw.textlength(test, font=font) <= max_width:
            line = test
        else:
            if line:
                lines.append(line)
            line = w
    if line:
        lines.append(line)
    return lines


def draw_poster(event, index=0, parish="Paróquia de demonstração"):
    """Devolve os bytes PNG de um cartaz 1600×900 para o evento."""
    from PIL import Image, ImageDraw

    W, H = 1600, 900
    top, bottom = PALETTES[index % len(PALETTES)]
    img = Image.new("RGB", (W, H))
    px = img.load()
    for y in range(H):
        t = y / (H - 1)
        c = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        for x in range(W):
            px[x, y] = c

    d = ImageDraw.Draw(img)

    # Moldura dourada dupla
    d.rounded_rectangle((40, 40, W - 40, H - 40), radius=36, outline=GOLD, width=4)
    d.rounded_rectangle((60, 60, W - 60, H - 60), radius=28, outline=(*GOLD,), width=1)

    # Cruz no topo
    cx, cy = W // 2, 170
    d.rectangle((cx - 9, cy - 70, cx + 9, cy + 70), fill=GOLD)
    d.rectangle((cx - 46, cy - 32, cx + 46, cy - 14), fill=GOLD)
    # Traços de ornamento ao lado da cruz
    d.line((cx - 260, cy, cx - 90, cy), fill=GOLD, width=2)
    d.line((cx + 90, cy, cx + 260, cy), fill=GOLD, width=2)

    # Título
    title_font = _font(92, bold=True)
    lines = _wrap(d, event.title, title_font, W - 300)[:2]
    y = 300
    for line in lines:
        wline = d.textlength(line, font=title_font)
        d.text(((W - wline) / 2, y), line, font=title_font, fill=IVORY)
        y += 110

    # Data e hora
    start = timezone.localtime(event.start_date)
    when = f"{WEEKDAYS[start.weekday()].capitalize()}, {start.day} de {MONTHS[start.month - 1]} · {start:%H:%M}"
    info_font = _font(46)
    w = d.textlength(when, font=info_font)
    d.text(((W - w) / 2, y + 30), when, font=info_font, fill=GOLD)

    # Local
    place_font = _font(38)
    place = _wrap(d, event.location or "", place_font, W - 360)[:1]
    if place:
        w = d.textlength(place[0], font=place_font)
        d.text(((W - w) / 2, y + 100), place[0], font=place_font, fill=(230, 220, 200))

    # Paróquia, em baixo
    foot_font = _font(30)
    w = d.textlength(parish, font=foot_font)
    d.text(((W - w) / 2, H - 125), parish, font=foot_font, fill=(200, 185, 150))

    buf = io.BytesIO()
    img.save(buf, format="PNG", optimize=True)
    return buf.getvalue()


class Command(BaseCommand):
    help = "Desenha e envia cartazes de exemplo para os eventos da demonstração."

    def add_arguments(self, parser):
        parser.add_argument("--force", action="store_true", help="Salta a verificação de segurança (só para testes).")
        parser.add_argument("--all", action="store_true", help="Também os eventos passados (por defeito, só os próximos).")
        parser.add_argument("--replace", action="store_true", help="Troca cartazes que já existam.")

    def handle(self, *args, force=False, all=False, replace=False, **options):
        db_name = str(connection.settings_dict.get("NAME", ""))
        if not force:
            if not settings.DEBUG or "demo" not in db_name.lower():
                raise CommandError(f'Recusado: só corre na base de dados de demonstração (agora: "{db_name}").')
        if not os.environ.get("CLOUDINARY_URL"):
            raise CommandError("Falta a CLOUDINARY_URL no backend/.env: sem ela as imagens não têm onde ficar.")

        cloudinary = _cloudinary()
        import cloudinary.uploader  # noqa: F401  (garante o submódulo carregado)

        events = Event.objects.order_by("start_date")
        if not all:
            events = events.filter(end_date__gte=timezone.now())
        parish = getattr(settings, "PARISH_NAME", "") or "Paróquia de demonstração"

        done = 0
        for i, event in enumerate(events):
            if event.image_public_id and not replace:
                self.stdout.write(f"  já tem cartaz: {event.title}")
                continue
            png = draw_poster(event, i, parish)
            result = cloudinary.uploader.upload(
                io.BytesIO(png),
                folder=folder(),
                public_id=f"event_{event.pk}_demo",
                overwrite=True,
                resource_type="image",
            )
            old = event.image_public_id
            event.image_public_id = result["public_id"]
            event.save(update_fields=["image_public_id"])
            if old and old != event.image_public_id:
                destroy_image(old)
            done += 1
            self.stdout.write(self.style.SUCCESS(f"  cartaz: {event.title}"))

        self.stdout.write(self.style.SUCCESS(f"\n{done} cartaz(es) enviados."))