from rest_framework.test import APITestCase
from rest_framework import status

from accounts.models import User


class AuthenticationTests(APITestCase):

    def test_register_user(self):

        data = {
            "username": "mario",
            "first_name": "Mario",
            "last_name": "Muvambo",
            "email": "mario@test.com",
            "password": "admin123"
        }

        response = self.client.post(
            "/api/auth/register/",
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            User.objects.count(),
            1
        )

    def test_login_user(self):

        User.objects.create_user(
            username="admin",
            email="admin@test.com",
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

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn(
            "access",
            response.data
        )

    def test_get_profile(self):

        User.objects.create_user(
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

        response = self.client.get(
            "/api/auth/me/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["email"],
            "admin@test.com"
        )