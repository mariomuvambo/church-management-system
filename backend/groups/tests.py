from rest_framework.test import APITestCase
from rest_framework import status

from accounts.models import User
from groups.models import Group


class GroupTests(APITestCase):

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

    def test_create_group(self):

        data = {
            "name": "Juventude",
            "description": "Grupo de jovens"
        }

        response = self.client.post(
            "/api/groups/",
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

    def test_list_groups(self):

        Group.objects.create(
            name="Juventude"
        )

        response = self.client.get(
            "/api/groups/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_dashboard(self):

        response = self.client.get(
            "/api/groups/dashboard/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )