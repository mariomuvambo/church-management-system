from datetime import timedelta

from django.utils import timezone

from accounts.testing import ParishTestCase
from events.models import Event


class EventTests(ParishTestCase):

    def make_event(self, **extra):
        start = timezone.now() + timedelta(days=3)
        data = {"title": "Missa", "location": "Igreja", "start_date": start, "end_date": start + timedelta(hours=2)}
        data.update(extra)
        return Event.objects.create(**data)

    def test_quem_pode_criar(self):
        start = timezone.now() + timedelta(days=1)
        data = {"title": "Vigília", "location": "Capela", "start_date": start.isoformat(),
                "end_date": (start + timedelta(hours=2)).isoformat(), "status": "PLANNED"}
        self.assertEqual(self.as_user(self.membro).post("/api/events/", data).status_code, 403)
        self.assertEqual(self.as_user(self.secretario).post("/api/events/", data).status_code, 201)

    def test_fim_antes_do_inicio_e_recusado(self):
        start = timezone.now() + timedelta(days=1)
        data = {"title": "X", "location": "Y", "start_date": start.isoformat(),
                "end_date": (start - timedelta(hours=1)).isoformat(), "status": "PLANNED"}
        r = self.as_user(self.secretario).post("/api/events/", data)
        self.assertEqual(r.status_code, 400)

    def test_membro_inscreve_se_e_cancela(self):
        ev = self.make_event()
        c = self.as_user(self.membro)
        self.assertEqual(c.post(f"/api/events/{ev.id}/join/").status_code, 201)
        self.assertIsNotNone(c.get(f"/api/events/{ev.id}/").json()["my_participation"])
        self.assertEqual(c.delete(f"/api/events/{ev.id}/join/").status_code, 204)
        self.assertIsNone(c.get(f"/api/events/{ev.id}/").json()["my_participation"])

    def test_filtro_de_participantes_por_evento(self):
        a, b = self.make_event(), self.make_event(title="Outro")
        c = self.as_user(self.secretario)
        c.post("/api/events/participants/", {"event": a.id, "member": self.member.id})
        c.post("/api/events/participants/", {"event": b.id, "member": self.other_member.id})
        rows = self.rows(c.get(f"/api/events/participants/?event={a.id}"))
        self.assertEqual([p["member"] for p in rows], [self.member.id])

    def test_membro_nao_marca_presencas(self):
        ev = self.make_event()
        r = self.as_user(self.membro).post("/api/events/participants/", {"event": ev.id, "member": self.other_member.id})
        self.assertEqual(r.status_code, 403)