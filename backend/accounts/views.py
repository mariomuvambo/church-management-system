from django.contrib.auth.models import update_last_login
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .codes import InvalidCode, consume_code, issue_code
from .emails import send_reset_email
from .models import AccessCode, User
from .permissions import IsAdmin
from .serializers import (
    ChangePasswordSerializer,
    CodePasswordSerializer,
    ForgotPasswordSerializer,
    LogoutSerializer,
    RegisterSerializer,
    UpdateProfileSerializer,
    UserManagementSerializer,
    UserSerializer,
)
from notifications.models import Notification
from notifications.services import notify

# Mesma mensagem para email inexistente, código errado ou expirado:
# assim ninguém descobre que emails estão registados.
INVALID_CODE_MSG = "Código inválido ou expirado. Peça um novo código."


def token_payload(user):
    """Tokens JWT + dados do utilizador, para o app entrar logo."""
    refresh = RefreshToken.for_user(user)
    update_last_login(None, user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "user": UserSerializer(user).data,
    }


# ---------- Conta ----------

class RegisterView(generics.CreateAPIView):
    """Fechado ao público: só administradores criam contas diretamente.
    Os fiéis entram pelo convite (members/<id>/invite/)."""
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [IsAdmin]


class MeView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return User.objects.select_related("member").get(pk=self.request.user.pk)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user

        if not user.check_password(serializer.validated_data["old_password"]):
            return Response(
                {"old_password": ["A senha atual está incorreta."]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        new_password = serializer.validated_data["new_password"]
        try:
            validate_password(new_password, user)
        except DjangoValidationError as e:
            return Response({"new_password": list(e.messages)}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save(update_fields=["password", "updated_at"])
        return Response({"detail": "Senha alterada com sucesso."})


class UpdateProfileView(generics.UpdateAPIView):
    serializer_class = UpdateProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


# ---------- Gestão de utilizadores (admin) ----------

class UserListView(generics.ListAPIView):
    queryset = User.objects.select_related("member").order_by("-id")
    serializer_class = UserManagementSerializer
    permission_classes = [IsAdmin]


class UserDetailView(generics.RetrieveUpdateAPIView):
    queryset = User.objects.select_related("member")
    serializer_class = UserManagementSerializer
    permission_classes = [IsAdmin]


class DisableUserView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request, pk):
        user = get_object_or_404(User, pk=pk)

        if user.pk == request.user.pk:
            return Response(
                {"detail": "Não pode desativar a sua própria conta."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.is_active = False
        user.save(update_fields=["is_active", "updated_at"])
        return Response({"detail": "Utilizador desativado."})


# ---------- Códigos: ativação e recuperação ----------

class _CodePasswordView(APIView):
    """Base comum: email + código + senha nova -> define a senha e entra.
    authentication_classes vazio: um token antigo no telemóvel não deve
    fazer este pedido falhar com 401."""

    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth_codes"
    purpose = None

    def post(self, request):
        serializer = CodePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"].strip().lower()
        code = serializer.validated_data["code"]
        password = serializer.validated_data["password"]

        # Valida a senha antes de procurar a conta, para a resposta
        # não revelar se o email existe.
        try:
            validate_password(password)
        except DjangoValidationError as e:
            return Response({"password": list(e.messages)}, status=status.HTTP_400_BAD_REQUEST)

        user = User.objects.filter(email__iexact=email, is_active=True).first()
        if user is None:
            return Response({"code": [INVALID_CODE_MSG]}, status=status.HTTP_400_BAD_REQUEST)

        try:
            consume_code(user, self.purpose, code)
        except InvalidCode:
            return Response({"code": [INVALID_CODE_MSG]}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(password)
        user.save(update_fields=["password", "updated_at"])
        
        if self.purpose == AccessCode.Purpose.INVITE:
            notify(
                user,
                title="Bem-vindo à Paróquia Digital",
                body="A sua conta está ativa. Aqui vai receber os avisos da paróquia.",
                kind=Notification.Kind.ACCOUNT,
            )

        return Response(token_payload(user))


class ActivateAccountView(_CodePasswordView):
    purpose = AccessCode.Purpose.INVITE


class ResetPasswordView(_CodePasswordView):
    purpose = AccessCode.Purpose.RESET


class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth_codes"

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"].strip().lower()
        user = User.objects.filter(email__iexact=email, is_active=True).first()

        if user is not None:
            code, _ = issue_code(user, AccessCode.Purpose.RESET)
            send_reset_email(user, code)

        # Resposta sempre igual, exista ou não a conta
        return Response({
            "detail": "Se existir uma conta com este email, enviámos um código para redefinir a senha."
        })


# ---------- Sessão ----------

class LogoutView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            RefreshToken(serializer.validated_data["refresh"]).blacklist()
        except Exception:
            return Response({"detail": "Token inválido."}, status=status.HTTP_400_BAD_REQUEST)

        return Response({"detail": "Sessão terminada."})