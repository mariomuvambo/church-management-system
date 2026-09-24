"""Criar notificações e enviá-las por push.

Use sempre notify() — é o único ponto de entrada. Ele grava a
notificação (sino da app) e, depois do commit, envia o push para
os telemóveis registados, sem atrasar o pedido.
"""
import json
import logging
import threading
import urllib.request

from django.contrib.auth import get_user_model
from django.db import close_old_connections, transaction

from .models import Notification, PushToken

logger = logging.getLogger(__name__)

EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send"
CHUNK = 100  # limite de mensagens por pedido do serviço do Expo


def notify(users, title, body="", kind=Notification.Kind.SYSTEM, data=None, created_by=None, push=True):
    """Cria uma notificação para cada utilizador ativo. Devolve quantas criou."""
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

    if push:
        ids = [u.pk for u in recipients]
        transaction.on_commit(lambda: _send_push_in_background(ids, title, body, data))

    return len(recipients)


def _send_push_in_background(user_ids, title, body, data):
    threading.Thread(
        target=_send_push,
        args=(user_ids, title, body, data),
        daemon=True,
    ).start()


def _send_push(user_ids, title, body, data):
    try:
        tokens = list(
            PushToken.objects.filter(user_id__in=user_ids).values_list("token", flat=True)
        )
        for i in range(0, len(tokens), CHUNK):
            _send_chunk(tokens[i:i + CHUNK], title, body, data)
    except Exception:
        logger.exception("Falha ao enviar push")
    finally:
        close_old_connections()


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