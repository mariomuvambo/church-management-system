from ..repositories.category_repository import (
    CategoryRepository
)


from ..utils import percentage

from django.db.models import Sum



class CategoryService:


    repository = CategoryRepository()



    @classmethod
    def get_categories(
        cls,
        month=None,
        year=None
    ):


        expenses = (
            cls.repository
            .get_expenses_by_period(
                month,
                year
            )
        )


        total = (
            expenses
            .aggregate(
                total=Sum("amount")
            )
            .get("total")
            or 0
        )



        categories = (
            expenses
            .values(
                "category__id",
                "category__name"
            )
            .annotate(
                amount=Sum("amount")
            )
            .order_by(
                "-amount"
            )
        )



        result = []


        for item in categories:


            result.append({

                "id":
                item["category__id"],


                "name":
                item["category__name"],


                "amount":float(item["amount"]),


                "percentage":
                percentage(
                    item["amount"],
                    total
                )

            })


        return result