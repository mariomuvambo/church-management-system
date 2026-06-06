# dashboard/tests.py

from rest_framework.test import APITestCase
from rest_framework import status

from accounts.models import User
from members.models import Member


class DashboardTests(APITestCase):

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

    def test_dashboard(self):

        Member.objects.create(
            first_name="Mario",
            last_name="Muvambo",
            gender="M",
            phone="840000000"
        )

        response = self.client.get(
            "/api/dashboard/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["members"],
            1
        )