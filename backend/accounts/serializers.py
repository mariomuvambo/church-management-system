from rest_framework import serializers
from .models import User
from members.models import Member
from members.serializers import MemberSerializer

class MemberSummarySerializer(serializers.ModelSerializer):

    full_name = serializers.CharField(read_only=True)

    class Meta:
        model = Member
        fields = [
            "id",
            "member_code",
            "full_name",
            "active",
        ]


class UserSerializer(serializers.ModelSerializer):

    member = MemberSummarySerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "telefone",
            "role",
            "member",
            "email_notifications",
        ]

class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = User
        fields = [
            "username",
            "first_name",
            "last_name",
            "email",
            "telefone",
            "password",
        ]

    def create(self, validated_data):
        password = validated_data.pop("password")

        user = User(**validated_data)
        user.set_password(password)
        user.save()

        return user

class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(
        required=True,
        min_length=8
    )

class UpdateProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            "first_name",
            "last_name",
            "telefone",
            "email_notifications",
        ]

class UserManagementSerializer(serializers.ModelSerializer):

    member = MemberSummarySerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "telefone",
            "role",
            "is_active",
            "member",
            "date_joined",
            "last_login",
        ]
        read_only_fields = ["id", "email", "member", "date_joined", "last_login"]

    def validate(self, attrs):
        request = self.context.get("request")
        editing_self = (
            self.instance is not None
            and request is not None
            and self.instance.pk == request.user.pk
        )
        if editing_self:
            if "role" in attrs and attrs["role"] != self.instance.role:
                raise serializers.ValidationError(
                    {"role": "Não pode alterar o seu próprio papel."}
                )
            if attrs.get("is_active") is False:
                raise serializers.ValidationError(
                    {"is_active": "Não pode desativar a sua própria conta."}
                )
        return attrs

class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()

class CodePasswordSerializer(serializers.Serializer):
    """Usado na ativação do convite e na recuperação de senha."""
    email = serializers.EmailField()
    code = serializers.RegexField(r"^\d{6}$", error_messages={"invalid": "O código tem 6 números."})
    password = serializers.CharField(min_length=8, write_only=True)

class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()