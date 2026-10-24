from accounts.models import User
from accounts.testing import ParishTestCase
from members.models import Member

NEW = {"first_name": "Rita", "last_name": "Sitoe", "email": "rita@test.org", "password": "UmaSenhaBoa!2026", "note": "Coro"}


class SignupApprovalTests(ParishTestCase):

    def signup(self, **extra):
        self.as_user(None)
        return self.client.post("/api/auth/signup/", {**NEW, **extra})

    def test_registo_fica_pendente_e_sem_acesso(self):
        self.assertEqual(self.signup().status_code, 201)
        user = User.objects.get(email="rita@test.org")
        self.assertEqual(user.approval_status, "PENDING")
        self.assertFalse(user.is_active)
        self.assertEqual(user.role, "MEMBRO")

    def test_pendente_nao_entra_e_recebe_explicacao(self):
        self.signup()
        r = self.client.post("/api/auth/login/", {"email": "rita@test.org", "password": NEW["password"]})
        self.assertEqual(r.status_code, 403)
        self.assertIn("aprovação", r.json()["detail"])

    def test_senha_errada_nao_revela_o_estado(self):
        self.signup()
        r = self.client.post("/api/auth/login/", {"email": "rita@test.org", "password": "errada"})
        self.assertEqual(r.status_code, 401)

    def test_email_repetido_e_recusado(self):
        self.signup()
        r = self.signup()
        self.assertEqual(r.status_code, 400)
        self.assertIn("email", r.json())

    def test_admins_sao_avisados(self):
        self.signup()
        self.assertEqual(self.as_user(self.admin).get("/api/notifications/unread-count/").json()["unread"], 1)

    def test_so_o_admin_ve_e_aprova_pedidos(self):
        self.signup()
        rita = User.objects.get(email="rita@test.org")
        self.assertEqual(self.as_user(self.secretario).get("/api/auth/requests/").status_code, 403)
        self.assertEqual(
            self.as_user(self.secretario).post(f"/api/auth/requests/{rita.id}/approve/", {"role": "MEMBRO"}).status_code, 403
        )
        rows = self.rows(self.as_user(self.admin).get("/api/auth/requests/"))
        self.assertEqual([x["email"] for x in rows], ["rita@test.org"])
        self.assertEqual(self.client.get("/api/auth/requests/count/").json()["pending"], 1)

    def test_aprovar_com_papel_e_ficha_nova(self):
        self.signup()
        rita = User.objects.get(email="rita@test.org")
        r = self.as_user(self.admin).post(
            f"/api/auth/requests/{rita.id}/approve/", {"role": "CATEQUISTA", "create_member": True, "gender": "F"}
        )
        self.assertEqual(r.status_code, 200)
        rita.refresh_from_db()
        self.assertEqual(rita.approval_status, "APPROVED")
        self.assertTrue(rita.is_active)
        self.assertEqual(rita.role, "CATEQUISTA")
        self.assertTrue(Member.objects.filter(user=rita).exists())

        self.as_user(None)
        login = self.client.post("/api/auth/login/", {"email": "rita@test.org", "password": NEW["password"]})
        self.assertEqual(login.status_code, 200)
        self.assertIn("access", login.json())

    def test_aprovar_ligando_a_ficha_existente(self):
        self.other_member.email = "rita@test.org"
        self.other_member.save()
        self.signup()
        rita = User.objects.get(email="rita@test.org")

        rows = self.rows(self.as_user(self.admin).get("/api/auth/requests/"))
        self.assertEqual(rows[0]["matching_members"][0]["id"], self.other_member.id)

        r = self.client.post(f"/api/auth/requests/{rita.id}/approve/", {"role": "MEMBRO", "member": self.other_member.id})
        self.assertEqual(r.status_code, 200)
        self.other_member.refresh_from_db()
        self.assertEqual(self.other_member.user_id, rita.id)

    def test_nao_liga_a_ficha_que_ja_tem_conta(self):
        self.signup()
        rita = User.objects.get(email="rita@test.org")
        r = self.as_user(self.admin).post(f"/api/auth/requests/{rita.id}/approve/", {"role": "MEMBRO", "member": self.member.id})
        self.assertEqual(r.status_code, 400)

    def test_recusar(self):
        self.signup()
        rita = User.objects.get(email="rita@test.org")
        r = self.as_user(self.admin).post(f"/api/auth/requests/{rita.id}/reject/", {"reason": "Não é da paróquia"})
        self.assertEqual(r.status_code, 200)
        rita.refresh_from_db()
        self.assertEqual(rita.approval_status, "REJECTED")

        self.as_user(None)
        login = self.client.post("/api/auth/login/", {"email": "rita@test.org", "password": NEW["password"]})
        self.assertEqual(login.status_code, 403)

    def test_contas_antigas_continuam_a_entrar(self):
        from accounts.testing import PASSWORD
        r = self.client.post("/api/auth/login/", {"email": "membro@test.org", "password": PASSWORD})
        self.assertEqual(r.status_code, 200)