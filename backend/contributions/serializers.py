from django.utils import timezone
from rest_framework import serializers

from .models import Contribution, ContributionCategory


class ContributionCategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = ContributionCategory
        fields = ["id", "name", "description", "active", "created_at"]
        read_only_fields = ["created_at"]
        extra_kwargs = {"name": {"validators": []}}

    def validate_name(self, value):
        value = (value or "").strip()
        if not value:
            raise serializers.ValidationError("Indique o nome da categoria.")
        others = ContributionCategory.objects.filter(name__iexact=value)
        if self.instance is not None:
            others = others.exclude(pk=self.instance.pk)
        if others.exists():
            raise serializers.ValidationError("Já existe uma categoria com este nome.")
        return value


class ContributionSerializer(serializers.ModelSerializer):

    member_name = serializers.CharField(source="member.full_name", read_only=True)
    member_code = serializers.CharField(source="member.member_code", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)
    payment_method_display = serializers.CharField(source="get_payment_method_display", read_only=True)
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = Contribution
        fields = [
            "id",
            "receipt_number",
            "member",
            "member_name",
            "member_code",
            "category",
            "category_name",
            "amount",
            "contribution_date",
            "payment_method",
            "payment_method_display",
            "notes",
            "created_by",
            "created_by_name",
            "created_at",
        ]
        # O número do recibo é do sistema: nunca vem do app
        read_only_fields = ["receipt_number", "created_by", "created_at"]

    def get_created_by_name(self, obj):
        u = obj.created_by
        return (u.get_full_name() or u.email) if u else None

    def validate_amount(self, value):
        if value is None or value <= 0:
            raise serializers.ValidationError("O valor tem de ser maior que zero.")
        return value

    def validate_contribution_date(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError("A data não pode ser no futuro.")
        return value

    def validate_category(self, value):
        # Uma categoria inativa não aceita contribuições novas (as antigas mantêm-se)
        if not value.active and (self.instance is None or self.instance.category_id != value.pk):
            raise serializers.ValidationError("Esta categoria está inativa.")
        return value