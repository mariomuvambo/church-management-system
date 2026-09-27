"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
)

urlpatterns = [
    path("admin/", admin.site.urls),

    path("api/auth/", include("accounts.urls")),

    path(
        "api/auth/login/",
        TokenObtainPairView.as_view(),
        name="token_obtain_pair",
    ),

    path(
        "api/auth/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh",
    ),
    path(
        "api/members/",
        include("members.urls")
    ),
    path(
        "api/sacraments/",
        include("sacraments.urls")
    ),
    path(
        "api/contributions/",
        include("contributions.urls")
    ),
    path(
        "api/events/",
        include("events.urls")
    ),
    path(
        "api/groups/",
        include("groups.urls")
    ),
    path(
        "api/dashboard/",
        include("dashboard.urls")
    ),
    path(
        "api/schema/",
        SpectacularAPIView.as_view(),
        name="schema"
    ),
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(
            url_name="schema"
        ),
        name="swagger-ui"
    ),
    path(
        "api/finance/",
        include("finance.urls")
    ),
    path(
        "api/certificates/",
        include("certificates.urls")
    ),
    path(
        "api/reports/",
        include("reports.urls")
    ),
    path("api/notifications/", include("notifications.urls")),
]