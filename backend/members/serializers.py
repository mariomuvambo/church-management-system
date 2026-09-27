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
    
    access_status = serializers.SerializerMethodField()

    def get_access_status(self, obj):
        if not obj.user_id:
            return "none"
        if not obj.user.is_active:
            return "disabled"
        return "active" if obj.user.has_usable_password() else "pending"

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
            "access_status",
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