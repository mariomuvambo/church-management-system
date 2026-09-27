from rest_framework import serializers

from ..models import ExpenseCategory
from ..repositories.category_repository import (
    CategoryRepository
)

class ExpenseCategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = ExpenseCategory
        fields = "__all__"

    def validate_name(self, value):

        repository = CategoryRepository()

        exists = CategoryRepository().exists_name(
            value,
            self.instance
        )

        if exists:
            raise serializers.ValidationError(
                "Já existe uma categoria com esse nome."
            )

        return value