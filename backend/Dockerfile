FROM python:3.12-slim

# Logs aparecem logo, e o Python não cria ficheiros .pyc
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Junta o estilo do admin e das páginas numa só pasta, servida pelo whitenoise.
# Não precisa da base de dados nem dos segredos verdadeiros.
RUN SECRET_KEY=build-only DEBUG=False python manage.py collectstatic --noinput

EXPOSE 8000

# Produção: aplica as migrações e arranca o gunicorn na porta que o servidor indicar.
# (No computador, o docker-compose.yml substitui isto pelo runserver.)
CMD ["sh", "-c", "python manage.py migrate --noinput && gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers 2 --threads 4 --timeout 60 --access-logfile -"]