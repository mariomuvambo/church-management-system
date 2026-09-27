from ..models import (
    FinancialGoal,
    GoalContribution
)


class GoalRepository:


    def get_goals(self):

        return (
            FinancialGoal.objects
            .all()
            .order_by("-created_at")
        )



    def get_goal_by_id(
        self,
        goal_id
    ):

        return FinancialGoal.objects.get(
            id=goal_id
        )



    def create_goal(
        self,
        serializer,
        user
    ):

        return serializer.save(
            created_by=user
        )



    def get_contributions(self):

        return (
            GoalContribution.objects
            .select_related(
                "goal"
            )
            .order_by(
                "-contribution_date"
            )
        )



    def create_contribution(
        self,
        serializer
    ):

        return serializer.save()



    def increase_current_amount(
        self,
        goal,
        amount
    ):


        goal.current_amount += amount


        goal.save(
            update_fields=[
                "current_amount"
            ]
        )