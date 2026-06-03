from datetime import date

from rest_framework.test import APITestCase
from rest_framework import status

from accounts.models import User
from events.models import Event

from datetime import timedelta
from django.utils import timezone


class EventTests(APITestCase):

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


    def test_create_event(self):

        start = timezone.now()
        end = start + timedelta(hours=2)

        data = {
            "title": "Retiro Paroquial",
            "description": "Retiro dos jovens",
            "start_date": start.isoformat(),
            "end_date": end.isoformat(),
            "location": "Paróquia"
        }

        response = self.client.post(
            "/api/events/",
            data,
            format="json"
        )

        print("STATUS:", response.status_code)
        print("DATA:", response.data)

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

    def test_list_events(self):

        start = timezone.now()
        end = start + timedelta(hours=2)

        Event.objects.create(
            title="Retiro",
            start_date=start,
            end_date=end,
            location="Paróquia"
        )

        response = self.client.get(
            "/api/events/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_dashboard(self):

        start = timezone.now()
        end = start + timedelta(hours=2)

        Event.objects.create(
            title="Retiro",
            start_date=start,
            end_date=end,
            location="Paróquia"
        )

        response = self.client.get(
            "/api/events/dashboard/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
    )