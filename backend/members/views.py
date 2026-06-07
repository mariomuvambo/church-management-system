from django.shortcuts import render

# Create your views here.
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.filters import SearchFilter

from .models import Member, Family
from .serializers import MemberSerializer
from rest_framework.views import APIView
from rest_framework.response import Response

from sacraments.models import Sacrament
from sacraments.serializers import SacramentSerializer


from rest_framework import viewsets
from rest_framework.decorators import action
from django.db.models import Sum

from io import BytesIO
from reportlab.pdfgen import canvas
from django.http import FileResponse


class MemberListCreateView(generics.ListCreateAPIView):

    queryset = Member.objects.all().order_by("-id")
    serializer_class = MemberSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [SearchFilter]
    search_fields = [
        "first_name",
        "last_name",
        "member_code",
        "phone",
        "email",
    ]


class MemberDetailView(generics.RetrieveUpdateDestroyAPIView):

    queryset = Member.objects.all()
    serializer_class = MemberSerializer
    permission_classes = [IsAuthenticated]

class MemberDashboardView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        return Response({
            "total_members": Member.objects.count(),
            "active_members": Member.objects.filter(
                active=True
            ).count(),
            "inactive_members": Member.objects.filter(
                active=False
            ).count(),
            "families": Family.objects.count()
        })

class MemberSacramentHistoryView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, member_id):

        sacraments = Sacrament.objects.filter(
            member_id=member_id
        ).order_by("date")

        serializer = SacramentSerializer(
            sacraments,
            many=True
        )

        return Response(serializer.data)


class MemberViewSet(viewsets.ModelViewSet):

    queryset = Member.objects.all().order_by("-id")
    serializer_class = MemberSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [SearchFilter]

    search_fields = [
        "first_name",
        "last_name",
        "member_code",
        "phone",
        "email",
    ]

    @action(detail=True, methods=["get"])
    def profile(self, request, pk=None):

        member = self.get_object()

        sacraments = member.sacraments.all()
        certificates = member.certificates.all()
        contributions = member.contributions.all()

        timeline = []

        # SACRAMENTS
        for s in sacraments:
            timeline.append({
                "type": "SACRAMENT",
                "title": s.sacrament_type,
                "date": s.date,
                "meta": {
                    "celebrant": s.celebrant
                }
            })

        # CERTIFICATES
        for c in certificates:
            timeline.append({
                "type": "CERTIFICATE",
                "title": c.certificate_type,
                "date": c.issue_date,
                "meta": {
                    "generated": c.generated
                }
            })

        # CONTRIBUTIONS
        for ct in contributions:
            timeline.append({
                "type": "CONTRIBUTION",
                "title": "Dízimo",
                "date": ct.contribution_date,
                "meta": {
                    "amount": str(ct.amount)
                }
            })

        # ordenar tudo por data
        timeline.sort(key=lambda x: x["date"], reverse=True)

        return Response({
            "member": {
                "id": member.id,
                "full_name": member.full_name,
                "phone": member.phone,
                "email": member.email,
                "active": member.active
            },
            "timeline": timeline
        })
    
    @action(detail=True, methods=["get"])

    def dashboard(self, request, pk=None):

        member = self.get_object()

        sacraments = member.sacraments.all()
        certificates = member.certificates.all()
        contributions = member.contributions.all()
        last_sacrament = sacraments.order_by("-date").first()

        total_amount = contributions.aggregate(
            total=Sum("amount")
        )["total"] or 0

        # status espiritual
        sacrament_types = set(
            sacraments.values_list("sacrament_type", flat=True)
        )

        return Response({
            "summary": {
                "member_code": member.member_code,

                "family": (
                    member.family.name
                    if member.family
                    else None
                ),

                "total_groups": member.groupmember_set.count(),

                "total_sacraments": sacraments.count(),

                "total_certificates": certificates.count(),

                "total_contributions": contributions.count(),

                "total_amount": total_amount
            },

            "spiritual_status": {
                "baptized": "BAPTISM" in sacrament_types,
                "confirmed": "CONFIRMATION" in sacrament_types,
                "married": "MARRIAGE" in sacrament_types
            },

            "latest_activity": {
                "last_sacrament": (
                    last_sacrament.date
                    if last_sacrament
                    else None
                ),

                "last_contribution": (
                    contributions
                    .order_by("-contribution_date")
                    .first()
                    .contribution_date
                    if contributions.exists()
                    else None
                )
            }
        })

    @action(detail=True, methods=["get"])

    def pdf(self, request, pk=None):

        member = self.get_queryset().get(pk=pk)

        buffer = BytesIO()
        p = canvas.Canvas(buffer)

        # =========================
        # HEADER
        # =========================
        p.setFont("Helvetica-Bold", 18)
        p.drawCentredString(300, 800, "PARÓQUIA SÃO JOÃO BAPTISTA")

        p.setFont("Helvetica-Bold", 14)
        p.drawCentredString(300, 770, "FICHA PAROQUIAL DO MEMBRO")

        # =========================
        # DADOS DO MEMBRO
        # =========================
        p.setFont("Helvetica", 12)
        p.drawString(50, 720, f"Nome: {member.full_name}")
        p.drawString(50, 700, f"Telefone: {member.phone}")
        p.drawString(50, 680, f"Email: {member.email or '-'}")
        p.drawString(50, 660, f"Estado: {'Ativo' if member.active else 'Inativo'}")

        y = 620

        # =========================
        # SACRAMENTOS
        # =========================
        p.setFont("Helvetica-Bold", 12)
        p.drawString(50, y, "Sacramentos:")
        y -= 20

        p.setFont("Helvetica", 11)
        for s in member.sacraments.all():
            p.drawString(60, y, f"- {s.sacrament_type} ({s.date})")
            y -= 15

        y -= 10

        # =========================
        # CERTIFICADOS
        # =========================
        p.setFont("Helvetica-Bold", 12)
        p.drawString(50, y, "Certificados:")
        y -= 20

        p.setFont("Helvetica", 11)
        for c in member.certificates.all():
            p.drawString(60, y, f"- {c.certificate_type} ({c.issue_date})")
            y -= 15

        y -= 10

        # =========================
        # CONTRIBUIÇÕES
        # =========================
        p.setFont("Helvetica-Bold", 12)
        p.drawString(50, y, "Contribuições:")
        y -= 20

        p.setFont("Helvetica", 11)
        for ct in member.contributions.all():
            p.drawString(60, y, f"- {ct.amount} ({ct.contribution_date})")
            y -= 15

        # =========================
        # ASSINATURA
        # =========================
        p.drawString(200, 80, "__________________________")
        p.drawString(250, 60, "Pároco")

        p.save()
        buffer.seek(0)

        return FileResponse(
            buffer,
            as_attachment=True,
            filename=f"ficha_membro_{member.id}.pdf"
        )
    
    def get_queryset(self):
        return (
            Member.objects
            .select_related("family")
            .prefetch_related(
                "sacraments",
                "certificates",
                "contributions",
                "groupmember_set__group"
            )
            .order_by("-id")
        )
                    