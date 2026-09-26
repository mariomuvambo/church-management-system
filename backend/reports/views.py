from collections import defaultdict
from datetime import timedelta

from django.db.models import Count, Sum
from django.db.models.functions import TruncMonth
from django.utils import timezone
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsFinanceTeam
from certificates.models import Certificate
from contributions.models import Contribution
from events.models import Event
from finance.models import Expense
from members.models import Member
from sacraments.models import Sacrament

# Todos estes relatórios mostram dinheiro, e alguns mostram quanto cada pessoa
# contribuiu. Por isso ficam reservados à tesouraria (admin, padre, tesoureiro).


def get_date_range(request):
    """?period=week|month|year  ->  (início, hoje). Sem período: (None, hoje)."""
    period = request.query_params.get("period")
    today = timezone.localdate()

    if period == "week":
        return today - timedelta(days=7), today
    if period == "month":
        return today.replace(day=1), today
    if period == "year":
        return today.replace(month=1, day=1), today
    return None, today


def total(qs, field="amount"):
    return qs.aggregate(t=Sum(field))["t"] or 0


def month_label(value):
    return value.strftime("%Y-%m") if value else None


class ParishSummaryReportView(APIView):
    permission_classes = [IsFinanceTeam]

    def get(self, request):
        return Response({
            "members": Member.objects.count(),
            "active_members": Member.objects.filter(active=True).count(),
            "sacraments": Sacrament.objects.count(),
            "certificates": Certificate.objects.count(),
            "events": Event.objects.count(),
            "contributions": {
                "count": Contribution.objects.count(),
                "total_amount": total(Contribution.objects.all()),
            },
        })


class FinanceReportView(APIView):
    permission_classes = [IsFinanceTeam]

    def get(self, request):
        income = total(Contribution.objects.all())
        # Antes estava escrito "expense": 0 — agora soma as despesas reais
        expense = total(Expense.objects.all())
        return Response({"income": income, "expense": expense, "balance": income - expense})


class ParishDashboardView(APIView):
    permission_classes = [IsFinanceTeam]

    def get(self, request):
        start, end = get_date_range(request)

        members_qs = Member.objects.all()
        contributions_qs = Contribution.objects.select_related("member")
        expenses_qs = Expense.objects.all()
        sacraments_qs = Sacrament.objects.all()

        if start:
            contributions_qs = contributions_qs.filter(contribution_date__range=[start, end])
            expenses_qs = expenses_qs.filter(expense_date__range=[start, end])
            sacraments_qs = sacraments_qs.filter(date__range=[start, end])

        # Antes o total ignorava o período escolhido
        income = total(contributions_qs)
        expenses = total(expenses_qs)
        count = contributions_qs.count()
        members_count = members_qs.count()
        active_count = members_qs.filter(active=True).count()

        top_members = (
            Member.objects.annotate(total_contributions=Sum("contributions__amount"))
            .filter(total_contributions__isnull=False)
            .order_by("-total_contributions")[:3]
        )
        recent = contributions_qs.order_by("-created_at")[:5]

        return Response({
            "kpis": {
                "total_income": income,
                "average_contribution": round(income / count, 2) if count else 0,
                "active_members_rate": round(active_count / members_count * 100, 2) if members_count else 0,
                "contributions_count": count,
            },
            "overview": {
                "members": members_count,
                "active_members": active_count,
                "sacraments": sacraments_qs.count(),
                "certificates": Certificate.objects.count(),
                "events": Event.objects.count(),
            },
            "financial": {"income": income, "expenses": expenses, "balance": income - expenses},
            "recent_activity": {
                "recent_contributions": [
                    {"member": c.member.full_name, "amount": c.amount, "date": c.contribution_date}
                    for c in recent
                ]
            },
            "top_members": [{"name": m.full_name, "total": m.total_contributions or 0} for m in top_members],
        })


class ReportsChartsView(APIView):
    permission_classes = [IsFinanceTeam]

    def get(self, request):
        contributions_by_month = (
            Contribution.objects.annotate(month=TruncMonth("contribution_date"))
            .values("month")
            .annotate(total=Sum("amount"))
            .order_by("month")
        )

        sacraments_by_month = (
            Sacrament.objects.annotate(month=TruncMonth("date"))
            .values("month", "sacrament_type")
            .annotate(total=Count("id"))
            .order_by("month")
        )
        monthly = defaultdict(dict)
        for item in sacraments_by_month:
            monthly[month_label(item["month"])][item["sacrament_type"]] = item["total"]

        top_members = (
            Member.objects.annotate(total=Sum("contributions__amount"))
            .filter(total__isnull=False)
            .order_by("-total")[:5]
        )

        members_growth = (
            Member.objects.annotate(month=TruncMonth("created_at"))
            .values("month")
            .annotate(total=Count("id"))
            .order_by("month")
        )

        events_by_month = (
            Event.objects.annotate(month=TruncMonth("start_date"))
            .values("month")
            .annotate(total=Count("id"))
            .order_by("month")
        )

        return Response({
            "contributions_over_time": [
                {"month": month_label(i["month"]), "total": i["total"]} for i in contributions_by_month
            ],
            "sacraments_breakdown": [
                {"type": s["sacrament_type"], "total": s["total"]}
                for s in Sacrament.objects.values("sacrament_type").annotate(total=Count("id"))
            ],
            "sacraments_over_time": [{"month": m, **values} for m, values in monthly.items()],
            "top_members": [{"name": m.full_name, "total": m.total or 0} for m in top_members],
            "members_growth": [{"month": month_label(i["month"]), "total": i["total"]} for i in members_growth],
            "contributions_by_category": list(
                Contribution.objects.values("category__name").annotate(total=Sum("amount")).order_by("-total")
            ),
            "events_over_time": [{"month": month_label(i["month"]), "total": i["total"]} for i in events_by_month],
        })


class ParishAnalyticsView(APIView):
    permission_classes = [IsFinanceTeam]

    def get(self, request):
        today = timezone.localdate()

        total_members = Member.objects.count()
        active_members = Member.objects.filter(active=True).count()
        income = total(Contribution.objects.all())
        contributors = Contribution.objects.values("member").distinct().count()
        count = Contribution.objects.count()

        most_common = (
            Sacrament.objects.values("sacrament_type").annotate(total=Count("id")).order_by("-total").first()
        )

        return Response({
            "financial_health": {
                "total_income": income,
                "average_per_member": round(income / total_members, 2) if total_members else 0,
                "average_contribution": round(income / count, 2) if count else 0,
            },
            "engagement": {
                "active_members_rate": round(active_members / total_members * 100, 2) if total_members else 0,
                "contributors_rate": round(contributors / total_members * 100, 2) if total_members else 0,
            },
            "sacraments": {
                "total": Sacrament.objects.count(),
                "most_common": most_common["sacrament_type"] if most_common else None,
            },
            "growth": {
                "new_members_this_month": Member.objects.filter(
                    created_at__month=today.month, created_at__year=today.year
                ).count(),
                "new_members_this_year": Member.objects.filter(created_at__year=today.year).count(),
            },
        })