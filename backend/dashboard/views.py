from django.db.models import Sum
from finance.models import Expense

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import (
    IsAuthenticated
)

from members.models import (
    Member,
    Family
)

from sacraments.models import (
    Sacrament
)

from contributions.models import (
    Contribution
)

from events.models import (
    Event
)

from groups.models import (
    Group
)


class SystemDashboardView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def get(self, request):

        total_contributions = (
            Contribution.objects.aggregate(
                total=Sum("amount")
            )["total"]
            or 0
        )
        total_expenses = (
            Expense.objects.aggregate(
                total=Sum("amount")
            )["total"]
            or 0
        )

        balance = (
            total_contributions -
            total_expenses
        )
        return Response({

            "members":
                Member.objects.count(),

            "families":
                Family.objects.count(),

            "sacraments":
                Sacrament.objects.count(),

            "contributions":
                total_contributions,

            "expenses":
                total_expenses,

            "balance":
                balance,

            "events":
                Event.objects.count(),

            "groups":
                Group.objects.count()
        })

        