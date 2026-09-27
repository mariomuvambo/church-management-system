"""Base comum dos testes: uma conta para cada papel e dois membros."""
from django.core.cache import cache
from rest_framework.test import APITestCase

from accounts.models import User
from members.models import Member

PASSWORD = "SenhaForte!2026"


class ParishTestCase(APITestCase):

    def setUp(self):
        # Limpa os limites de pedidos (throttling) entre testes
        cache.clear()

        self.admin = self.make_user("admin@test.org", "ADMIN")
        self.padre = self.make_user("padre@test.org", "PADRE")
        self.secretario = self.make_user("secretaria@test.org", "SECRETARIO")
        self.tesoureiro = self.make_user("tesoureiro@test.org", "TESOUREIRO")
        self.catequista = self.make_user("catequista@test.org", "CATEQUISTA")
        self.membro = self.make_user("membro@test.org", "MEMBRO")

        # Um membro com conta na app, e outro sem conta
        self.member = Member.objects.create(
            first_name="Ana", last_name="Machava", gender="F", email="membro@test.org", user=self.membro
        )
        self.other_member = Member.objects.create(first_name="João", last_name="Cossa", gender="M")

    @staticmethod
    def make_user(email, role, password=PASSWORD):
        return User.objects.create_user(username=email.split("@")[0], email=email, password=password, role=role)

    def as_user(self, user):
        """Passa a fazer os pedidos com esta conta (None = sem sessão)."""
        self.client.force_authenticate(user=user)
        return self.client

    @staticmethod
    def rows(response):
        """Lista da resposta, com ou sem paginação."""
        data = response.json()
        return data["results"] if isinstance(data, dict) and "results" in data else data