from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import User
from .serializers import (
    RegisterSerializer,
    UserSerializer,
    ChangePasswordSerializer,
    UpdateProfileSerializer,
    UserManagementSerializer,

)
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from .permissions import IsAdmin
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from rest_framework_simplejwt.tokens import RefreshToken


from .serializers import LogoutSerializer

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer


class MeView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        # select_related evita uma segunda consulta para buscar o membro
        return (
            User.objects
            .select_related("member")
            .get(pk=self.request.user.pk)
        )



class ChangePasswordView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        serializer = ChangePasswordSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        user = request.user

        if not user.check_password(
            serializer.validated_data["old_password"]
        ):
            return Response(
                {
                    "detail": "Palavra-passe actual incorrecta."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(
            serializer.validated_data["new_password"]
        )

        user.save()

        return Response(
            {
                "detail": "Palavra-passe alterada com sucesso."
            }
        )
    
class UpdateProfileView(generics.UpdateAPIView):

    serializer_class = UpdateProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user

class UserListView(generics.ListAPIView):

    queryset = User.objects.select_related("member").order_by("-id")
    serializer_class = UserManagementSerializer
    permission_classes = [IsAdmin]

class UserDetailView(generics.RetrieveUpdateAPIView):

    queryset = User.objects.all()
    serializer_class = UserManagementSerializer
    permission_classes = [IsAdmin]

class DisableUserView(APIView):

    permission_classes = [IsAdmin]

    def post(self, request, pk):

        user = User.objects.get(pk=pk)

        user.is_active = False
        user.save()

        return Response(
            {
                "message": "Utilizador desativado."
            }
        )

# esqueci minha senha

class ForgotPasswordView(APIView):

    def post(self, request):

        email = request.data.get("email")

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({"detail": "Email não encontrado"}, status=400)

        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)

        reset_link = f"http://localhost:3000/reset-password/{uid}/{token}"

        send_mail(
            subject="Recuperação de senha",
            message=f"Clique para redefinir: {reset_link}",
            from_email="noreply@paroquia.com",
            recipient_list=[user.email],
        )

        return Response({"message": "Email enviado com sucesso"})
    
    #redefinir senha
class ResetPasswordView(APIView):


    def post(self, request):

        uid = request.data.get("uid")
        token = request.data.get("token")
        new_password = request.data.get("new_password")

        try:
            user_id = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(pk=user_id)
        except:
            return Response({"detail": "Token inválido"}, status=400)

        if not default_token_generator.check_token(user, token):
             return Response({"detail": "Token expirado"}, status=400)

        user.set_password(new_password)
        user.save()

        return Response({"message": "Senha alterada com sucesso"})

class LogoutView(APIView):

    def post(self, request):

        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            token = RefreshToken(
                serializer.validated_data["refresh"]
            )

            token.blacklist()

            return Response(
                {
                    "message": "Logout realizado com sucesso."
                }
            )

        except Exception:
            return Response(
                {
                    "detail": "Token inválido."
                },
                status=status.HTTP_400_BAD_REQUEST
            )