"""Emails do registo com aprovação. São transacionais: seguem sempre,
independentemente da preferência de avisos por email."""
from django.conf import settings
from django.core.mail import send_mail


def _parish():
    return getattr(settings, "PARISH_NAME", "Paróquia")


def send_request_received_email(user):
    send_mail(
        subject=f"Pedido de acesso recebido · {_parish()}",
        message=(
            f"Olá {user.first_name},\n\n"
            f"Recebemos o seu pedido de acesso à app da {_parish()}.\n"
            "A secretaria vai analisá-lo e, quando for aprovado, recebe outro email.\n\n"
            "Até lá não é preciso fazer nada.\n"
        ),
        from_email=None,
        recipient_list=[user.email],
        fail_silently=True,
    )


def send_approved_email(user):
    send_mail(
        subject=f"A sua conta foi aprovada · {_parish()}",
        message=(
            f"Olá {user.first_name},\n\n"
            f"O seu pedido de acesso à app da {_parish()} foi aprovado.\n"
            f"Entrou como: {user.get_role_display()}.\n\n"
            "Já pode abrir a app e entrar com o seu email"
            + (" e a senha que escolheu." if user.has_usable_password() else " (botão «Entrar com Google»).")
            + "\n"
        ),
        from_email=None,
        recipient_list=[user.email],
        fail_silently=True,
    )


def send_rejected_email(user):
    reason = f"\nMotivo: {user.rejection_reason}\n" if user.rejection_reason else ""
    send_mail(
        subject=f"Pedido de acesso · {_parish()}",
        message=(
            f"Olá {user.first_name},\n\n"
            f"O seu pedido de acesso à app da {_parish()} não foi aprovado.\n"
            f"{reason}\n"
            "Se acha que é um engano, fale com a secretaria paroquial.\n"
        ),
        from_email=None,
        recipient_list=[user.email],
        fail_silently=True,
    )