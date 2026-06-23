from django.contrib import admin

from .models import (
    ExpenseCategory,
    Expense,
    FinancialGoal
)

admin.site.register(
    ExpenseCategory
)

admin.site.register(
    Expense
)

admin.site.register(
    FinancialGoal
)