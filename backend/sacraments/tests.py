from datetime import date

from rest_framework.test import APITestCase
from rest_framework import status

from datetime import date

from accounts.models import User
from members.models import Member
from sacraments.models import Sacrament


class SacramentTests(APITestCase):

    def setUp(self):

        self.user = User.objects.create_user(
            username="admin",
            email="admin@test.com",
            password="admin123"
        )

        login = self.client.post(
            "/api/auth/login/",
            {
                "email": "admin@test.com",
                "password": "admin123"
            },
            format="json"
        )

        token = login.data["access"]

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {token}"
        )

        self.member = Member.objects.create(
            first_name="Mario",
            last_name="Muvambo",
            gender="M",
            phone="840000000"
        )

    def test_dashboard(self):

        Sacrament.objects.create(
            member=self.member,
            sacrament_type="BAPTISM",
            date=date.today(),
            celebrant="Pe. João"
        )

        response = self.client.get(
            "/api/sacraments/dashboard/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["baptisms"],
            1
        )

        self.assertEqual(
            response.data["total"],
            1
        )
    
    def test_create_sacrament(self):

        data = {
            "member": self.member.id,
            "sacrament_type": "BAPTISM",
            "date": str(date.today()),
            "celebrant": "Pe. João"
        }

        response = self.client.post(
            "/api/sacraments/",
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            Sacrament.objects.count(),
            1
        )
    
    def test_list_sacraments(self):

        Sacrament.objects.create(
            member=self.member,
            sacrament_type="BAPTISM",
            date=date.today(),
            celebrant="Pe. João"
        )

        response = self.client.get(
            "/api/sacraments/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            len(response.data),
            1
        )


    def test_create_baptism_with_details(self):

        response = self.client.post(
            "/api/sacraments/",
            {
                "member": self.member.id,
                "sacrament_type": "BAPTISM",
                "date": str(date.today()),
                "celebrant": "Pe. João",

                "father_name": "José Muvambo",
                "mother_name": "Maria Muvambo",

                "godfather_name": "Carlos Silva",
                "godmother_name": "Ana Silva",

                "birth_place": "Maputo",
                "birth_date": "2000-01-01"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            response.data["father_name"],
            "José Muvambo"
        )

        self.assertEqual(
            response.data["mother_name"],
            "Maria Muvambo"
        )