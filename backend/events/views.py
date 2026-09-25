from django.db.models import Count, OuterRef, Q, Subquery
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.filters import SearchFilter
from rest_framework.permissions import SAFE_METHODS, BasePermission, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import (
    MEMBER_MANAGER_ROLES,
    STAFF_ROLES,
    CanManageMembers,
    IsParishStaff,
    has_role,
)

from .models import Event, EventParticipant
from .serializers import EventParticipantSerializer, EventSerializer


class ReadAnyWriteManagers(BasePermission):
    """Ler: qualquer autenticado (o queryset limita). Escrever: secretaria, padre, admin."""

    message = "Apenas a secretaria, o padre ou um administrador pode alterar participantes."

    def has_permission(self, request, view):
        user = request.user
        if not (user and user.is_authenticated):
            return False
        return request.method in SAFE_METHODS or has_role(user, MEMBER_MANAGER_ROLES)


def events_for(user):
    """Eventos com contagens e a inscrição de quem pede, numa só consulta."""
    mine = EventParticipant.objects.filter(event=OuterRef("pk"), member__user=user)

    qs = Event.objects.annotate(
        participant_count=Count("participants", distinct=True),
        attended_count=Count("participants", filter=Q(participants__attended=True), distinct=True),
        my_participant_id=Subquery(mine.values("id")[:1]),
        my_attended=Subquery(mine.values("attended")[:1]),
    )

    if not has_role(user, STAFF_ROLES):
        qs = qs.filter(active=True)
    return qs


# ---------- Eventos ----------

class EventListCreateView(generics.ListCreateAPIView):
    """GET ?when=upcoming|past  ?status=PLANNED  ?search=texto"""

    serializer_class = EventSerializer
    permission_classes = [CanManageMembers]
    filter_backends = [SearchFilter]
    search_fields = ["title", "location", "organizer"]

    def get_queryset(self):
        qs = events_for(self.request.user)
        params = self.request.query_params
        now = timezone.now()

        if params.get("status"):
            qs = qs.filter(status=params["status"])

        when = params.get("when")
        if when == "upcoming":
            return qs.filter(end_date__gte=now).order_by("start_date")
        if when == "past":
            return qs.filter(end_date__lt=now).order_by("-start_date")
        return qs.order_by("-start_date")

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class EventDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Editar: secretaria/padre/admin. Apagar: padre/admin."""

    serializer_class = EventSerializer
    permission_classes = [CanManageMembers]

    def get_queryset(self):
        return events_for(self.request.user)


class JoinEventView(APIView):
    """O próprio membro inscreve-se (POST) ou cancela a inscrição (DELETE)."""

    permission_classes = [IsAuthenticated]

    def _member(self, request):
        return getattr(request.user, "member", None)

    def post(self, request, pk):
        event = get_object_or_404(Event, pk=pk, active=True)
        member = self._member(request)

        if member is None:
            return Response(
                {"detail": "A sua conta ainda não está ligada a uma ficha de membro."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if event.status == Event.Status.CANCELLED:
            return Response({"detail": "Este evento foi cancelado."}, status=status.HTTP_400_BAD_REQUEST)
        if event.end_date < timezone.now():
            return Response({"detail": "Este evento já terminou."}, status=status.HTTP_400_BAD_REQUEST)

        participant, _ = EventParticipant.objects.get_or_create(event=event, member=member)
        return Response({"id": participant.id, "attended": participant.attended}, status=status.HTTP_201_CREATED)

    def delete(self, request, pk):
        member = self._member(request)
        participant = EventParticipant.objects.filter(event_id=pk, member=member).first() if member else None

        if participant is None:
            return Response(status=status.HTTP_204_NO_CONTENT)
        if participant.attended:
            return Response(
                {"detail": "A sua presença já foi registada, por isso a inscrição não pode ser cancelada."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        participant.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ---------- Participantes ----------

class EventParticipantListCreateView(generics.ListCreateAPIView):
    """GET ?event=5 — a equipa vê todos; um membro só vê as suas inscrições."""

    serializer_class = EventParticipantSerializer
    permission_classes = [ReadAnyWriteManagers]

    def get_queryset(self):
        qs = EventParticipant.objects.select_related("member", "event")

        if not has_role(self.request.user, STAFF_ROLES):
            qs = qs.filter(member__user=self.request.user)

        event_id = self.request.query_params.get("event")
        if event_id:
            qs = qs.filter(event_id=event_id)

        return qs.order_by("member__first_name", "member__last_name")


class EventParticipantDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Marcar presença, notas, remover: secretaria, padre, admin."""

    serializer_class = EventParticipantSerializer
    permission_classes = [ReadAnyWriteManagers]

    def get_queryset(self):
        qs = EventParticipant.objects.select_related("member", "event")
        if not has_role(self.request.user, STAFF_ROLES):
            qs = qs.filter(member__user=self.request.user)
        return qs


# ---------- Painel ----------

class EventDashboardView(APIView):
    permission_classes = [IsParishStaff]

    def get(self, request):
        now = timezone.now()
        participants = EventParticipant.objects.aggregate(
            total=Count("id"),
            attended=Count("id", filter=Q(attended=True)),
        )
        total = participants["total"] or 0
        attended = participants["attended"] or 0

        return Response({
            "events": Event.objects.filter(active=True).count(),
            "upcoming": Event.objects.filter(active=True, end_date__gte=now).exclude(
                status=Event.Status.CANCELLED
            ).count(),
            "participants": total,
            "attendance_rate": round(attended / total * 100, 1) if total else 0,
        })