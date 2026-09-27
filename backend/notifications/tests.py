from django.test import TestCase

# Create your tests here.
from accounts.testing import ParishTestCase
from notifications.emails import unsubscribe_token


class NotificationTests(ParishTestCase):

    def test_so_a_equipa_envia_avisos(self):
        data = {"title": "Missa de domingo", "body": "Às 8h00", "roles": [], "send_email": False}
        self.assertEqual(self.as_user(self.membro).post("/api/notifications/announce/", data, format="json").status_code, 403)
        r = self.as_user(self.secretario).post("/api/notifications/announce/", data, format="json")
        self.assertEqual(r.status_code, 201)
        self.assertGreaterEqual(r.json()["sent"], 1)

    def test_membro_recebe_e_marca_como_lido(self):
        self.as_user(self.secretario).post(
            "/api/notifications/announce/", {"title": "Aviso", "roles": ["MEMBRO"], "send_email": False}, format="json"
        )
        c = self.as_user(self.membro)
        self.assertEqual(c.get("/api/notifications/unread-count/").json()["unread"], 1)
        c.post("/api/notifications/read-all/")
        self.assertEqual(c.get("/api/notifications/unread-count/").json()["unread"], 0)

    def test_cancelar_emails_pelo_link(self):
        token = unsubscribe_token(self.membro)
        self.as_user(None)
        self.assertEqual(self.client.get(f"/api/notifications/unsubscribe/{token}/").status_code, 200)
        self.client.post(f"/api/notifications/unsubscribe/{token}/")
        self.membro.refresh_from_db()
        self.assertFalse(self.membro.email_notifications)

    def test_registar_telemovel_para_push(self):
        r = self.as_user(self.membro).post("/api/notifications/push-token/", {"token": "ExponentPushToken[teste]", "platform": "android"})
        self.assertEqual(r.status_code, 200)