from unittest.mock import patch

from django.test import override_settings

from accounts.models import User
from accounts.testing import ParishTestCase

GOOGLE_RITA = {"email": "rita@gmail.com", "email_verified": True, "given_name": "Rita", "family_name": "Sitoe"}


@override_settings(GOOGLE_WEB_CLIENT_ID="teste.apps.googleusercontent.com")
class GoogleAuthTests(ParishTestCase):
    """A Google é simulada: os testes não saem para a internet."""

    def google(self, info):
        self.as_user(None)
        with patch("accounts.google_auth.verify_google_token", return_value=info):
            return self.client.post("/api/auth/google/", {"id_token": "falso"})

    def test_email_novo_fica_pendente(self):
        r = self.google(GOOGLE_RITA)
        self.assertEqual(r.status_code, 202)
        rita = User.objects.get(email="rita@gmail.com")
        self.assertEqual(rita.approval_status, "PENDING")
        self.assertEqual(rita.auth_provider, "GOOGLE")
        self.assertFalse(rita.has_usable_password())
        self.assertEqual(rita.first_name, "Rita")

    def test_segunda_tentativa_ainda_pendente(self):
        self.google(GOOGLE_RITA)
        r = self.google(GOOGLE_RITA)
        self.assertEqual(r.status_code, 403)
        self.assertEqual(r.json()["status"], "pending")

    def test_depois_de_aprovado_entra(self):
        self.google(GOOGLE_RITA)
        rita = User.objects.get(email="rita@gmail.com")
        self.as_user(self.admin).post(f"/api/auth/requests/{rita.id}/approve/", {"role": "MEMBRO"})
        r = self.google(GOOGLE_RITA)
        self.assertEqual(r.status_code, 200)
        self.assertIn("access", r.json())

    def test_conta_existente_por_email_entra_com_google(self):
        r = self.google({"email": "membro@test.org", "email_verified": True})
        self.assertEqual(r.status_code, 200)

    def test_token_invalido(self):
        self.as_user(None)
        with patch("accounts.google_auth.verify_google_token", side_effect=ValueError("mau")):
            r = self.client.post("/api/auth/google/", {"id_token": "falso"})
        self.assertEqual(r.status_code, 400)

    def test_email_nao_confirmado(self):
        r = self.google({**GOOGLE_RITA, "email_verified": False})
        self.assertEqual(r.status_code, 400)

    @override_settings(GOOGLE_WEB_CLIENT_ID="")
    def test_sem_configuracao(self):
        r = self.google(GOOGLE_RITA)
        self.assertEqual(r.status_code, 503)