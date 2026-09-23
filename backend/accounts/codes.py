"""Códigos de 6 dígitos para convite e recuperação de senha.

Só o hash do código é guardado. Cada código tem prazo, um número
máximo de tentativas e só pode ser usado uma vez.
"""
import secrets
from datetime import timedelta

from django.utils import timezone
from django.utils.crypto import constant_time_compare, salted_hmac

from .models import AccessCode

Purpose = AccessCode.Purpose

TTL = {
    Purpose.INVITE: timedelta(days=7),
    Purpose.RESET: timedelta(minutes=30),
}

MAX_ATTEMPTS = 5


class InvalidCode(Exception):
    pass


def _hash(code: str) -> str:
    return salted_hmac("accounts.access_code", code.strip()).hexdigest()


def issue_code(user, purpose, created_by=None):
    """Cria um código novo e invalida os anteriores do mesmo tipo.
    Devolve (código em texto, objeto AccessCode)."""
    now = timezone.now()

    AccessCode.objects.filter(
        user=user, purpose=purpose, used_at__isnull=True
    ).update(used_at=now)

    code = f"{secrets.randbelow(1_000_000):06d}"

    obj = AccessCode.objects.create(
        user=user,
        purpose=purpose,
        code_hash=_hash(code),
        expires_at=now + TTL[purpose],
        created_by=created_by,
    )
    return code, obj


def consume_code(user, purpose, code: str) -> AccessCode:
    """Valida e gasta o código. Lança InvalidCode se não servir."""
    obj = (
        AccessCode.objects
        .filter(user=user, purpose=purpose, used_at__isnull=True)
        .order_by("-created_at")
        .first()
    )

    if obj is None or obj.expires_at < timezone.now() or obj.attempts >= MAX_ATTEMPTS:
        raise InvalidCode()

    if not constant_time_compare(obj.code_hash, _hash(code)):
        obj.attempts += 1
        obj.save(update_fields=["attempts"])
        raise InvalidCode()

    obj.used_at = timezone.now()
    obj.save(update_fields=["used_at"])
    return obj