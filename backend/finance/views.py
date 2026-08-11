from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .services.categories import CategoryService
from rest_framework.views import APIView


from .services.reports import (
    ReportService
)

from .serializers.reports import (
    FinancialReportDetailsSerializer,
    FinancialReportSerializer
)


from .models import (
    ExpenseCategory,
    Expense,
    FinancialGoal,
    GoalContribution
)



from .serializers import (
    ExpenseCategorySerializer,
    ExpenseSerializer,
    FinancialGoalSerializer,
    GoalContributionSerializer,
    FinanceDashboardSerializer
)



from .services.expenses import (
    ExpenseService
)


from .services.goals import (
    GoalService
)


from .services.dashboard import (
    FinanceDashboardService
)




class ExpenseCategoryViewSet(viewsets.ModelViewSet):

    serializer_class = ExpenseCategorySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CategoryService.list()



class ExpenseViewSet(
    viewsets.ModelViewSet
):

    serializer_class = ExpenseSerializer

    permission_classes = [
        IsAuthenticated
    ]

    def get_queryset(self):

        return ExpenseService.list()

    def perform_create(
        self,
        serializer
    ):

        ExpenseService.create_expense(
            serializer,
            self.request.user
        )

    def perform_update(
        self,
        serializer
    ):

        ExpenseService.update_expense(
            serializer
        )

    def perform_destroy(
        self,
        instance
    ):

        ExpenseService.delete_expense(
            instance
        )
    @action(
        detail=False,
        methods=[
            "get"
        ]
    )
    def dashboard(
        self,
        request
    ):


        month = request.query_params.get(
            "month"
        )


        year = request.query_params.get(
            "year"
        )


        if month:
            month = int(month)


        if year:
            year = int(year)



        service = FinanceDashboardService(
            month=month,
            year=year
        )


        data = service.build()


        serializer = FinanceDashboardSerializer(
            data
        )


        return Response(
            serializer.data
        )





class GoalContributionViewSet(
    viewsets.ModelViewSet
):


    serializer_class = (
        GoalContributionSerializer
    )


    permission_classes = [
        IsAuthenticated
    ]


    def get_queryset(self):

        return (
            GoalService.repository
            .get_contributions()
        )


    def perform_create(
        self,
        serializer
    ):

        GoalService.add_contribution(
            serializer
        )






class FinancialGoalViewSet(
    viewsets.ModelViewSet
):


    serializer_class = (
        FinancialGoalSerializer
    )


    permission_classes = [
        IsAuthenticated
    ]


    def get_queryset(self):

        return (
            GoalService.repository
            .get_goals()
        )


    def perform_create(
        self,
        serializer
    ):

        GoalService.create_goal(
            serializer,
            self.request.user
        )


class FinancialReportView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def get(
        self,
        request
    ):

        start_date = request.query_params.get(
            "start_date"
        )

        end_date = request.query_params.get(
            "end_date"
        )

        data = ReportService.build(
            start_date=start_date,
            end_date=end_date
        )

        serializer = FinancialReportSerializer(
            data
        )

        return Response(
            serializer.data
        )


class FinancialReportDetailsView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def get(
        self,
        request
    ):

        start_date = request.query_params.get(
            "start_date"
        )

        end_date = request.query_params.get(
            "end_date"
        )

        data = ReportService.details(
            start_date=start_date,
            end_date=end_date
        )

        serializer = FinancialReportDetailsSerializer(
            data
        )

        return Response(
            serializer.data
        )
