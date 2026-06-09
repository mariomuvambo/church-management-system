from django.urls import path
from .views import ParishSummaryReportView, FinanceReportView, ParishDashboardView, ReportsChartsView, ParishAnalyticsView
urlpatterns = [
    path("parish-summary/", ParishSummaryReportView.as_view()),
    path("finance/", FinanceReportView.as_view()),
    path("dashboard/", ParishDashboardView.as_view()),
    path("charts/", ReportsChartsView.as_view(), name="reports-charts"),
    path("analytics/", ParishAnalyticsView.as_view(), name="parish-analytics"),
    
]