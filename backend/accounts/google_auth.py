"""
Entrar ou pedir acesso com a conta Google.

  POST /api/auth/google/   {"id_token": "..."}

A app faz o login com a Google e envia-nos o id_token. Aqui confirmamos com a Google
que o token é verdadeiro e foi emitido para a nossa app (GOOGLE_WEB_CLIENT_ID).

  - Conta aprovada com este email  -> 200 com os tokens (entra)
  - Email novo                      -> 202: cria o pedido PENDENTE, como no registo por email
  - Pedido pendente ou recusado     -> 403 com a explicação
"""
from django.conf import settings
from django.db import transaction
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from accounts.models import User

from .approval_emails import send_request_received_email
from .signup import notify_admins_of_request, unique_username

S = User.ApprovalStatus


def verify_google_token(token):
    """Devolve os dados da pessoa, se o token for válido para a nossa app. Senão, ValueError."""
    from google.auth.transport import requests as google_requests
    from google.oauth2 import id_token

    return id_token.verify_oauth2_token(
        token,
        google_requests.Request(),
        audience=settings.GOOGLE_WEB_CLIENT_ID,
    )


class GoogleAuthView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth_codes"

    def post(self, request):
        if not getattr(settings, "GOOGLE_WEB_CLIENT_ID", ""):
            return Response(
                {"detail": "O login com Google ainda não está configurado no servidor."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        token = (request.data.get("id_token") or "").strip()
        if not token:
            return Response({"detail": "Falta o token da Google."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            info = verify_google_token(token)
        except ValueError:
            return Response(
                {"detail": "Não foi possível confirmar a conta Google. Tente de novo."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        email = (info.get("email") or "").strip().lower()
        if not email or not info.get("email_verified"):
            return Response(
                {"detail": "A conta Google não tem um email confirmado."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.filter(email__iexact=email).first()

        # ---------- Email novo: cria o pedido pendente ----------
        if user is None:
            user = User(
                username=unique_username(email),
                email=email,
                first_name=(info.get("given_name") or "")[:150],
                last_name=(info.get("family_name") or "")[:150],
                role="MEMBRO",
                is_active=False,
                approval_status=S.PENDING,
                auth_provider=User.AuthProvider.GOOGLE,
            )
            user.set_unusable_password()  # entra só pelo Google (pode pedir senha em «Esqueci a senha»)
            user.save()

            transaction.on_commit(lambda: send_request_received_email(user))
            notify_admins_of_request(user)

            return Response(
                {
                    "status": "pending",
                    "detail": "Pedido enviado. Vai receber um email quando a secretaria aprovar a sua conta.",
                },
                status=status.HTTP_202_ACCEPTED,
            )

        # ---------- Conta que já existe ----------
        if user.approval_status == S.PENDING:
            return Response(
                {"status": "pending", "detail": "A sua conta ainda aguarda aprovação da secretaria. Vai receber um email quando for aprovada."},
                status=status.HTTP_403_FORBIDDEN,
            )
        if user.approval_status == S.REJECTED:
            return Response(
                {"status": "rejected", "detail": "O seu pedido de acesso não foi aprovado. Fale com a secretaria paroquial."},
                status=status.HTTP_403_FORBIDDEN,
            )
        if not user.is_active:
            return Response(
                {"status": "disabled", "detail": "Esta conta está desativada. Fale com a secretaria paroquial."},
                status=status.HTTP_403_FORBIDDEN,
            )

        # Aprovada: entra. (Quem criou conta por email também pode entrar com o Google do mesmo email.)
        refresh = RefreshToken.for_user(user)
        return Response({"status": "ok", "access": str(refresh.access_token), "refresh": str(refresh)})