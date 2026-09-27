from accounts.testing import ParishTestCase
from groups.models import Group, GroupMember


class GroupTests(ParishTestCase):

    def setUp(self):
        super().setUp()
        self.group = Group.objects.create(name="Coro")

    def test_nome_repetido_e_recusado(self):
        r = self.as_user(self.secretario).post("/api/groups/", {"name": "coro", "active": True})
        self.assertEqual(r.status_code, 400)

    def test_membro_junta_se(self):
        r = self.as_user(self.membro).post(f"/api/groups/{self.group.id}/join/")
        self.assertEqual(r.status_code, 201)
        self.assertTrue(GroupMember.objects.filter(group=self.group, member=self.member).exists())

    def test_lider_adiciona_membros_mas_nao_escolhe_lideres(self):
        GroupMember.objects.create(group=self.group, member=self.member, leadership=True)
        c = self.as_user(self.membro)
        r = c.post("/api/groups/members/", {"group": self.group.id, "member": self.other_member.id})
        self.assertEqual(r.status_code, 201)
        row = GroupMember.objects.get(group=self.group, member=self.other_member)
        self.assertEqual(c.patch(f"/api/groups/members/{row.id}/", {"leadership": True}).status_code, 403)

    def test_quem_nao_e_lider_nao_adiciona(self):
        r = self.as_user(self.membro).post("/api/groups/members/", {"group": self.group.id, "member": self.other_member.id})
        self.assertEqual(r.status_code, 403)