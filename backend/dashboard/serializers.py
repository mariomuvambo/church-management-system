class GoalContributionSerializer(serializers.ModelSerializer):

    class Meta:
        model = GoalContribution
        fields = "__all__"


class FinancialGoalSerializer(serializers.ModelSerializer):

    progress = serializers.ReadOnlyField()

    contributions = GoalContributionSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = FinancialGoal
        fields = "__all__"


class DashboardGoalSerializer(serializers.ModelSerializer):

    progress = serializers.ReadOnlyField()

    class Meta:
        model = FinancialGoal
        fields = [
            "id",
            "title",
            "target_amount",
            "current_amount",
            "progress",
        ]