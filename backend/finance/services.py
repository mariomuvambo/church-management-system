class FinanceDashboardService:

    def __init__(self, month=None, year=None):
        self.month = month
        self.year = year

    def build(self):

        return {
            "period": self._build_period(),
            "summary": self._build_summary(),
            "categories": self._build_categories(),
            "latest_expenses": self._build_latest_expenses(),
            "monthly_evolution": self._build_monthly_evolution(),
        }