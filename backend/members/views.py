from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils.text import slugify
from rest_framework import generics, status
from rest_framework.filters import SearchFilter
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.codes import issue_code
from accounts.emails import send_invite_email
from accounts.models import AccessCode, User
from accounts.permissions import (
    STAFF_ROLES,
    CanManageMembers,
    IsMemberManager,
    IsParishStaff,
    has_role,
)
from sacraments.models import Sacrament
from sacraments.serializers import SacramentSerializer

from .models import Family, Member
from .serializers import MemberSerializer


def visible_members(user):
    """Equipa paroquial vê todos; MEMBRO só vê o próprio registo."""
    qs = Member.objects.select_related("family", "user")
    if has_role(user, STAFF_ROLES):
        return qs
    return qs.filter(user=user)


def unique_username(email: str) -> str:
    base = slugify(email.split("@")[0])[:140] or "membro"
    username, n = base, 1
    while User.objects.filter(username=username).exists():
        n += 1
        username = f"{base}{n}"
    return username


class MemberListCreateView(generics.ListCreateAPIView):
    serializer_class = MemberSerializer
    permission_classes = [CanManageMembers]
    filter_backends = [SearchFilter]
    search_fields = ["first_name", "last_name", "member_code", "phone", "email"]

    def get_queryset(self):
        return visible_members(self.request.user).order_by("-id")


class MemberDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = MemberSerializer
    permission_classes = [CanManageMembers]

    def get_queryset(self):
        return visible_members(self.request.user)

    def perform_destroy(self, instance):
        # Desativa em vez de apagar, para não perder o histórico
        instance.active = False
        instance.save(update_fields=["active", "updated_at"])


class MemberInviteView(APIView):
    """Dá acesso à app a um membro que já tem ficha.

    Cria a conta (sem senha) se ainda não existir, liga-a ao membro,
    gera um código de 7 dias e envia-o por email. O código também é
    devolvido à secretaria, para o poder enviar por WhatsApp.
    """

    permission_classes = [IsMemberManager]

    def post(self, request, pk):
        member = get_object_or_404(Member.objects.select_related("user"), pk=pk)

        if not member.active:
            return Response(
                {"detail": "Reative este membro antes de o convidar."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            user = member.user

            if user is None:
                email = (member.email or "").strip().lower()
                if not email:
                    return Response(
                        {"email": ["Acrescente um email à ficha antes de convidar."]},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

                user = User.objects.filter(email__iexact=email).first()

                if user is not None and hasattr(user, "member"):
                    return Response(
                        {"email": ["Este email já pertence à conta de outro membro."]},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

                if user is None:
                    user = User(
                        email=email,
                        username=unique_username(email),
                        first_name=member.first_name,
                        last_name=member.last_name,
                        telefone=member.phone,
                        role=User.Role.MEMBRO,
                    )
                    user.set_unusable_password()
                    user.save()

                member.user = user
                member.save(update_fields=["user", "updated_at"])

            if not user.is_active:
                return Response(
                    {"detail": "A conta deste membro está desativada. Reative-a em Utilizadores e papéis."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if user.has_usable_password():
                return Response({
                    "status": "active",
                    "email": user.email,
                    "detail": "Este membro já tem acesso à app.",
                })

            code, access_code = issue_code(user, AccessCode.Purpose.INVITE, created_by=request.user)

        email_sent = send_invite_email(user, code, invited_by=request.user)

        return Response(
            {
                "status": "pending",
                "email": user.email,
                "code": code,
                "expires_at": access_code.expires_at,
                "email_sent": email_sent,
                "detail": (
                    "Convite enviado por email."
                    if email_sent
                    else "Não foi possível enviar o email. Envie o código ao membro por WhatsApp."
                ),
            },
            status=status.HTTP_201_CREATED,
        )


class MemberDashboardView(APIView):
    permission_classes = [IsParishStaff]

    def get(self, request):
        return Response({
            "total_members": Member.objects.count(),
            "active_members": Member.objects.filter(active=True).count(),
            "inactive_members": Member.objects.filter(active=False).count(),
            "families": Family.objects.count(),
        })


class MemberSacramentHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, member_id):
        member = get_object_or_404(visible_members(request.user), pk=member_id)
        sacraments = Sacrament.objects.filter(member=member).order_by("date")
        return Response(SacramentSerializer(sacraments, many=True).data)