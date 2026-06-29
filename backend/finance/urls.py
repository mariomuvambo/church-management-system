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
    ExpenseCategoryViewSet
)

router.register(
    "expenses",
    ExpenseViewSet
)

router.register(
    "goals",
    FinancialGoalViewSet
)

router.register(
    "goal-contributions",
    GoalContributionViewSet
)


urlpatterns = router.urls