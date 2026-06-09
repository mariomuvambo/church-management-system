from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model

User = get_user_model()


class ReportsTests(APITestCase):

    def setUp(self):

        self.user = User.objects.create_user(
            username="admin",
            password="admin123"
        )

        self.client.force_authenticate(
            self.user
        )

    def test_parish_summary_report(self):

        response = self.client.get(
            "/api/reports/parish-summary/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_finance_report(self):

        response = self.client.get(
            "/api/reports/finance/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_dashboard_report(self):

        response = self.client.get(
            "/api/reports/dashboard/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn(
            "overview",
            response.data
        )

    def test_charts_report(self):

        response = self.client.get(
            "/api/reports/charts/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn(
            "contributions_over_time",
            response.data
        )

    def test_analytics_report(self):

        response = self.client.get(
            "/api/reports/analytics/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn(
            "financial_health",
            response.data
        )
