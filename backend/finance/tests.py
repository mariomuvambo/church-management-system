from datetime import date
from decimal import Decimal

from accounts.testing import ParishTestCase
from contributions.models import Contribution, ContributionCategory
from finance.models import Expense, ExpenseCategory, FinancialGoal


class FinanceTests(ParishTestCase):

    def setUp(self):
        super().setUp()
        self.cat = ExpenseCategory.objects.create(name="Energia")

    def expense(self, **extra):
        base = {"category": self.cat.id, "description": "Conta de luz", "amount": "3500.00",
                "expense_date": date.today().isoformat()}
        base.update(extra)
        return base

    def test_categorias_carregam_para_a_tesouraria(self):
        # Antes dava erro 500 (CategoryService.list não existia)
        r = self.as_user(self.tesoureiro).get("/api/finance/categories/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(len(self.rows(r)), 1)

    def test_financas_fechadas_a_quem_nao_e_da_tesouraria(self):
        for user in (self.membro, self.secretario, self.catequista):
            self.assertEqual(self.as_user(user).get("/api/finance/expenses/").status_code, 403)

    def test_registar_despesa(self):
        r = self.as_user(self.tesoureiro).post("/api/finance/expenses/", self.expense())
        self.assertEqual(r.status_code, 201)
        self.assertEqual(Expense.objects.get().created_by, self.tesoureiro)

    def test_valor_negativo_e_recusado(self):
        r = self.as_user(self.tesoureiro).post("/api/finance/expenses/", self.expense(amount="-10"))
        self.assertEqual(r.status_code, 400)

    def test_quem_pode_apagar(self):
        exp = self.as_user(self.tesoureiro).post("/api/finance/expenses/", self.expense()).json()
        self.assertEqual(self.as_user(self.padre).delete(f"/api/finance/expenses/{exp['id']}/").status_code, 403)
        self.assertEqual(self.as_user(self.tesoureiro).delete(f"/api/finance/expenses/{exp['id']}/").status_code, 204)

    def test_resumo_do_mes_bate_certo(self):
        today = date.today()
        cat = ContributionCategory.objects.create(name="Dízimo")
        Contribution.objects.create(member=self.member, category=cat, amount=Decimal("10000"), contribution_date=today)
        Expense.objects.create(category=self.cat, description="Luz", amount=Decimal("3500"), expense_date=today)

        r = self.as_user(self.tesoureiro).get(f"/api/finance/expenses/dashboard/?month={today.month}&year={today.year}")
        self.assertEqual(r.status_code, 200)
        s = r.json()["summary"]
        self.assertEqual(Decimal(s["income"]), Decimal("10000"))
        self.assertEqual(Decimal(s["expenses"]), Decimal("3500"))
        self.assertEqual(Decimal(s["balance"]), Decimal("6500"))

    def test_contributo_para_meta_recalcula_o_total(self):
        goal = FinancialGoal.objects.create(title="Som", target_amount=Decimal("1000"))
        c = self.as_user(self.tesoureiro)
        c.post("/api/finance/goal-contributions/", {"goal": goal.id, "amount": "300", "contributor_name": "Jovens"})
        c.post("/api/finance/goal-contributions/", {"goal": goal.id, "amount": "200", "contributor_name": ""})
        goal.refresh_from_db()
        self.assertEqual(goal.current_amount, Decimal("500"))

    def test_contributos_para_metas_nao_se_editam(self):
        goal = FinancialGoal.objects.create(title="Som", target_amount=Decimal("1000"))
        row = self.as_user(self.tesoureiro).post("/api/finance/goal-contributions/", {"goal": goal.id, "amount": "300"}).json()
        r = self.client.patch(f"/api/finance/goal-contributions/{row['id']}/", {"amount": "999"})
        self.assertEqual(r.status_code, 405)