from accounts.testing import ParishTestCase
from members.models import Member


class MemberTests(ParishTestCase):

    def test_membro_so_ve_a_propria_ficha(self):
        rows = self.rows(self.as_user(self.membro).get("/api/members/"))
        self.assertEqual([m["id"] for m in rows], [self.member.id])

    def test_membro_nao_abre_a_ficha_de_outro(self):
        r = self.as_user(self.membro).get(f"/api/members/{self.other_member.id}/")
        self.assertEqual(r.status_code, 404)

    def test_equipa_ve_todos(self):
        rows = self.rows(self.as_user(self.catequista).get("/api/members/"))
        self.assertEqual(len(rows), 2)

    def test_quem_pode_registar(self):
        data = {"first_name": "Rita", "last_name": "Sitoe", "gender": "F"}
        self.assertEqual(self.as_user(self.secretario).post("/api/members/", data).status_code, 201)
        self.assertEqual(self.as_user(self.tesoureiro).post("/api/members/", data).status_code, 403)
        self.assertEqual(self.as_user(self.membro).post("/api/members/", data).status_code, 403)

    def test_codigo_de_membro_e_gerado_e_unico(self):
        a = Member.objects.create(first_name="X", last_name="Y", gender="M")
        b = Member.objects.create(first_name="Z", last_name="W", gender="F")
        self.assertTrue(a.member_code.startswith("MEM"))
        self.assertNotEqual(a.member_code, b.member_code)

    def test_eliminar_desativa_em_vez_de_apagar(self):
        self.assertEqual(self.as_user(self.secretario).delete(f"/api/members/{self.other_member.id}/").status_code, 403)
        self.assertEqual(self.as_user(self.padre).delete(f"/api/members/{self.other_member.id}/").status_code, 204)
        self.other_member.refresh_from_db()
        self.assertFalse(self.other_member.active)