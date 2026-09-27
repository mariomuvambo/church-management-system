from ..repositories.expense_repository import (
    ExpenseRepository
)

from ..repositories.contribution_repository import (
    ContributionRepository
)


class SummaryService:


    expense_repository = ExpenseRepository()

    contribution_repository = ContributionRepository()



    @classmethod
    def build(
        cls,
        month=None,
        year=None
    ):


        income = cls.contribution_repository.get_total(
            month=month,
            year=year
        )


        expenses = cls.expense_repository.get_total(
            month=month,
            year=year
        )


        balance = income - expenses


        if balance > 0:
            status = "positive"

        elif balance < 0:
            status = "negative"

        else:
            status = "neutral"

        return {

            "income": float(income),

            "expenses": float(expenses),

            "balance": float(balance),

            "status": status

        }