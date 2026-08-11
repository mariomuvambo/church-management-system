from .evolution import EvolutionService
from .categories import CategoryService
from .goals import GoalService


class ChartService:

    @classmethod
    def build(
        cls,
        month=None,
        year=None
    ):

        return {

            "income_vs_expense":
                EvolutionService.build(
                    month,
                    year
                ),

            "expense_by_category":
                CategoryService.get_categories(
                    month,
                    year
                ),

            "goals_progress":
                GoalService.progress()

        }