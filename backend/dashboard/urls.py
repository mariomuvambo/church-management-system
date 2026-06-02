from django.urls import path

from .views import (
    SystemDashboardView
)

urlpatterns = [

    path(
        "",
        SystemDashboardView.as_view()
    ),
]