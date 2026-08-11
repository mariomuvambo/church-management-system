from ..repositories.expense_repository import (
    ExpenseRepository
)

from ..repositories.contribution_repository import (
    ContributionRepository
)



class EvolutionService:


    expense_repository = ExpenseRepository()

    contribution_repository = ContributionRepository()



    @classmethod
    def build(
        cls,
        month=None,
        year=None
    ):

        expenses = cls.expense_repository.monthly_totals(
            month=month,
            year=year
        )

        incomes = cls.contribution_repository.monthly_totals(
            month=month,
            year=year
        )

        data = {}


        for item in incomes:

            month = item["month"]

            data[month] = {

                "month": month,

                "income": float(item["total"]),

                "expenses": 0

            }


        for item in expenses:

            month = item["month"]


            if month not in data:

                data[month] = {

                    "month": month,

                    "income": 0,

                    "expenses": float(item["total"])

                }

            else:

                data[month]["expenses"] = float(item["total"])



        return list(
            data.values()
        )