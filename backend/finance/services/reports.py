from ..constants import MONTHS


from ..repositories.expense_repository import (
    ExpenseRepository
)


from ..repositories.contribution_repository import (
    ContributionRepository
)



class ReportService:



    expense_repository = ExpenseRepository()


    contribution_repository = ContributionRepository()



    @classmethod
    def monthly_evolution(
        cls
    ):


        income_data = (
            cls
            .contribution_repository
            .monthly_totals()
        )



        expense_data = (
            cls
            .expense_repository
            .monthly_totals()
        )



        result = {}



        # receitas

        for item in income_data:


            month = item["month"]


            result[month] = {

                "month":
                MONTHS.get(
                    month,
                    ""
                )[:3],


                "income":
                float(
                    item["total"]
                ),


                "expenses":
                0.0

            }



        # despesas

        for item in expense_data:


            month = item["month"]



            if month in result:


                result[month]["expenses"] = float(
                    item["total"]
                )


            else:


                result[month] = {


                    "month":
                    MONTHS.get(
                        month,
                        ""
                    )[:3],


                    "income":
                    0.0,


                    "expenses":
                    float(
                        item["total"]
                    )

                }



        # ordenar meses

        return [
            result[key]
            for key in sorted(
                result.keys()
            )
        ]