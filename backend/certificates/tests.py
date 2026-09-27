from django.test import TestCase

# Create your tests here.
from datetime import date
from urllib.parse import urlparse

from accounts.testing import ParishTestCase
from certificates.models import Certificate
from sacraments.models import Sacrament


class CertificateTests(ParishTestCase):

    def baptize(self, member):
        return Sacrament.objects.create(
            member=member, sacrament_type="BAPTISM", date=date(1990, 4, 12),
            celebrant="Pe. João", book="12", page="45", number="318",
        )

    def test_sem_sacramento_registado_nao_emite(self):
        r = self.as_user(self.secretario).post("/api/certificates/", {"member": self.member.id, "certificate_type": "BAPTISM"})
        self.assertEqual(r.status_code, 400)
        self.assertIn("certificate_type", r.json())

    def test_emite_ligada_ao_sacramento(self):
        sac = self.baptize(self.member)
        r = self.as_user(self.secretario).post("/api/certificates/", {"member": self.member.id, "certificate_type": "BAPTISM"})
        self.assertEqual(r.status_code, 201)
        body = r.json()
        self.assertEqual(body["sacrament"], sac.id)
        self.assertEqual(body["sacrament_date"], "1990-04-12")
        self.assertEqual(len(body["verification_code"]), 10)

    def test_declaracao_de_membro_nao_precisa_de_sacramento(self):
        r = self.as_user(self.secretario).post("/api/certificates/", {"member": self.member.id, "certificate_type": "MEMBER"})
        self.assertEqual(r.status_code, 201)

    def test_membro_nao_emite_e_so_ve_as_suas(self):
        self.baptize(self.member)
        self.baptize(self.other_member)
        c = self.as_user(self.secretario)
        c.post("/api/certificates/", {"member": self.member.id, "certificate_type": "BAPTISM"})
        c.post("/api/certificates/", {"member": self.other_member.id, "certificate_type": "BAPTISM"})

        m = self.as_user(self.membro)
        self.assertEqual(m.post("/api/certificates/", {"member": self.member.id, "certificate_type": "MEMBER"}).status_code, 403)
        rows = self.rows(m.get("/api/certificates/"))
        self.assertEqual([x["member"] for x in rows], [self.member.id])

    def test_verificacao_publica_pelo_codigo(self):
        cert = Certificate.objects.create(member=self.member, certificate_type="MEMBER")
        self.as_user(None)
        ok = self.client.get(f"/api/certificates/verify/{cert.verification_code}/")
        self.assertEqual(ok.status_code, 200)
        self.assertIn("autêntica", ok.content.decode())
        self.assertEqual(self.client.get("/api/certificates/verify/NAOEXISTE1/").status_code, 404)

    def test_pdf_e_link_temporario(self):
        self.baptize(self.member)
        c = self.as_user(self.secretario)
        cert = c.post("/api/certificates/", {"member": self.member.id, "certificate_type": "BAPTISM"}).json()

        pdf = c.get(f"/api/certificates/{cert['id']}/pdf/")
        self.assertEqual(pdf.status_code, 200)
        self.assertEqual(pdf["Content-Type"], "application/pdf")

        url = c.get(f"/api/certificates/{cert['id']}/download-link/").json()["url"]
        self.as_user(None)
        r = self.client.get(urlparse(url).path)
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r["Content-Type"], "application/pdf")