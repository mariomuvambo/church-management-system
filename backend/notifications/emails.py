"""Envio das notificações por email, com link para cancelar."""
import logging

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core import signing
from django.core.mail import EmailMultiAlternatives, get_connection
from django.template.loader import render_to_string

logger = logging.getLogger(__name__)

UNSUBSCRIBE_SALT = "notifications.email-unsubscribe"

KIND_LABELS = {
    "ANNOUNCEMENT": "Aviso da paróquia",
    "EVENT": "Evento",
    "SACRAMENT": "Sacramento",
    "ACCOUNT": "A sua conta",
    "SYSTEM": "Notificação",
}


def unsubscribe_token(user) -> str:
    return signing.dumps(user.pk, salt=UNSUBSCRIBE_SALT)


def unsubscribe_url(user) -> str:
    base = getattr(settings, "SITE_URL", "").rstrip("/")
    if not base:
        return ""
    return f"{base}/api/notifications/unsubscribe/{unsubscribe_token(user)}/"


def send_notification_emails(user_ids, title, body, kind):
    """Um email por pessoa (nunca em cópia para todos), numa só ligação SMTP."""
    User = get_user_model()

    users = [
        u
        for u in User.objects.filter(pk__in=user_ids, is_active=True, email_notifications=True)
        .exclude(email="")
        # Quem ainda não ativou o convite não recebe avisos por email
        if u.has_usable_password()
    ]
    if not users:
        return

    parish = getattr(settings, "PARISH_NAME", "Paróquia Digital")
    label = KIND_LABELS.get(kind, "Notificação")

    with get_connection() as connection:
        for user in users:
            unsub = unsubscribe_url(user)
            context = {
                "parish": parish,
                "label": label,
                "title": title,
                "body": body,
                "first_name": user.first_name,
                "unsubscribe_url": unsub,
            }

            headers = {}
            if unsub:
                # Botão "Cancelar subscrição" do Gmail/Outlook (RFC 8058)
                headers["List-Unsubscribe"] = f"<{unsub}>"
                headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click"

            message = EmailMultiAlternatives(
                subject=f"{title} · {parish}",
                body=render_to_string("notifications/email_notification.txt", context),
                to=[user.email],
                headers=headers,
                connection=connection,
            )
            message.attach_alternative(
                render_to_string("notifications/email_notification.html", context),
                "text/html",
            )

            try:
                message.send()
            except Exception:
                logger.exception("Falha ao enviar email para %s", user.email)