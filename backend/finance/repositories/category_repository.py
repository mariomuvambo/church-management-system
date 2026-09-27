from ..models import (
    ExpenseCategory,
    Expense
)



class CategoryRepository:


    def get_categories(self):

        return (
            ExpenseCategory.objects
            .all()
        )



    def get_expenses_by_period(
        self,
        month=None,
        year=None
    ):


        queryset = (
            Expense.objects
            .select_related(
                "category"
            )
        )


        if month:

            queryset = queryset.filter(
                expense_date__month=month
            )


        if year:

            queryset = queryset.filter(
                expense_date__year=year
            )


        return queryset



    def exists_name(
        self,
        name,
        instance=None
    ):


        queryset = (
            ExpenseCategory.objects
            .filter(
                name__iexact=name
            )
        )


        if instance:

            queryset = queryset.exclude(
                id=instance.id
            )


        return queryset.exists()