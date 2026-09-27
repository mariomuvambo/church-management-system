from accounts.codes import issue_code
from accounts.models import AccessCode
from accounts.testing import PASSWORD, ParishTestCase


class AuthTests(ParishTestCase):

    def test_login_devolve_tokens(self):
        r = self.client.post("/api/auth/login/", {"email": "membro@test.org", "password": PASSWORD})
        self.assertEqual(r.status_code, 200)
        self.assertIn("access", r.json())

    def test_me_inclui_a_ficha_de_membro(self):
        r = self.as_user(self.membro).get("/api/auth/me/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json()["member"]["id"], self.member.id)

    def test_registo_publico_esta_fechado(self):
        data = {"username": "novo", "email": "novo@test.org", "password": PASSWORD, "first_name": "N", "last_name": "V"}
        self.assertIn(self.client.post("/api/auth/register/", data).status_code, (401, 403))
        self.assertEqual(self.as_user(self.membro).post("/api/auth/register/", data).status_code, 403)

    def test_so_admin_ve_utilizadores(self):
        self.assertEqual(self.as_user(self.secretario).get("/api/auth/users/").status_code, 403)
        self.assertEqual(self.as_user(self.admin).get("/api/auth/users/").status_code, 200)

    def test_admin_nao_muda_o_proprio_papel(self):
        r = self.as_user(self.admin).patch(f"/api/auth/users/{self.admin.id}/", {"role": "MEMBRO"})
        self.assertEqual(r.status_code, 400)


class InviteAndCodesTests(ParishTestCase):

    def test_convite_e_ativacao(self):
        self.other_member.email = "joao@test.org"
        self.other_member.save()

        r = self.as_user(self.secretario).post(f"/api/members/{self.other_member.id}/invite/")
        self.assertEqual(r.status_code, 201)
        code = r.json()["code"]

        self.as_user(None)
        r = self.client.post("/api/auth/activate/", {"email": "joao@test.org", "code": code, "password": "OutraSenha!2026"})
        self.assertEqual(r.status_code, 200)
        self.assertIn("access", r.json())

        r = self.client.post("/api/auth/login/", {"email": "joao@test.org", "password": "OutraSenha!2026"})
        self.assertEqual(r.status_code, 200)

    def test_membro_nao_pode_convidar(self):
        r = self.as_user(self.membro).post(f"/api/members/{self.other_member.id}/invite/")
        self.assertEqual(r.status_code, 403)

    def test_codigo_errado_e_recusado(self):
        issue_code(self.membro, AccessCode.Purpose.RESET)
        r = self.client.post("/api/auth/reset-password/", {"email": "membro@test.org", "code": "000000", "password": "NovaSenha!2026"})
        self.assertEqual(r.status_code, 400)

    def test_recuperacao_de_senha(self):
        code, _ = issue_code(self.membro, AccessCode.Purpose.RESET)
        r = self.client.post("/api/auth/reset-password/", {"email": "membro@test.org", "code": code, "password": "NovaSenha!2026"})
        self.assertEqual(r.status_code, 200)
        self.membro.refresh_from_db()
        self.assertTrue(self.membro.check_password("NovaSenha!2026"))

    def test_esqueci_a_senha_nao_revela_se_o_email_existe(self):
        a = self.client.post("/api/auth/forgot-password/", {"email": "membro@test.org"})
        b = self.client.post("/api/auth/forgot-password/", {"email": "nao.existe@test.org"})
        self.assertEqual(a.status_code, 200)
        self.assertEqual(a.json(), b.json())