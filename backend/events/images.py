"""
Imagem (cartaz ou fotografia) de um evento, guardada no Cloudinary.

  POST   /api/events/<id>/image/   multipart, campo "image"   -> envia ou troca a imagem
  DELETE /api/events/<id>/image/                              -> remove a imagem

O servidor gratuito do Render apaga os ficheiros a cada deploy, por isso as imagens
vivem no Cloudinary. Aqui guardamos só o identificador (image_public_id).
Sem a variável CLOUDINARY_URL, as rotas respondem 503 com uma explicação.
"""
import os
import uuid

from django.conf import settings
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import MEMBER_MANAGER_ROLES, has_role

from .models import Event

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_BYTES = 8 * 1024 * 1024  # 8 MB


def cloudinary_ready():
    return bool(os.environ.get("CLOUDINARY_URL"))


def _cloudinary():
    """Importa o Cloudinary e garante que leu a CLOUDINARY_URL (mesmo que tenha sido
    importado antes de a variável existir)."""
    import cloudinary

    if not cloudinary.config().cloud_name:
        cloudinary.reset_config()
    return cloudinary


def folder():
    # Uma pasta por instalação, para várias paróquias poderem partilhar a mesma conta
    return f"{getattr(settings, 'CLOUDINARY_FOLDER', 'paroquia-digital')}/events"


def image_urls(public_id):
    """Endereços da imagem: grande (detalhe) e miniatura (lista). Comprimidas e no formato
    mais leve que o telemóvel aceitar (f_auto, q_auto)."""
    # Sem configuração (ex.: no computador sem a chave), a app mostra o evento sem imagem
    if not public_id or not cloudinary_ready():
        return None, None
    cloudinary = _cloudinary()

    large = cloudinary.CloudinaryImage(public_id).build_url(
        secure=True, transformation=[{"width": 1200, "crop": "limit", "quality": "auto", "fetch_format": "auto"}]
    )
    thumb = cloudinary.CloudinaryImage(public_id).build_url(
        secure=True,
        transformation=[{"width": 640, "height": 360, "crop": "fill", "gravity": "auto", "quality": "auto", "fetch_format": "auto"}],
    )
    return large, thumb


def destroy_image(public_id):
    """Apaga do Cloudinary. Uma falha aqui não deve impedir o resto da operação."""
    if not public_id or not cloudinary_ready():
        return
    try:
        _cloudinary()
        import cloudinary.uploader

        cloudinary.uploader.destroy(public_id, invalidate=True)
    except Exception:  # noqa: BLE001 — limpeza: registar e seguir
        import logging

        logging.getLogger(__name__).warning("Não foi possível apagar a imagem %s do Cloudinary", public_id)


class EventImageView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def check_manager(self, request):
        if not has_role(request.user, MEMBER_MANAGER_ROLES):
            return Response(
                {"detail": "Só a secretaria, o padre ou um administrador pode mudar a imagem do evento."},
                status=status.HTTP_403_FORBIDDEN,
            )
        if not cloudinary_ready():
            return Response(
                {"detail": "O envio de imagens ainda não está configurado no servidor."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        return None

    def post(self, request, pk):
        denied = self.check_manager(request)
        if denied:
            return denied
        event = get_object_or_404(Event, pk=pk)

        upload = request.FILES.get("image")
        if upload is None:
            return Response({"image": ["Escolha uma imagem."]}, status=status.HTTP_400_BAD_REQUEST)
        if upload.content_type not in ALLOWED_TYPES:
            return Response({"image": ["Use uma imagem JPG, PNG ou WebP."]}, status=status.HTTP_400_BAD_REQUEST)
        if upload.size > MAX_BYTES:
            return Response({"image": ["A imagem é grande demais (máximo 8 MB)."]}, status=status.HTTP_400_BAD_REQUEST)

        _cloudinary()
        import cloudinary.uploader

        try:
            result = cloudinary.uploader.upload(
                upload,
                folder=folder(),
                public_id=f"event_{event.pk}_{uuid.uuid4().hex[:8]}",
                resource_type="image",
                # Guarda no máximo 1600 px: chega para qualquer ecrã e poupa espaço
                transformation=[{"width": 1600, "height": 1600, "crop": "limit"}],
            )
        except Exception:  # noqa: BLE001
            return Response(
                {"detail": "Não foi possível enviar a imagem. Tente de novo daqui a pouco."},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        old = event.image_public_id
        event.image_public_id = result["public_id"]
        event.save(update_fields=["image_public_id"])
        destroy_image(old)

        large, thumb = image_urls(event.image_public_id)
        return Response({"image": large, "image_thumb": thumb}, status=status.HTTP_201_CREATED)

    def delete(self, request, pk):
        denied = self.check_manager(request)
        if denied:
            return denied
        event = get_object_or_404(Event, pk=pk)

        old = event.image_public_id
        event.image_public_id = ""
        event.save(update_fields=["image_public_id"])
        destroy_image(old)
        return Response(status=status.HTTP_204_NO_CONTENT)