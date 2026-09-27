from datetime import date

from accounts.testing import ParishTestCase
from contributions.models import Contribution, ContributionCategory


class ContributionTests(ParishTestCase):

    def setUp(self):
        super().setUp()
        self.dizimo = ContributionCategory.objects.create(name="Dízimo")

    def data(self, **extra):
        base = {"member": self.member.id, "category": self.dizimo.id, "amount": "500.00",
                "contribution_date": date.today().isoformat(), "payment_method": "MPESA"}
        base.update(extra)
        return base

    def test_so_a_tesouraria_regista(self):
        self.assertEqual(self.as_user(self.membro).post("/api/contributions/", self.data()).status_code, 403)
        self.assertEqual(self.as_user(self.secretario).post("/api/contributions/", self.data()).status_code, 403)
        r = self.as_user(self.tesoureiro).post("/api/contributions/", self.data())
        self.assertEqual(r.status_code, 201)
        self.assertTrue(r.json()["receipt_number"].startswith("REC"))

    def test_membro_so_ve_as_suas(self):
        c = self.as_user(self.tesoureiro)
        c.post("/api/contributions/", self.data())
        c.post("/api/contributions/", self.data(member=self.other_member.id))
        rows = self.rows(self.as_user(self.membro).get("/api/contributions/"))
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["member"], self.member.id)

    def test_valor_zero_e_recusado(self):
        r = self.as_user(self.tesoureiro).post("/api/contributions/", self.data(amount="0"))
        self.assertEqual(r.status_code, 400)

    def test_recibo_nunca_se_repete(self):
        c = self.as_user(self.tesoureiro)
        c.post("/api/contributions/", self.data())
        last = c.post("/api/contributions/", self.data()).json()
        self.assertEqual(c.delete(f"/api/contributions/{last['id']}/").status_code, 204)
        new = c.post("/api/contributions/", self.data()).json()
        self.assertNotEqual(new["receipt_number"], last["receipt_number"])
        self.assertEqual(Contribution.objects.filter(receipt_number=new["receipt_number"]).count(), 1)

    def test_totais_so_para_a_tesouraria(self):
        self.assertEqual(self.as_user(self.membro).get("/api/contributions/dashboard/").status_code, 403)
        self.assertEqual(self.as_user(self.tesoureiro).get("/api/contributions/dashboard/").status_code, 200)