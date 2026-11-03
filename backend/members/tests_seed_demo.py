from io import StringIO

from django.core.management import CommandError, call_command
from django.test import TestCase

from accounts.models import User
from contributions.models import Contribution
from events.models import Event
from members.models import Member
from sacraments.models import Sacrament


class SeedDemoTests(TestCase):

    def test_cria_a_paroquia_ficticia(self):
        call_command("seed_demo", "--force", stdout=StringIO())
        self.assertGreaterEqual(Member.objects.count(), 40)
        self.assertGreater(Sacrament.objects.count(), 30)
        self.assertGreater(Event.objects.count(), 5)
        self.assertGreater(Contribution.objects.count(), 50)
        self.assertTrue(User.objects.filter(email="admin@exemplo.demo", role="ADMIN").exists())
        # Nenhum email real: todos no domínio fictício
        self.assertFalse(User.objects.exclude(email__endswith="@exemplo.demo").exists())

    def test_recusa_sem_demo_no_nome(self):
        # Nos testes o DEBUG está desligado: sem --force, recusa sempre
        with self.assertRaises(CommandError):
            call_command("seed_demo", stdout=StringIO())