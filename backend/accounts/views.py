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



class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer


class MeView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user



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

    queryset = User.objects.all().order_by("-id")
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