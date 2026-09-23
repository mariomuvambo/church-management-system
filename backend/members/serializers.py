from rest_framework import serializers
from .models import Member, Family


class FamilySerializer(serializers.ModelSerializer):

    class Meta:
        model = Family
        fields = "__all__"


class MemberSerializer(serializers.ModelSerializer):

    family_name = serializers.CharField(
        source="family.family_name",
        read_only=True
    )

    full_name = serializers.CharField(
        read_only=True
    )

    user_email = serializers.EmailField(
        source="user.email",
        read_only=True
    )

    user_role = serializers.CharField(
        source="user.role",
        read_only=True
    )

    class Meta:
        model = Member
        fields = [
            "id",
            "member_code",
            "user",
            "user_email",
            "user_role",
            "first_name",
            "last_name",
            "full_name",
            "gender",
            "birth_date",
            "marital_status",
            "phone",
            "email",
            "profession",
            "address",
            "family",
            "family_name",
            "active",
            "notes",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "member_code",
            "user",
            "user_email",
            "user_role",
            "full_name",
            "family_name",
            "created_at",
            "updated_at",
        ]