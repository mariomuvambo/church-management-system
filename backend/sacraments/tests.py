from django.test import TestCase
from datetime import date

from accounts.models import User
from members.models import Member
from sacraments.models import Sacrament
from certificates.models import Certificate


class SacramentCertificateTest(TestCase):

    def setUp(self):

        self.user = User.objects.create_user(
            username="admin",
            email="admin@test.com",
            password="admin123"
        )

        self.member = Member.objects.create(
            first_name="Mario",
            last_name="Muvambo",
            gender="M",
            phone="840000000"
        )

    def test_sacrament_creates_certificate(self):

        sacrament = Sacrament.objects.create(
            member=self.member,
            sacrament_type="BAPTISM",
            date=date.today(),
            celebrant="Pe. João"
        )

        self.assertEqual(Sacrament.objects.count(), 1)

        certificate = Certificate.objects.filter(
            member=self.member,
            certificate_type="BAPTISM"
        ).first()

        self.assertIsNotNone(certificate)

        self.assertEqual(certificate.member, self.member)
        self.assertEqual(certificate.certificate_type, "BAPTISM")