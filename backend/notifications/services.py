"""Criar notificações e entregá-las por todos os canais.

Use sempre notify(): grava a notificação (sino da app) e, depois do
commit, envia em segundo plano o push e, para os tipos importantes,
o email. Nada disto atrasa o pedido que chamou notify().
"""
import json
import logging
import threading
import urllib.request

from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import close_old_connections, transaction

from .emails import send_notification_emails
from .models import Notification, PushToken

logger = logging.getLogger(__name__)

EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send"
CHUNK = 100  # limite de mensagens por pedido do serviço do Expo

# Tipos que também seguem por email (os outros ficam no sino e no push)
EMAIL_KINDS = set(getattr(settings, "NOTIFICATION_EMAIL_KINDS", ["ANNOUNCEMENT", "SACRAMENT"]))


def notify(
    users,
    title,
    body="",
    kind=Notification.Kind.SYSTEM,
    data=None,
    created_by=None,
    push=True,
    email=None,
):
    """Cria uma notificação para cada utilizador ativo. Devolve quantas criou.

    email=None decide pelo tipo (EMAIL_KINDS); True/False força.
    """
    User = get_user_model()

    if isinstance(users, User):
        users = [users]

    recipients = [u for u in users if u.is_active]
    if not recipients:
        return 0

    data = data or {}
    Notification.objects.bulk_create([
        Notification(
            recipient=u,
            kind=kind,
            title=title[:120],
            body=body,
            data=data,
            created_by=created_by,
        )
        for u in recipients
    ])

    send_email = (kind in EMAIL_KINDS) if email is None else email
    ids = [u.pk for u in recipients]

    def deliver():
        if push:
            _in_background(_send_push, ids, title, body, data)
        if send_email:
            _in_background(send_notification_emails, ids, title, body, kind)

    transaction.on_commit(deliver)
    return len(recipients)


def _in_background(target, *args):
    def run():
        try:
            target(*args)
        except Exception:
            logger.exception("Falha a entregar notificação (%s)", target.__name__)
        finally:
            close_old_connections()

    threading.Thread(target=run, daemon=True).start()


# ---------- Push ----------

def _send_push(user_ids, title, body, data):
    tokens = list(
        PushToken.objects.filter(user_id__in=user_ids).values_list("token", flat=True)
    )
    for i in range(0, len(tokens), CHUNK):
        _send_chunk(tokens[i:i + CHUNK], title, body, data)


def _send_chunk(tokens, title, body, data):
    messages = [
        {
            "to": t,
            "title": title,
            "body": body,
            "data": data,
            "sound": "default",
            "channelId": "default",
            "priority": "high",
        }
        for t in tokens
    ]
    request = urllib.request.Request(
        EXPO_PUSH_URL,
        data=json.dumps(messages).encode("utf-8"),
        headers={"Content-Type": "application/json", "Accept": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=10) as response:
        result = json.loads(response.read().decode("utf-8"))

    # Remove tokens de telemóveis onde a app foi desinstalada
    dead = [
        token
        for token, ticket in zip(tokens, result.get("data", []))
        if ticket.get("details", {}).get("error") == "DeviceNotRegistered"
    ]
    if dead:
        PushToken.objects.filter(token__in=dead).delete()