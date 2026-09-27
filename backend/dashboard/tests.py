from accounts.testing import ParishTestCase


class DashboardTests(ParishTestCase):

    def test_membro_nao_ve_o_painel(self):
        self.assertEqual(self.as_user(self.membro).get("/api/dashboard/").status_code, 403)

    def test_secretaria_ve_a_comunidade_mas_nao_o_dinheiro(self):
        r = self.as_user(self.secretario).get("/api/dashboard/")
        self.assertEqual(r.status_code, 200)
        self.assertIsNone(r.json()["finance"])
        self.assertEqual(r.json()["goals"], [])

    def test_tesouraria_ve_o_dinheiro(self):
        r = self.as_user(self.tesoureiro).get("/api/dashboard/")
        self.assertEqual(r.status_code, 200)
        self.assertIsNotNone(r.json()["finance"])

    def test_progresso_nunca_passa_dos_100(self):
        r = self.as_user(self.admin).get("/api/dashboard/")
        self.assertLessEqual(r.json()["parish_progress"]["percent"], 100)