from rest_framework.routers import DefaultRouter

from .views import (
    ExpenseCategoryViewSet,
    ExpenseViewSet,
    FinancialGoalViewSet,
    GoalContributionViewSet,
    

)

router = DefaultRouter()

router.register(
    "categories",
    ExpenseCategoryViewSet,
    basename="expense-category"
)

router.register(
    "expenses",
    ExpenseViewSet,
    basename="expense"
)

router.register(
    "goals",
    FinancialGoalViewSet,
    basename="financial-goal"
)

router.register(
    "contributions",
    GoalContributionViewSet,
    basename="goal-contribution"
)

urlpatterns = router.urls