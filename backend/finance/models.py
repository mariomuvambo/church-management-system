from django.db import models

from django.conf import settings

class ExpenseCategory(models.Model):

    name = models.CharField(
        max_length=100,
        unique=True
    )

    description = models.TextField(
        blank=True,
        null=True
    )

    active = models.BooleanField(
        default=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.name

from django.conf import settings


class Expense(models.Model):

    category = models.ForeignKey(
        ExpenseCategory,
        on_delete=models.PROTECT
    )

    description = models.CharField(
        max_length=255
    )

    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    expense_date = models.DateField()

    supplier = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    invoice_number = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.description


class FinancialGoal(models.Model):

    title = models.CharField(max_length=200)

    target_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    current_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    deadline = models.DateField(
        null=True,
        blank=True
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True
    )

    active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.title

class GoalContribution(models.Model):

    goal = models.ForeignKey(
        FinancialGoal,
        on_delete=models.CASCADE,
        related_name="contributions"
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    contributor_name = models.CharField(
        max_length=100,
        blank=True
    )

    contribution_date = models.DateField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.goal.title} - {self.amount}"