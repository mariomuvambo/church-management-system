from ..repositories.expense_repository import (
    ExpenseRepository
)



class ExpenseService:


    repository = ExpenseRepository()



    @classmethod
    def create_expense(
        cls,
        serializer,
        user
    ):

        return serializer.save(
            created_by=user
        )



    @classmethod
    def latest(
        cls,
        month=None,
        year=None
    ):


        expenses = (
            cls.repository
            .get_latest(
                month,
                year
            )
        )



        return [

            {

                "id":
                expense.id,


                "description":
                expense.description,


                "amount": float(expense.amount),



                "category": {

                    "id":
                    expense.category.id,


                    "name":
                    expense.category.name

                },


                "date":
                expense.expense_date.strftime(
                    "%d/%m/%Y"
                ),


                "created_by":
                expense.created_by.username

            }

            for expense in expenses

        ]