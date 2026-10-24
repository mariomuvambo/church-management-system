"""
Registo feito pela própria pessoa, com aprovação do administrador.

  POST /api/auth/signup/                      público: cria o pedido (conta PENDENTE, sem acesso)
  POST /api/auth/login/                       login que explica quando a conta ainda não foi aprovada
  GET  /api/auth/requests/?status=PENDING     admin: lista os pedidos
  GET  /api/auth/requests/count/              admin: quantos estão pendentes
  POST /api/auth/requests/<id>/approve/       admin: aprova, escolhe o papel e a ficha de membro
  POST /api/auth/requests/<id>/reject/        admin: recusa, com motivo opcional
"""
import re

from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, serializers, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView

from accounts.models import User
from accounts.permissions import IsAdmin
from members.models import Member
from notifications.models import Notification
from notifications.services import notify

from .approval_emails import send_approved_email, send_rejected_email, send_request_received_email

S = User.ApprovalStatus
ROLE_VALUES = {value for value, _ in User._meta.get_field("role").choices}


def unique_username(email):
    """O username é obrigatório no Django, mas a app entra pelo email."""
    base = re.sub(r"[^a-zA-Z0-9_.]", "", email.split("@")[0])[:20] or "membro"
    candidate, n = base, 1
    while User.objects.filter(username__iexact=candidate).exists():
        n += 1
        candidate = f"{base}{n}"
    return candidate


def notify_admins_of_request(user):
    admins = User.objects.filter(role="ADMIN", is_active=True, approval_status=S.APPROVED)
    if admins.exists():
        notify(
            admins,
            title="Novo pedido de acesso",
            body=f"{user.get_full_name() or user.email} pediu acesso à app.",
            kind=Notification.Kind.SYSTEM,
            data={"route": "/users/requests"},
            email=True,
        )


# ============================================================
# Registo
# ============================================================

class SignupSerializer(serializers.Serializer):
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    phone = serializers.CharField(max_length=30, required=False, allow_blank=True)
    note = serializers.CharField(max_length=500, required=False, allow_blank=True)

    def validate_email(self, value):
        value = value.strip().lower()
        existing = User.objects.filter(email__iexact=value).first()
        if existing:
            if existing.approval_status == S.PENDING:
                raise serializers.ValidationError("Já existe um pedido com este email, à espera de aprovação.")
            if existing.approval_status == S.REJECTED:
                raise serializers.ValidationError("O pedido com este email foi recusado. Fale com a secretaria.")
            raise serializers.ValidationError("Já existe uma conta com este email. Use «Esqueci a senha» para entrar.")
        return value

    def validate(self, attrs):
        probe = User(email=attrs["email"], first_name=attrs["first_name"], last_name=attrs["last_name"])
        try:
            validate_password(attrs["password"], user=probe)
        except DjangoValidationError as e:
            raise serializers.ValidationError({"password": list(e.messages)})
        return attrs

    def create(self, data):
        return User.objects.create_user(
            username=unique_username(data["email"]),
            email=data["email"],
            password=data["password"],
            first_name=data["first_name"].strip(),
            last_name=data["last_name"].strip(),
            role="MEMBRO",
            is_active=False,  # sem acesso nenhum até ser aprovado
            approval_status=S.PENDING,
            auth_provider=User.AuthProvider.EMAIL,
            signup_phone=data.get("phone", "").strip(),
            signup_note=data.get("note", "").strip(),
        )


class SignupView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth_codes"

    def post(self, request):
        serializer = SignupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        transaction.on_commit(lambda: send_request_received_email(user))
        notify_admins_of_request(user)

        return Response(
            {"detail": "Pedido enviado. Vai receber um email quando a secretaria aprovar a sua conta."},
            status=status.HTTP_201_CREATED,
        )


# ============================================================
# Login que explica quando a conta ainda não foi aprovada
# ============================================================

class ApprovalAwareTokenSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        login = (attrs.get(self.username_field) or "").strip()
        password = attrs.get("password") or ""
        user = User.objects.filter(**{f"{self.username_field}__iexact": login}).first()

        # Só explica o estado a quem acertou na senha (não revela contas a estranhos)
        if user and user.check_password(password):
            if user.approval_status == S.PENDING:
                raise PermissionDenied(
                    detail="A sua conta ainda aguarda aprovação da secretaria. Vai receber um email quando for aprovada.",
                    code="pending_approval",
                )
            if user.approval_status == S.REJECTED:
                raise PermissionDenied(
                    detail="O seu pedido de acesso não foi aprovado. Fale com a secretaria paroquial.",
                    code="rejected",
                )
        return super().validate(attrs)


class LoginView(TokenObtainPairView):
    serializer_class = ApprovalAwareTokenSerializer


# ============================================================
# Pedidos de acesso (admin)
# ============================================================

class AccessRequestSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    matching_members = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "full_name",
            "email",
            "auth_provider",
            "approval_status",
            "signup_phone",
            "signup_note",
            "rejection_reason",
            "date_joined",
            "approved_at",
            "matching_members",
        ]

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.email

    def get_matching_members(self, obj):
        """Fichas sem conta que parecem ser desta pessoa (mesmo email, ou mesmo nome)."""
        qs = Member.objects.filter(user__isnull=True).filter(
            Q(email__iexact=obj.email)
            | Q(first_name__iexact=obj.first_name, last_name__iexact=obj.last_name)
        )[:5]
        return [{"id": m.id, "full_name": m.full_name, "member_code": m.member_code} for m in qs]


class AccessRequestListView(generics.ListAPIView):
    serializer_class = AccessRequestSerializer
    permission_classes = [IsAdmin]

    def get_queryset(self):
        wanted = self.request.query_params.get("status", S.PENDING)
        qs = User.objects.filter(approval_status=wanted)
        # Os aprovados mostram só os que vieram de um pedido (não as contas antigas)
        if wanted == S.APPROVED:
            qs = qs.filter(approved_at__isnull=False)
        return qs.order_by("-date_joined")


class AccessRequestCountView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        return Response({"pending": User.objects.filter(approval_status=S.PENDING).count()})


class ApproveSerializer(serializers.Serializer):
    role = serializers.ChoiceField(choices=sorted(ROLE_VALUES))
    # Ligar a uma ficha de membro: a existente (member), uma nova (create_member) ou nenhuma
    member = serializers.IntegerField(required=False, allow_null=True)
    create_member = serializers.BooleanField(required=False, default=False)
    gender = serializers.ChoiceField(choices=["M", "F"], required=False)

    def validate(self, attrs):
        if attrs.get("member") and attrs.get("create_member"):
            raise serializers.ValidationError({"member": "Escolha ligar a uma ficha existente OU criar uma nova."})
        if attrs.get("create_member") and not attrs.get("gender"):
            raise serializers.ValidationError({"gender": "Indique o sexo para criar a ficha de membro."})
        if attrs.get("member"):
            member = Member.objects.filter(pk=attrs["member"]).first()
            if member is None:
                raise serializers.ValidationError({"member": "Ficha de membro não encontrada."})
            if member.user_id:
                raise serializers.ValidationError({"member": f"{member.full_name} já tem uma conta ligada."})
            attrs["member_obj"] = member
        return attrs


class ApproveRequestView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request, pk):
        user = get_object_or_404(User, pk=pk)
        if user.approval_status == S.APPROVED:
            return Response({"detail": "Este pedido já foi aprovado."}, status=status.HTTP_400_BAD_REQUEST)

        data = ApproveSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        v = data.validated_data

        with transaction.atomic():
            user.role = v["role"]
            user.approval_status = S.APPROVED
            user.is_active = True
            user.approved_by = request.user
            user.approved_at = timezone.now()
            user.rejection_reason = ""
            user.save()

            if v.get("member_obj"):
                member = v["member_obj"]
                member.user = user
                if not member.email:
                    member.email = user.email
                member.save()
            elif v.get("create_member"):
                Member.objects.create(
                    first_name=user.first_name,
                    last_name=user.last_name,
                    email=user.email,
                    phone=user.signup_phone or "",
                    gender=v["gender"],
                    user=user,
                )

        # Aviso na app (fica no sino quando a pessoa entrar) e por email
        notify(
            user,
            title="Bem-vindo(a)!",
            body=f"A sua conta foi aprovada como {user.get_role_display()}.",
            kind=Notification.Kind.SYSTEM,
            data={"route": "/"},
            push=False,
            email=False,
        )
        transaction.on_commit(lambda: send_approved_email(user))

        return Response(AccessRequestSerializer(user).data)


class RejectRequestView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request, pk):
        user = get_object_or_404(User, pk=pk)
        if user.approval_status == S.APPROVED:
            raise PermissionDenied("Esta conta já foi aprovada. Para lhe tirar o acesso, desative-a em Utilizadores.")

        user.approval_status = S.REJECTED
        user.is_active = False
        user.rejection_reason = (request.data.get("reason") or "").strip()[:500]
        user.save(update_fields=["approval_status", "is_active", "rejection_reason"])
        transaction.on_commit(lambda: send_rejected_email(user))
        return Response(AccessRequestSerializer(user).data)