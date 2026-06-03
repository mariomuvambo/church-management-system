from decimal import Decimal

from rest_framework.test import APITestCase
from rest_framework import status
from members.models import Member
from datetime import date

from accounts.models import User
from contributions.models import (
    Contribution,
    ContributionCategory
)

class ContributionTests(APITestCase):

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

        self.category = ContributionCategory.objects.create(
            name="Dízimo"
        )

    def test_create_contribution(self):

        data = {
            "member": self.member.id,
            "category": self.category.id,
            "amount": "1000.00",
            "contribution_date": str(date.today()),
            "payment_method": "CASH"
        }

        response = self.client.post(
            "/api/contributions/",
            data,
            format="json"
        )

        print("STATUS:", response.status_code)
        print("DATA:", response.data)


        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            Contribution.objects.count(),
            1
        )

    

    def test_list_contributions(self):

        Contribution.objects.create(
            member=self.member,
            category=self.category,
            amount=Decimal("1000.00"),
            contribution_date=date.today(),
            created_by=self.user
        )

        response = self.client.get(
            "/api/contributions/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )  

    def test_dashboard(self):

        Contribution.objects.create(
            member=self.member,
            category=self.category,
            amount=Decimal("1000.00"),
            contribution_date=date.today(),
            created_by=self.user
        )

        response = self.client.get(
            "/api/contributions/dashboard/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["total_contributions"],
            1000.0
        )  
   