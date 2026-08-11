from rest_framework import serializers

from ..models import (
    FinancialGoal,
    GoalContribution
)



class GoalContributionSerializer(
    serializers.ModelSerializer
):

    class Meta:
        model = GoalContribution
        fields = "__all__"




class FinancialGoalSerializer(serializers.ModelSerializer):

    progress = serializers.SerializerMethodField()

    created_by_name = serializers.CharField(
        source="created_by.username",
        read_only=True
    )

    contributions = GoalContributionSerializer(
        many=True,
        read_only=True
    )


    class Meta:

        model = FinancialGoal

        fields = [
            "id",
            "title",
            "target_amount",
            "current_amount",
            "deadline",
            "active",
            "created_at",
            "created_by",
            "created_by_name",
            "progress",
            "contributions",
        ]


    def get_progress(self, obj):

        if obj.target_amount == 0:
            return 0


        progress = (
            obj.current_amount /
            obj.target_amount
        ) * 100


        return min(
            round(progress, 2),
            100
        )