from rest_framework import serializers

from .models import Sacrament


class SacramentSerializer(serializers.ModelSerializer):

    member_name = serializers.CharField(
        source="member.full_name",
        read_only=True
    )

    class Meta:
        model = Sacrament
        fields = "__all__"