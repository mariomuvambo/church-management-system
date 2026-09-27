from datetime import date, timedelta

from accounts.testing import ParishTestCase


class SacramentTests(ParishTestCase):

    def data(self, **extra):
        base = {"member": self.member.id, "sacrament_type": "BAPTISM", "date": "2015-04-12", "celebrant": "Pe. João"}
        base.update(extra)
        return base

    def test_secretaria_regista_e_membro_nao(self):
        self.assertEqual(self.as_user(self.secretario).post("/api/sacraments/", self.data()).status_code, 201)
        self.assertEqual(self.as_user(self.membro).post("/api/sacraments/", self.data(sacrament_type="CONFIRMATION")).status_code, 403)

    def test_batismo_so_uma_vez(self):
        c = self.as_user(self.secretario)
        self.assertEqual(c.post("/api/sacraments/", self.data()).status_code, 201)
        r = c.post("/api/sacraments/", self.data(date="2016-01-01"))
        self.assertEqual(r.status_code, 400)
        self.assertIn("sacrament_type", r.json())

    def test_matrimonio_pode_repetir(self):
        c = self.as_user(self.secretario)
        self.assertEqual(c.post("/api/sacraments/", self.data(sacrament_type="MARRIAGE", date="2010-05-01")).status_code, 201)
        self.assertEqual(c.post("/api/sacraments/", self.data(sacrament_type="MARRIAGE", date="2020-05-01")).status_code, 201)

    def test_data_no_futuro_e_recusada(self):
        amanha = (date.today() + timedelta(days=2)).isoformat()
        r = self.as_user(self.secretario).post("/api/sacraments/", self.data(date=amanha))
        self.assertEqual(r.status_code, 400)

    def test_membro_so_ve_os_seus(self):
        c = self.as_user(self.secretario)
        c.post("/api/sacraments/", self.data())
        c.post("/api/sacraments/", self.data(member=self.other_member.id))
        rows = self.rows(self.as_user(self.membro).get("/api/sacraments/"))
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["member"], self.member.id)