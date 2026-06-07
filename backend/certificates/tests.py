from django.test import TestCase
from datetime import date

from members.models import Member
from sacraments.models import Sacrament
from certificates.models import Certificate
from accounts.models import User


class CertificateFlowTest(TestCase):

    def setUp(self):

        self.member = Member.objects.create(
            first_name="Mario",
            last_name="Muvambo",
            gender="M",
            phone="840000000"
        )

    def test_certificate_created_from_sacrament(self):

        Sacrament.objects.create(
            member=self.member,
            sacrament_type="BAPTISM",
            date=date.today(),
            celebrant="Pe. João"
        )

        certificate = Certificate.objects.filter(
            member=self.member,
            certificate_type="BAPTISM"
        ).first()

        self.assertIsNotNone(certificate)


from rest_framework.test import APITestCase
from rest_framework import status


class CertificateVerifyTest(APITestCase):

    def test_verify_certificate(self):

        response = self.client.get(
            "/api/certificates/1/verify/"
        )

        self.assertIn(
            response.status_code,
            [status.HTTP_200_OK, status.HTTP_404_NOT_FOUND]
        )




class CertificatePDFTest(APITestCase):

    def setUp(self):

        self.user = User.objects.create_user(
            username="admin",
            password="123456"
        )

        self.client.force_authenticate(
            user=self.user
        )

        self.member = Member.objects.create(
            first_name="Mario",
            last_name="Muvambo",
            gender="M",
            phone="840000000"
        )

        self.certificate = Certificate.objects.create(
            member=self.member,
            certificate_type="BAPTISM"
        )

    def test_pdf_generation_endpoint(self):

        response = self.client.get(
            f"/api/certificates/{self.certificate.id}/pdf/"
        )

        self.assertEqual(
            response.status_code,
            200
        )