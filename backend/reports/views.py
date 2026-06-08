from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from members.models import Member
from sacraments.models import Sacrament
from contributions.models import Contribution
from events.models import Event
from certificates.models import Certificate
from django.db.models import Count, Sum
from datetime import date, timedelta
from reports.utils import get_date_range
from django.db.models.functions import TruncMonth, TruncWeek
from collections import defaultdict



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

        members_qs = Member.objects.all()
        sacraments_qs = Sacrament.objects.all()
        certificates_qs = Certificate.objects.all()
        events_qs = Event.objects.all()
        contributions_qs = Contribution.objects.all()

        if start:
            contributions_qs = contributions_qs.filter(contribution_date__range=[start, end])
            sacraments_qs = sacraments_qs.filter(date__range=[start, end])
        

        total_contributions = Contribution.objects.aggregate(
            total=Sum("amount")
        )["total"] or 0

        members_count = members_qs.count()

        active_members_count = members_qs.filter(
            active=True
        ).count()

        contributions_count = contributions_qs.count()

        average_contribution = (
            total_contributions / contributions_count
            if contributions_count > 0
            else 0
        )

        active_members_rate = (
            (active_members_count / members_count) * 100
            if members_count > 0
            else 0
        )


        top_members = Member.objects.annotate(
            total_contributions=Sum("contributions__amount")
        ).order_by("-total_contributions")[:3]

        recent_contributions = Contribution.objects.order_by("-created_at")[:5]

        return Response({
            "kpis": {
                "total_income": total_contributions,
                "average_contribution": round(
                    average_contribution,
                    2
                ),
                "active_members_rate": round(
                    active_members_rate,
                    2
                ),
                "contributions_count": contributions_count
            },
            "overview": {
                "members": members_qs.count(),
                "active_members": members_qs.filter(active=True).count(),
                "sacraments": sacraments_qs.count(),
                "certificates": certificates_qs.count(),
                "events": events_qs.count(),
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

class ReportsChartsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        contributions_by_category = (
            Contribution.objects
            .values("category__name")
            .annotate(total=Sum("amount"))
            .order_by("-total")
        )

        # =========================
        # 1. CONTRIBUTIONS OVER TIME
        # =========================
        contributions_by_month = (
            Contribution.objects
            .annotate(month=TruncMonth("contribution_date"))
            .values("month")
            .annotate(total=Sum("amount"))
            .order_by("month")
        )

        contributions_chart = [
            {
                "month": item["month"].strftime("%Y-%m") if item["month"] else None,
                "total": item["total"]
            }
            for item in contributions_by_month
        ]

        # =========================
        # 2. SACRAMENTS BREAKDOWN
        # =========================
        sacraments = Sacrament.objects.values("sacrament_type").annotate(total=Count("id")
        )
                          

        sacraments_chart = [
            {
                "type": s["sacrament_type"],
                "total": s["total"]
            }
            for s in sacraments
        ]

        sacraments_by_month = (
            Sacrament.objects
            .annotate(month=TruncMonth("date"))
            .values("month", "sacrament_type")
            .annotate(total=Count("id"))
            .order_by("month")
        )

        monthly_data = defaultdict(dict)

        for item in sacraments_by_month:

            month = item["month"].strftime("%Y-%m")

            monthly_data[month][
                item["sacrament_type"]
            ] = item["total"]

        sacraments_over_time = []

        for month, values in monthly_data.items():

            sacraments_over_time.append({
                "month": month,
                **values
            })


        # =========================
        # 3. TOP MEMBERS
        # =========================
        top_members = (
            Member.objects
            .annotate(total=Sum("contributions__amount"))
            .order_by("-total")[:5]
        )

        top_members_chart = [
            {
                "name": m.full_name,
                "total": m.total or 0
            }
            for m in top_members
        ]

        members_growth_qs = (
            Member.objects
            .annotate(month=TruncMonth("created_at"))
            .values("month")
            .annotate(total=Count("id"))
            .order_by("month")
        )

        members_growth = [
            {
                "month": item["month"].strftime("%Y-%m")
                if item["month"] else None,
                "total": item["total"]
            }
            for item in members_growth_qs
        ]
        events_by_month = (
            Event.objects
            .annotate(month=TruncMonth("start_date"))
            .values("month")
            .annotate(total=Count("id"))
            .order_by("month")
        )

        events_chart = [
            {
                "month": item["month"].strftime("%Y-%m"),
                "total": item["total"]
            }
            for item in events_by_month
        ]

       

        return Response({
            "contributions_over_time": contributions_chart,
            "sacraments_breakdown": sacraments_chart,
            "sacraments_over_time": sacraments_over_time,
            "top_members": top_members_chart,
            "members_growth": members_growth,
            "contributions_by_category": contributions_by_category,
            "events_over_time": events_chart,
        })