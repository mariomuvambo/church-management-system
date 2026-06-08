from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from members.models import Member
from sacraments.models import Sacrament
from contributions.models import Contribution
from events.models import Event
from certificates.models import Certificate
from django.db.models import Sum
from datetime import date, timedelta



def get_date_range(request):

    period = request.query_params.get("period")
    today = date.today()

    if period == "week":
        start = today - timedelta(days=7)

    elif period == "month":
        start = today.replace(day=1)

    elif period == "year":
        start = today.replace(month=1, day=1)

    else:
        start = None

    return start, today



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

class ParishDashboardView(APIView):

    permission_classes = [IsAuthenticated]
 

    def get(self, request):

        start, end = get_date_range(request)

        contributions_qs = Contribution.objects.all()
        sacraments_qs = Sacrament.objects.all()

        if start:
            contributions_qs = contributions_qs.filter(contribution_date__range=[start, end])
            sacraments_qs = sacraments_qs.filter(date__range=[start, end])
        

        total_contributions = Contribution.objects.aggregate(
            total=Sum("amount")
        )["total"] or 0


        top_members = Member.objects.annotate(
            total_contributions=Sum("contributions__amount")
        ).order_by("-total_contributions")[:3]

        recent_contributions = Contribution.objects.order_by("-created_at")[:5]

        return Response({
            "overview": {
                "members": Member.objects.count(),
                "active_members": Member.objects.filter(active=True).count(),
                "sacraments": Sacrament.objects.count(),
                "certificates": Certificate.objects.count(),
                "events": Event.objects.count(),
            },
            "financial": {
                "income": total_contributions,
                "expenses": 0,
                "balance": total_contributions
            },
            "recent_activity": {
                "recent_contributions": [
                    {
                        "member": c.member.full_name,
                        "amount": c.amount,
                        "date": c.contribution_date
                    }
                    for c in recent_contributions
                ]
            },
            "top_members": [
                {
                    "name": m.full_name,
                    "total": m.total_contributions or 0
                }
                for m in top_members
            ]   
        })
