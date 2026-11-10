from datetime import timedelta
from io import StringIO
from unittest.mock import patch

from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone

from events.management.commands.seed_demo_posters import draw_poster
from events.models import Event


@patch.dict("os.environ", {"CLOUDINARY_URL": "cloudinary://key:secret@teste"})
class DemoPosterTests(TestCase):
    """O Cloudinary é simulado: o teste não sai para a internet."""

    def setUp(self):
        start = timezone.now() + timedelta(days=5)
        self.event = Event.objects.create(
            title="Vigília de Oração", location="Igreja paroquial", start_date=start, end_date=start + timedelta(hours=3)
        )

    def test_desenha_um_png(self):
        png = draw_poster(self.event)
        self.assertTrue(png.startswith(b"\x89PNG"))

    def test_envia_e_liga_ao_evento(self):
        with patch("cloudinary.uploader.upload", return_value={"public_id": "paroquia-digital/events/event_1_demo"}) as up:
            call_command("seed_demo_posters", "--force", stdout=StringIO())
        self.assertTrue(up.called)
        self.event.refresh_from_db()
        self.assertEqual(self.event.image_public_id, "paroquia-digital/events/event_1_demo")

    def test_nao_troca_o_cartaz_que_ja_existe(self):
        self.event.image_public_id = "ja-tinha"
        self.event.save()
        with patch("cloudinary.uploader.upload") as up:
            call_command("seed_demo_posters", "--force", stdout=StringIO())
        up.assert_not_called()