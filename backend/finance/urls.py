from django.urls import path, include

from rest_framework.routers import DefaultRouter

from .views import (
    ExpenseCategoryViewSet,
    ExpenseViewSet,
    GoalContributionViewSet,
    FinancialGoalViewSet,
    FinancialReportDetailsView,
    FinancialReportView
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
    "goal-contributions",
    GoalContributionViewSet,
    basename="goal-contribution"
)


urlpatterns = [

    path(
        "",
        include(
            router.urls
        )
    ),

    path(
        "reports/",
        FinancialReportView.as_view(),
        name="financial-report"
    ),

    path(
        "reports/details/",
        FinancialReportDetailsView.as_view(),
        name="financial-report-details"
    )

]
