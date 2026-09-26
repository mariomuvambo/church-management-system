from django.contrib import admin
from django.db.models import Sum

from .models import Expense, ExpenseCategory, FinancialGoal, GoalContribution


@admin.register(ExpenseCategory)
class ExpenseCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "active", "created_at")
    list_filter = ("active",)
    search_fields = ("name",)


@admin.register(Expense)
class ExpenseAdmin(admin.ModelAdmin):
    list_display = ("expense_date", "description", "category", "amount", "supplier", "invoice_number", "created_by")
    list_filter = ("category", "expense_date")
    search_fields = ("description", "supplier", "invoice_number")
    date_hierarchy = "expense_date"
    autocomplete_fields = ("category",)
    readonly_fields = ("created_by", "created_at")

    def save_model(self, request, obj, form, change):
        # Quem regista pelo admin fica gravado automaticamente
        if not obj.created_by_id:
            obj.created_by = request.user
        super().save_model(request, obj, form, change)


class GoalContributionInline(admin.TabularInline):
    """Os contributos aparecem dentro da própria meta."""
    model = GoalContribution
    extra = 1
    fields = ("contributor_name", "amount", "contribution_date")
    readonly_fields = ("contribution_date",)


@admin.register(FinancialGoal)
class FinancialGoalAdmin(admin.ModelAdmin):
    list_display = ("title", "target_amount", "current_amount", "progress", "deadline", "active")
    list_filter = ("active",)
    search_fields = ("title",)
    inlines = [GoalContributionInline]
    # O valor atual é sempre a soma dos contributos: não se escreve à mão
    readonly_fields = ("current_amount", "created_by", "created_at")

    @admin.display(description="Progresso")
    def progress(self, obj):
        if not obj.target_amount:
            return "0%"
        return f"{min(obj.current_amount / obj.target_amount * 100, 100):.0f}%"

    def save_model(self, request, obj, form, change):
        if not obj.created_by_id:
            obj.created_by = request.user
        super().save_model(request, obj, form, change)

    def save_related(self, request, form, formsets, change):
        # Depois de gravar os contributos, recalcula o valor atual da meta
        super().save_related(request, form, formsets, change)
        goal = form.instance
        goal.current_amount = goal.contributions.aggregate(t=Sum("amount"))["t"] or 0
        goal.save(update_fields=["current_amount"])


@admin.register(GoalContribution)
class GoalContributionAdmin(admin.ModelAdmin):
    list_display = ("goal", "contributor_name", "amount", "contribution_date")
    list_filter = ("goal",)
    search_fields = ("contributor_name", "goal__title")
    readonly_fields = ("contribution_date",)

    def _recalculate(self, goal):
        goal.current_amount = goal.contributions.aggregate(t=Sum("amount"))["t"] or 0
        goal.save(update_fields=["current_amount"])

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        self._recalculate(obj.goal)

    def delete_model(self, request, obj):
        goal = obj.goal
        super().delete_model(request, obj)
        self._recalculate(goal)