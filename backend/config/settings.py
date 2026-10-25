"""
Definições do Django para a Paróquia Digital.

O mesmo ficheiro serve para desenvolvimento (Docker no computador) e produção
(Render + Neon). Tudo o que muda entre os dois, ou que é segredo, vem de
variáveis de ambiente. Em desenvolvimento, o docker-compose.yml define DEBUG=True.
"""

import os
import sys
from datetime import timedelta
from pathlib import Path

import dj_database_url
from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent


def env_bool(name, default=False):
    return os.environ.get(name, str(default)).strip().lower() in ("1", "true", "yes", "sim")


def env_list(name, default=""):
    return [x.strip() for x in os.environ.get(name, default).split(",") if x.strip()]


# ---------- Modo ----------
# Por segurança, sem variável é produção. O docker-compose.yml liga o DEBUG no computador.
DEBUG = env_bool("DEBUG", False)
TESTING = "test" in sys.argv


# ---------- Segredo ----------
SECRET_KEY = os.environ.get("SECRET_KEY")
if not SECRET_KEY:
    if DEBUG or TESTING:
        SECRET_KEY = "dev-only-insecure-key-nao-usar-em-producao"
    else:
        raise ImproperlyConfigured("Defina a variável SECRET_KEY no servidor.")


# ---------- Endereços ----------
# Endereço público do servidor: links dos emails, QR das certidões, PDFs
SITE_URL = os.environ.get("SITE_URL", "http://192.168.18.39:8000").rstrip("/")

ALLOWED_HOSTS = env_list("ALLOWED_HOSTS", "127.0.0.1,localhost")

# O Render diz sozinho qual é o endereço do serviço
RENDER_HOST = os.environ.get("RENDER_EXTERNAL_HOSTNAME")
if RENDER_HOST:
    ALLOWED_HOSTS.append(RENDER_HOST)

if DEBUG:
    # No computador: aceita o IP da rede local (muda quando se muda de Wi-Fi)
    ALLOWED_HOSTS.append("*")

# Formulários do admin enviados a partir do domínio público (HTTPS)
CSRF_TRUSTED_ORIGINS = env_list("CSRF_TRUSTED_ORIGINS")
if SITE_URL.startswith("https://"):
    CSRF_TRUSTED_ORIGINS.append(SITE_URL)
if RENDER_HOST:
    CSRF_TRUSTED_ORIGINS.append(f"https://{RENDER_HOST}")

# A app de telemóvel não precisa de CORS; só um site noutro domínio precisaria
CORS_ALLOW_ALL_ORIGINS = DEBUG
CORS_ALLOWED_ORIGINS = env_list("CORS_ALLOWED_ORIGINS")


# ---------- Aplicações ----------
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "accounts",
    "rest_framework",
    "rest_framework_simplejwt.token_blacklist",
    "members",
    "sacraments",
    "contributions",
    "events",
    "groups",
    "dashboard",
    "drf_spectacular",
    "finance",
    "certificates",
    "reports",
    "notifications",
    "corsheaders",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    # Serve os ficheiros estáticos (estilo do admin) sem precisar de outro servidor
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"
AUTH_USER_MODEL = "accounts.User"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]


# ---------- API ----------
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ("rest_framework_simplejwt.authentication.JWTAuthentication",),
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "DEFAULT_THROTTLE_RATES": {"auth_codes": "5/min"},
}

if DEBUG:
    # Só em desenvolvimento: testar a API no navegador com a sessão do admin
    REST_FRAMEWORK["DEFAULT_AUTHENTICATION_CLASSES"] = (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
        "rest_framework.authentication.SessionAuthentication",
    )
else:
    # Em produção, a API só responde em JSON (sem a página navegável do DRF)
    REST_FRAMEWORK["DEFAULT_RENDERER_CLASSES"] = ("rest_framework.renderers.JSONRenderer",)

SPECTACULAR_SETTINGS = {
    "TITLE": "Paróquia Digital API",
    "DESCRIPTION": "API para gestão paroquial",
    "VERSION": "1.0.0",
}

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(hours=1),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
}


# ---------- Base de dados ----------
# Produção: DATABASE_URL (Neon). Computador: as variáveis DB_* do docker-compose.
if os.environ.get("DATABASE_URL"):
    DATABASES = {
        "default": dj_database_url.parse(
            os.environ["DATABASE_URL"],
            conn_max_age=60,
            conn_health_checks=True,
        )
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "NAME": os.environ.get("DB_NAME", "church_management"),
            "USER": os.environ.get("DB_USER", "postgres"),
            "PASSWORD": os.environ.get("DB_PASSWORD", "postgres"),
            "HOST": os.environ.get("DB_HOST", "localhost"),
            "PORT": os.environ.get("DB_PORT", "5432"),
        }
    }

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"


# ---------- Senhas ----------
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

if TESTING:
    # Nos testes, um algoritmo rápido (os testes passam de minutos para segundos)
    PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]


# ---------- Língua e hora ----------
LANGUAGE_CODE = "pt-pt"  # admin e mensagens do Django em português
TIME_ZONE = "Africa/Maputo"
USE_I18N = True
USE_TZ = True


# ---------- Ficheiros estáticos ----------
STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {
        "BACKEND": (
            "whitenoise.storage.CompressedManifestStaticFilesStorage"
            if not DEBUG and not TESTING
            else "django.contrib.staticfiles.storage.StaticFilesStorage"
        )
    },
}


# ---------- Segurança em produção ----------
if not DEBUG:
    # O Render trata do HTTPS e avisa o Django por este cabeçalho
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    # Nos testes não: o cliente de testes usa http:// e receberia um 301 em todos os pedidos
    SECURE_SSL_REDIRECT = env_bool("SECURE_SSL_REDIRECT", True) and not TESTING
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_CONTENT_TYPE_NOSNIFF = True
    SECURE_REFERRER_POLICY = "same-origin"
    X_FRAME_OPTIONS = "DENY"
    # HSTS: o navegador passa a usar sempre HTTPS. Começa curto (1 hora);
    # quando o domínio definitivo estiver estável, pode subir para 1 ano.
    SECURE_HSTS_SECONDS = int(os.environ.get("SECURE_HSTS_SECONDS", "3600"))


# ---------- Email ----------
# Três modos, por ordem de preferência:
#   1. BREVO_API_KEY definida -> envia pela API do Brevo, por HTTPS (funciona no Render gratuito,
#      que bloqueia as portas SMTP 25, 465 e 587)
#   2. EMAIL_BACKEND definido -> o que lá estiver (ex.: SMTP do Gmail, no computador)
#   3. Nada definido -> os emails aparecem só nos logs (modo consola)
BREVO_API_KEY = os.environ.get("BREVO_API_KEY", "")
if BREVO_API_KEY:
    INSTALLED_APPS.append("anymail")
    EMAIL_BACKEND = "anymail.backends.brevo.EmailBackend"
    ANYMAIL = {"BREVO_API_KEY": BREVO_API_KEY}
else:
    EMAIL_BACKEND = os.environ.get("EMAIL_BACKEND", "django.core.mail.backends.console.EmailBackend")
EMAIL_HOST = os.environ.get("EMAIL_HOST", "")
EMAIL_PORT = int(os.environ.get("EMAIL_PORT", "587"))
EMAIL_HOST_USER = os.environ.get("EMAIL_HOST_USER", "")
EMAIL_HOST_PASSWORD = os.environ.get("EMAIL_HOST_PASSWORD", "")
EMAIL_USE_TLS = env_bool("EMAIL_USE_TLS", True)
EMAIL_TIMEOUT = 15
DEFAULT_FROM_EMAIL = os.environ.get("DEFAULT_FROM_EMAIL", "Paróquia Digital <noreply@paroquia.org>")
SERVER_EMAIL = DEFAULT_FROM_EMAIL


# ---------- Paróquia ----------
PARISH_NAME = os.environ.get("PARISH_NAME", "Paróquia Digital")

# ---------- Imagens (Cloudinary) ----------
# O Cloudinary lê a variável CLOUDINARY_URL sozinho. Esta é só a pasta onde as imagens ficam.
CLOUDINARY_FOLDER = os.environ.get("CLOUDINARY_FOLDER", "paroquia-digital")

# ---------- Login com Google ----------
# O "ID do cliente da Web" do Firebase/Google Cloud (termina em .apps.googleusercontent.com)
GOOGLE_WEB_CLIENT_ID = os.environ.get("GOOGLE_WEB_CLIENT_ID", "695593009014-qms8h3pkcg618rgeis74h7v893b1po2q.apps.googleusercontent.com")

# Tipos de notificação que também seguem por email
NOTIFICATION_EMAIL_KINDS = ["ANNOUNCEMENT", "SACRAMENT"]


# ---------- Registos (logs) ----------
# Os erros aparecem nos logs do Render, com o traceback completo
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {"console": {"class": "logging.StreamHandler"}},
    "root": {"handlers": ["console"], "level": "WARNING"},
    "loggers": {
        "django": {"handlers": ["console"], "level": os.environ.get("DJANGO_LOG_LEVEL", "INFO"), "propagate": False},
    },
}