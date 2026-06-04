from rest_framework import serializers

from .models import Certificate


class CertificateSerializer(
    serializers.ModelSerializer
):

    member_name = serializers.CharField(
        source="member.full_name",
        read_only=True
    )

    class Meta:
        model = Certificate
        fields = "__all__"