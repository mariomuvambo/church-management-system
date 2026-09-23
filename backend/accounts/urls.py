from django.urls import path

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
    
    
]