from rest_framework.test import APITestCase
from rest_framework import status

from accounts.models import User


class MemberApiTest(APITestCase):

    def setUp(self):

        self.user = User.objects.create_user(
            email="admin@test.com",
            username="admin",
            password="admin123"
        )

        response = self.client.post(
            "/api/auth/login/",
            {
                "email": "admin@test.com",
                "password": "admin123"
            },
            format="json"
        )

        token = response.data["access"]

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {token}"
        )

    def test_get_members(self):

        response = self.client.get(
            "/api/members/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_create_member(self):

        data = {
            "first_name": "Mario",
            "last_name": "Muvambo",
            "gender": "M",
            "phone": "840000000"
        }

        response = self.client.post(
            "/api/members/",
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )