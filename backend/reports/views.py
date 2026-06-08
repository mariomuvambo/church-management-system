from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from members.models import Member
from sacraments.models import Sacrament
from contributions.models import Contribution
from events.models import Event
from certificates.models import Certificate
from django.db.models import Sum



class ParishSummaryReportView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        total_contributions = (
            Contribution.objects.aggregate(
                total=Sum("amount")
            )["total"] or 0
        )

        return Response({
            "members": Member.objects.count(),
            "active_members": Member.objects.filter(
                active=True
            ).count(),

            "sacraments": Sacrament.objects.count(),

            "certificates": Certificate.objects.count(),

            "events": Event.objects.count(),

            "contributions": {
                "count": Contribution.objects.count(),
                "total_amount": total_contributions
            }
        })

class FinanceReportView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        total_contributions = (
            Contribution.objects.aggregate(
                total=Sum("amount")
            )["total"] or 0
        )

        return Response({
            "income": total_contributions,
            "expense": 0,
            "balance": total_contributions
        })