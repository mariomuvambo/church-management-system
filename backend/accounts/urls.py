from django.urls import path
from .google_auth import GoogleAuthView

from .signup import (
    AccessRequestCountView,
    AccessRequestListView,
    ApproveRequestView,
    LoginView,
    RejectRequestView,
    SignupView,
)

from .views import (
    RegisterView,
    MeView,
    ChangePasswordView,
    UpdateProfileView,
    UserListView,
    UserDetailView,
    DisableUserView,
    ForgotPasswordView,
    ResetPasswordView,
    LogoutView,
    ActivateAccountView,
)


urlpatterns = [
    path("login/", LoginView.as_view(), name="login"),
    path(
        "register/",
        RegisterView.as_view(),
        name="register"
    ),

    path(
        "me/",
        MeView.as_view(),
        name="me"
    ),
    path(
        "change-password/",
        ChangePasswordView.as_view(),
        name="change-password"
    ),
    path(
        "update-profile/",
        UpdateProfileView.as_view(),
        name="update-profile"
    ),
    path(
        "users/",
        UserListView.as_view(),
        name="users-list"
    ),

    path(
        "users/<int:pk>/",
        UserDetailView.as_view(),
        name="user-detail"
    ),

    path(
        "users/<int:pk>/disable/",
        DisableUserView.as_view(),
        name="disable-user"
    ),
    path("forgot-password/", ForgotPasswordView.as_view()),
    path("reset-password/", ResetPasswordView.as_view()),
    path(
        "logout/",
        LogoutView.as_view(),
        name="logout"
    ),

    path("activate/", ActivateAccountView.as_view(), name="activate"),
    path("signup/", SignupView.as_view(), name="signup"),
    path("requests/", AccessRequestListView.as_view(), name="access-requests"),
    path("requests/count/", AccessRequestCountView.as_view(), name="access-requests-count"),
    path("requests/<int:pk>/approve/", ApproveRequestView.as_view(), name="access-request-approve"),
    path("requests/<int:pk>/reject/", RejectRequestView.as_view(), name="access-request-reject"),
    path("google/", GoogleAuthView.as_view(), name="google-auth"),
    
    
]