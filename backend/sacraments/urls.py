from django.urls import path

from .views import (
    SacramentDashboardView,
    SacramentListCreateView,
    SacramentDetailView,
)

urlpatterns = [

    path(
        "",
        SacramentListCreateView.as_view(),
        name="sacrament-list"
    ),

    path(
        "<int:pk>/",
        SacramentDetailView.as_view(),
        name="sacrament-detail"
    ),
    path(
    "dashboard/",
        SacramentDashboardView.as_view(),
        name="sacrament-dashboard"
    ),
]