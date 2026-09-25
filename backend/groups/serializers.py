from rest_framework import serializers

from .models import Group, GroupMember


class GroupSerializer(serializers.ModelSerializer):

    # Calculados na consulta (annotate / prefetch), sem uma query por grupo
    member_count = serializers.IntegerField(read_only=True, default=0)
    leaders = serializers.SerializerMethodField()
    my_membership = serializers.SerializerMethodField()

    class Meta:
        model = Group
        fields = [
            "id",
            "name",
            "description",
            "meeting_info",
            "active",
            "member_count",
            "leaders",
            "my_membership",
            "created_by",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_by", "created_at", "updated_at"]
        # O unique do modelo daria uma mensagem em inglês: validamos à mão
        extra_kwargs = {"name": {"validators": []}}

    def get_leaders(self, obj):
        rows = getattr(obj, "leader_rows", None)
        if rows is None:
            rows = obj.members.filter(leadership=True).select_related("member")
        return [{"id": r.member_id, "name": r.member.full_name} for r in rows]

    def get_my_membership(self, obj):
        mid = getattr(obj, "my_membership_id", None)
        if mid is None:
            return None
        return {"id": mid, "leadership": bool(getattr(obj, "my_leadership", False))}

    def validate_name(self, value):
        value = (value or "").strip()
        if not value:
            raise serializers.ValidationError("Indique o nome do grupo.")
        others = Group.objects.filter(name__iexact=value)
        if self.instance is not None:
            others = others.exclude(pk=self.instance.pk)
        if others.exists():
            raise serializers.ValidationError("Já existe um grupo com este nome.")
        return value


class GroupMemberSerializer(serializers.ModelSerializer):

    member_name = serializers.CharField(source="member.full_name", read_only=True)
    member_code = serializers.CharField(source="member.member_code", read_only=True)
    group_name = serializers.CharField(source="group.name", read_only=True)

    class Meta:
        model = GroupMember
        fields = [
            "id",
            "group",
            "group_name",
            "member",
            "member_name",
            "member_code",
            "leadership",
            "joined_at",
        ]
        read_only_fields = ["joined_at"]
        validators = []  # mensagem de duplicado em português, abaixo

    def validate(self, attrs):
        if self.instance is None:
            group, member = attrs.get("group"), attrs.get("member")
            if group and member:
                if GroupMember.objects.filter(group=group, member=member).exists():
                    raise serializers.ValidationError(
                        {"member": f"{member.full_name} já pertence a este grupo."}
                    )
                if not member.active:
                    raise serializers.ValidationError(
                        {"member": "Este membro está inativo. Reative-o antes de o adicionar."}
                    )
                if not group.active:
                    raise serializers.ValidationError(
                        {"group": "Este grupo está inativo."}
                    )
        return attrs