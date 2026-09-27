from ..repositories.goal_repository import (
    GoalRepository
)


class GoalService:

    repository = GoalRepository()

    @classmethod
    def create_goal(
        cls,
        serializer,
        user
    ):

        return cls.repository.create_goal(
            serializer,
            user
        )

    @classmethod
    def add_contribution(
        cls,
        serializer
    ):

        contribution = cls.repository.create_contribution(
            serializer
        )

        cls.repository.increase_current_amount(
            contribution.goal,
            contribution.amount
        )

        return contribution

    @classmethod
    def progress(
        cls
    ):

        goals = cls.repository.get_goals()

        result = []

        for goal in goals:

            progress = 0

            if goal.target_amount:

                progress = min(
                    round(
                        (
                            goal.current_amount /
                            goal.target_amount
                        ) * 100,
                        2
                    ),
                    100
                )

            result.append(

                {

                    "id": goal.id,

                    "title": goal.title,

                    "progress": progress,

                    "current_amount": float(
                        goal.current_amount
                    ),

                    "target_amount": float(
                        goal.target_amount
                    )

                }

            )

        return result