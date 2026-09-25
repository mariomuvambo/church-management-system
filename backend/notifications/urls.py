from django.urls import path

from .views import (
    AnnouncementView,
    EmailUnsubscribeView,
    MarkAllReadView,
    MarkReadView,
    NotificationListView,
    PushTokenView,
    UnreadCountView,
)

urlpatterns = [
    path("", NotificationListView.as_view(), name="notifications"),
    path("unread-count/", UnreadCountView.as_view(), name="notifications-unread-count"),
    path("<int:pk>/read/", MarkReadView.as_view(), name="notification-read"),
    path("read-all/", MarkAllReadView.as_view(), name="notifications-read-all"),
    path("announce/", AnnouncementView.as_view(), name="notifications-announce"),
    path("push-token/", PushTokenView.as_view(), name="notifications-push-token"),
    path("unsubscribe/<str:token>/", EmailUnsubscribeView.as_view(), name="notifications-unsubscribe"),
]