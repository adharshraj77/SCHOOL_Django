#!/bin/bash
set -e

echo "==> Running migrations..."
python manage.py migrate --noinput

echo "==> Checking if database needs seeding..."
python -c "
import django, os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()
from django.contrib.auth import get_user_model
User = get_user_model()
if User.objects.count() == 0:
    print('DATABASE_EMPTY')
else:
    print('DATABASE_HAS_DATA')
" | grep -q "DATABASE_EMPTY" && {
    echo "==> Seeding production data..."
    python seed_production.py
    echo "==> Seeding complete!"
} || {
    echo "==> Database already has data, skipping seed."
}

echo "==> Starting Gunicorn..."
exec gunicorn --bind 0.0.0.0:${PORT:-8000} --workers 2 --timeout 120 config.wsgi:application
