from django.urls import path
from .views import (
    ParishSummaryReportView,
    FinanceReportView,
)

urlpatterns = [
    path(
        "parish-summary/",
        ParishSummaryReportView.as_view(),
        name="report-summary"
    ),

    path(
        "finance/",
        FinanceReportView.as_view(),
        name="report-finance"
    ),
]