from django.utils import timezone
from rest_framework import serializers

from .models import Sacrament

T = Sacrament.SacramentType

# Sacramentos que só se recebem uma vez na vida
ONCE_IN_A_LIFETIME = {T.BAPTISM, T.COMMUNION, T.CONFIRMATION}


class SacramentSerializer(serializers.ModelSerializer):

    member_name = serializers.CharField(source="member.full_name", read_only=True)
    member_code = serializers.CharField(source="member.member_code", read_only=True)
    sacrament_type_display = serializers.CharField(
        source="get_sacrament_type_display", read_only=True
    )
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = Sacrament
        fields = [
            "id",
            "member",
            "member_name",
            "member_code",
            "sacrament_type",
            "sacrament_type_display",
            "date",
            "celebrant",
            "book",
            "page",
            "number",
            "observations",
            "created_by",
            "created_by_name",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_by", "created_at", "updated_at"]

    def get_created_by_name(self, obj):
        user = obj.created_by
        if user is None:
            return None
        return user.get_full_name() or user.email

    def validate_date(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError("A data não pode ser no futuro.")
        return value

    def validate_celebrant(self, value):
        value = (value or "").strip()
        if not value:
            raise serializers.ValidationError("Indique o nome do celebrante.")
        return value

    def validate(self, attrs):
        # Na edição, os campos não enviados vêm do registo atual
        def current(field):
            if field in attrs:
                return attrs[field]
            return getattr(self.instance, field, None)

        member = current("member")
        stype = current("sacrament_type")
        date = current("date")

        others = Sacrament.objects.all()
        if self.instance is not None:
            others = others.exclude(pk=self.instance.pk)

        # 1. Sacramentos que só se recebem uma vez
        if member and stype in ONCE_IN_A_LIFETIME:
            if others.filter(member=member, sacrament_type=stype).exists():
                label = T(stype).label
                raise serializers.ValidationError({
                    "sacrament_type": (
                        f"{member.full_name} já tem {label} registado. "
                        "Este sacramento só se recebe uma vez."
                    )
                })

        # 2. Não pode ser antes do nascimento
        if member and date and member.birth_date and date < member.birth_date:
            raise serializers.ValidationError({
                "date": "A data é anterior ao nascimento do membro."
            })

        # 3. Livro + folha + número identificam o registo oficial
        book, page, number = current("book"), current("page"), current("number")
        if book and page and number:
            duplicate = others.filter(
                sacrament_type=stype, book=book, page=page, number=number
            ).exists()
            if duplicate:
                raise serializers.ValidationError({
                    "number": "Já existe um registo com este livro, folha e número."
                })

        return attrs