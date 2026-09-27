from rest_framework import serializers

from sacraments.models import Sacrament

from .models import Certificate

T = Certificate.CertificateType

# Certidão -> tipo de sacramento que tem de estar registado
SACRAMENT_FOR = {
    T.BAPTISM: "BAPTISM",
    T.COMMUNION: "COMMUNION",
    T.CONFIRMATION: "CONFIRMATION",
    T.MARRIAGE: "MARRIAGE",
}


class CertificateSerializer(serializers.ModelSerializer):

    member_name = serializers.CharField(source="member.full_name", read_only=True)
    member_code = serializers.CharField(source="member.member_code", read_only=True)
    certificate_type_display = serializers.CharField(source="get_certificate_type_display", read_only=True)
    issued_by_name = serializers.SerializerMethodField()
    sacrament_date = serializers.DateField(source="sacrament.date", read_only=True, default=None)
    verify_url = serializers.SerializerMethodField()

    class Meta:
        model = Certificate
        fields = [
            "id",
            "member",
            "member_name",
            "member_code",
            "certificate_type",
            "certificate_type_display",
            "sacrament",
            "sacrament_date",
            "verification_code",
            "verify_url",
            "issue_date",
            "observations",
            "generated",
            "issued_by",
            "issued_by_name",
            "created_at",
        ]
        # O registo do sacramento é escolhido pelo servidor, não pelo app
        read_only_fields = [
            "sacrament",
            "verification_code",
            "issue_date",
            "generated",
            "issued_by",
            "created_at",
        ]

    def get_verify_url(self, obj):
        from .pdf import verify_url
        return verify_url(obj)

    def get_issued_by_name(self, obj):
        u = obj.issued_by
        return (u.get_full_name() or u.email) if u else None

    def validate(self, attrs):
        member = attrs.get("member", getattr(self.instance, "member", None))
        ctype = attrs.get("certificate_type", getattr(self.instance, "certificate_type", None))

        if self.instance is not None and ("member" in attrs or "certificate_type" in attrs):
            raise serializers.ValidationError(
                {"detail": "Uma certidão emitida não muda de pessoa nem de tipo. Emita uma nova."}
            )

        if ctype == T.MEMBER:
            if not member.active:
                raise serializers.ValidationError(
                    {"member": "Este membro está inativo: não se pode declarar como membro."}
                )
            attrs["sacrament"] = None
            return attrs

        sacrament = (
            Sacrament.objects.filter(member=member, sacrament_type=SACRAMENT_FOR[ctype])
            .order_by("-date")
            .first()
        )
        if sacrament is None:
            label = T(ctype).label
            raise serializers.ValidationError({
                "certificate_type": (
                    f"Não há registo de {label} para {member.full_name}. "
                    "Registe primeiro o sacramento, com o livro, a folha e o número."
                )
            })
        attrs["sacrament"] = sacrament
        return attrs