from rest_framework import serializers
from .models import Member, Family
from sacraments.serializers import (
    SacramentSummarySerializer
)


class FamilySerializer(serializers.ModelSerializer):

    class Meta:
        model = Family
        fields = "__all__"


class MemberSerializer(serializers.ModelSerializer):

    family_name = serializers.CharField(
        source="family.family_name",
        read_only=True
    )
    
    sacraments = SacramentSummarySerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = Member
        fields = "__all__"

   