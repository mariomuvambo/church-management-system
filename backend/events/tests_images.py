from datetime import timedelta
from unittest.mock import patch

from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone

from accounts.testing import ParishTestCase
from events.models import Event

# Um PNG mínimo, só para o teste (o Cloudinary é simulado)
PNG = (
    b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89"
    b"\x00\x00\x00\rIDATx\x9cc\xf8\x0f\x00\x00\x01\x01\x00\x05\x18\xd8N\x00\x00\x00\x00IEND\xaeB`\x82"
)


def png(name="cartaz.png", content_type="image/png"):
    return SimpleUploadedFile(name, PNG, content_type=content_type)


@patch.dict("os.environ", {"CLOUDINARY_URL": "cloudinary://key:secret@teste"})
class EventImageTests(ParishTestCase):

    def setUp(self):
        super().setUp()
        start = timezone.now() + timedelta(days=3)
        self.event = Event.objects.create(title="Festa", location="Igreja", start_date=start, end_date=start + timedelta(hours=2))
        self.url = f"/api/events/{self.event.id}/image/"

    def test_secretaria_envia_imagem(self):
        with patch("cloudinary.uploader.upload", return_value={"public_id": "paroquia-digital/events/event_1_abc"}) as up:
            r = self.as_user(self.secretario).post(self.url, {"image": png()}, format="multipart")
        self.assertEqual(r.status_code, 201)
        self.assertTrue(up.called)
        self.event.refresh_from_db()
        self.assertEqual(self.event.image_public_id, "paroquia-digital/events/event_1_abc")
        self.assertIn("res.cloudinary.com", r.json()["image_thumb"])

    def test_membro_nao_pode(self):
        r = self.as_user(self.membro).post(self.url, {"image": png()}, format="multipart")
        self.assertEqual(r.status_code, 403)

    def test_tipo_de_ficheiro_recusado(self):
        r = self.as_user(self.secretario).post(self.url, {"image": png("doc.pdf", "application/pdf")}, format="multipart")
        self.assertEqual(r.status_code, 400)

    def test_trocar_apaga_a_antiga(self):
        self.event.image_public_id = "antiga"
        self.event.save()
        with patch("cloudinary.uploader.upload", return_value={"public_id": "nova"}), patch("cloudinary.uploader.destroy") as destroy:
            self.as_user(self.secretario).post(self.url, {"image": png()}, format="multipart")
        destroy.assert_called_once()
        self.assertEqual(destroy.call_args[0][0], "antiga")

    def test_remover(self):
        self.event.image_public_id = "antiga"
        self.event.save()
        with patch("cloudinary.uploader.destroy") as destroy:
            r = self.as_user(self.secretario).delete(self.url)
        self.assertEqual(r.status_code, 204)
        destroy.assert_called_once()
        self.event.refresh_from_db()
        self.assertEqual(self.event.image_public_id, "")

    def test_a_lista_mostra_a_miniatura(self):
        self.event.image_public_id = "paroquia-digital/events/x"
        self.event.save()
        r = self.as_user(self.membro).get(f"/api/events/{self.event.id}/")
        self.assertIn("res.cloudinary.com", r.json()["image_thumb"])

    @patch.dict("os.environ", {"CLOUDINARY_URL": ""})
    def test_sem_configuracao(self):
        r = self.as_user(self.secretario).post(self.url, {"image": png()}, format="multipart")
        self.assertEqual(r.status_code, 503)