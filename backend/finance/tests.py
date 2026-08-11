from datetime import date
from decimal import Decimal

from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from contributions.models import (
    Contribution,
    ContributionCategory
)
from finance.models import Expense, ExpenseCategory
from members.models import Member


class FinancialReportDetailsTests(
    APITestCase
):

    def setUp(self):

        self.user = User.objects.create_user(
            username="treasurer",
            email="treasurer@example.com",
            password="safe-password"
        )

        self.client.force_authenticate(
            user=self.user
        )

        self.member = Member.objects.create(
            first_name="Maria",
            last_name="Silva",
            gender="F"
        )

        self.income_category = (
            ContributionCategory.objects.create(
                name="Dizimo"
            )
        )

        self.expense_category = (
            ExpenseCategory.objects.create(
                name="Agua"
            )
        )

    def test_details_respects_period_and_groups_categories(self):

        Contribution.objects.create(
            member=self.member,
            category=self.income_category,
            amount=Decimal("50000.00"),
            contribution_date=date(2026, 7, 15),
            created_by=self.user
        )

        Contribution.objects.create(
            member=self.member,
            category=self.income_category,
            amount=Decimal("1500.00"),
            contribution_date=date(2026, 6, 15),
            created_by=self.user
        )

        Expense.objects.create(
            category=self.expense_category,
            description="Conta de agua",
            amount=Decimal("2500.00"),
            expense_date=date(2026, 6, 20),
            created_by=self.user
        )

        response = self.client.get(
            "/api/finance/reports/details/",
            {
                "start_date": "2026-07-01",
                "end_date": "2026-07-31"
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            len(response.data["income"]),
            1
        )

        self.assertEqual(
            response.data["income"][0]["amount"],
            "50000.00"
        )

        self.assertEqual(
            response.data["expenses"],
            []
        )

        self.assertEqual(
            response.data["income_by_category"],
            [
                {
                    "category": "Dizimo",
                    "total": 50000.0,
                    "transactions": 1
                }
            ]
        )

        self.assertEqual(
            response.data["expenses_by_category"],
            []
        )
