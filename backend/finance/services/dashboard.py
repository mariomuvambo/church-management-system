from .summary import SummaryService
from .categories import CategoryService
from .expenses import ExpenseService
from .evolution import EvolutionService
from .charts import ChartService

from ..utils import get_period_label


class FinanceDashboardService:

    def __init__(
        self,
        month=None,
        year=None
    ):
        self.month = month
        self.year = year

    def build(self):

        return {

            "period": {

                "month": self.month,

                "year": self.year,

                "label": get_period_label(
                    self.month,
                    self.year
                )

            },

            "summary":

                SummaryService.build(
                    self.month,
                    self.year
                ),

            "categories":

                CategoryService.get_categories(
                    self.month,
                    self.year
                ),

            "latest_expenses":

                ExpenseService.latest(
                    self.month,
                    self.year
                ),

            "monthly_evolution":

                EvolutionService.build(
                    self.month,
                    self.year
                ),

            "charts":

                ChartService.build(
                    self.month,
                    self.year
                )

        }