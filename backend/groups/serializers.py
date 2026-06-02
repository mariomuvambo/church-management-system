from rest_framework import serializers

from .models import (
    Group,
    GroupMember
)


class GroupSerializer(
    serializers.ModelSerializer
):

    member_count = serializers.SerializerMethodField()

    class Meta:
        model = Group
        fields = "__all__"

    def get_member_count(self, obj):
        return obj.members.count()


class GroupMemberSerializer(
    serializers.ModelSerializer
):

    member_name = serializers.CharField(
        source="member.full_name",
        read_only=True
    )

    group_name = serializers.CharField(
        source="group.name",
        read_only=True
    )

    class Meta:
        model = GroupMember
        fields = "__all__"