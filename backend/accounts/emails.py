import logging

from django.conf import settings
from django.core.mail import send_mail

logger = logging.getLogger(__name__)

PARISH_NAME = getattr(settings, "PARISH_NAME", "Paróquia Digital")


def _send(subject: str, body: str, to: str) -> bool:
    """Envia o email. Devolve False em vez de rebentar se o servidor de email falhar."""
    try:
        send_mail(
            subject=subject,
            message=body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[to],
        )
        return True
    except Exception:
        logger.exception("Falha ao enviar email para %s", to)
        return False


def send_invite_email(user, code: str, invited_by=None) -> bool:
    who = invited_by.get_full_name() if invited_by else ""
    who = who or "A secretaria paroquial"

    body = (
        f"Olá {user.first_name or ''},\n\n"
        f"{who} convidou-o(a) para a app da {PARISH_NAME}.\n\n"
        "Para ativar a sua conta:\n"
        "1. Abra a app e toque em «Ativar conta».\n"
        f"2. Escreva o seu email: {user.email}\n"
        f"3. Escreva este código: {code}\n"
        "4. Escolha a sua senha.\n\n"
        "O código é válido durante 7 dias.\n\n"
        "Se não esperava esta mensagem, pode ignorá-la."
    )
    return _send(f"Convite para a app da {PARISH_NAME}", body, user.email)


def send_reset_email(user, code: str) -> bool:
    body = (
        f"Olá {user.first_name or ''},\n\n"
        "Recebemos um pedido para redefinir a senha da sua conta.\n\n"
        f"O seu código é: {code}\n\n"
        "Abra a app, escreva este código e escolha uma senha nova.\n"
        "O código é válido durante 30 minutos.\n\n"
        "Se não foi você que pediu, ignore esta mensagem: a sua senha continua a mesma."
    )
    return _send(f"Código para redefinir a senha · {PARISH_NAME}", body, user.email)