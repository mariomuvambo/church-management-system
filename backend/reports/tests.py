from datetime import date
from decimal import Decimal

from accounts.testing import ParishTestCase
from finance.models import Expense, ExpenseCategory

ENDPOINTS = [
    "/api/reports/parish-summary/",
    "/api/reports/finance/",
    "/api/reports/dashboard/",
    "/api/reports/charts/",
    "/api/reports/analytics/",
]


class ReportsTests(ParishTestCase):

    def test_relatorios_so_para_a_tesouraria(self):
        for url in ENDPOINTS:
            with self.subTest(url=url):
                self.assertEqual(self.as_user(self.membro).get(url).status_code, 403)
                self.assertEqual(self.as_user(self.secretario).get(url).status_code, 403)
                self.assertEqual(self.as_user(self.tesoureiro).get(url).status_code, 200)

    def test_relatorio_financeiro_conta_as_despesas(self):
        # Antes as despesas estavam escritas como 0
        cat = ExpenseCategory.objects.create(name="Luz")
        Expense.objects.create(category=cat, description="Conta", amount=Decimal("1200"), expense_date=date.today())
        r = self.as_user(self.tesoureiro).get("/api/reports/finance/")
        self.assertEqual(Decimal(str(r.json()["expense"])), Decimal("1200"))