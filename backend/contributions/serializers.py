from rest_framework import serializers

from .models import (
    Contribution,
    ContributionCategory
)


class ContributionCategorySerializer(
    serializers.ModelSerializer
):

    class Meta:
        model = ContributionCategory
        fields = "__all__"


class ContributionSerializer(
    serializers.ModelSerializer
):

    member_name = serializers.CharField(
        source="member.full_name",
        read_only=True
    )

    category_name = serializers.CharField(
        source="category.name",
        read_only=True
    )

    class Meta:
        model = Contribution
        fields = "__all__"