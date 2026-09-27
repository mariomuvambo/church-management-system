from ..constants import MONTHS

from ..repositories.expense_repository import (
    ExpenseRepository
)

from ..repositories.contribution_repository import (
    ContributionRepository
)

from ..repositories.report_repository import (
    ReportRepository
)


class ReportService:

    expense_repository = ExpenseRepository()

    contribution_repository = ContributionRepository()

    report_repository = ReportRepository()

    @classmethod
    def build(
        cls,
        start_date=None,
        end_date=None
    ):

        income = (
            cls.report_repository
            .get_total_income(
                start_date,
                end_date
            )
        )

        expenses = (
            cls.report_repository
            .get_total_expenses(
                start_date,
                end_date
            )
        )

        balance = income - expenses

        return {

            "summary": {

                "income": float(income),

                "expenses": float(expenses),

                "balance": float(balance)

            },

           "monthly_evolution":
                cls.monthly_evolution(
                    start_date,
                    end_date
                )

        }

    @classmethod
    def monthly_evolution(
        cls,
        start_date=None,
        end_date=None
    ):

        income_data = (
            cls
            .contribution_repository
            .monthly_totals(
                start_date,
                end_date
            )
        )

        expense_data = (
            cls
            .expense_repository
            .monthly_totals(
                start_date,
                end_date
            )
        )

        result = {}

        # Receitas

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

        # Despesas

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

        # Ordenar meses

        return [
            result[key]
            for key in sorted(
                result.keys()
            )
        ]

    @classmethod
    def details(
        cls,
        start_date=None,
        end_date=None
    ):

        return {
            "income": cls.report_repository.get_income_details(
                start_date,
                end_date
            ),
            "expenses": cls.report_repository.get_expense_details(
                start_date,
                end_date
            ),
            "income_by_category": cls.category_totals(
                cls.report_repository.get_income_by_category(
                    start_date,
                    end_date
                )
            ),
            "expenses_by_category": cls.category_totals(
                cls.report_repository.get_expenses_by_category(
                    start_date,
                    end_date
                )
            )
        }

    @staticmethod
    def category_totals(items):

        return [
            {
                "category": item["category__name"],
                "total": float(item["total"]),
                "transactions": item["transactions"]
            }
            for item in items
        ]
