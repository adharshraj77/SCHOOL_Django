import os, sys, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
sys.path.insert(0, os.path.dirname(__file__))
django.setup()

from django.contrib.auth import get_user_model
User = get_user_model()

print("Generating essential demo users...")
def create_user(email, first, last, role):
    u, c = User.objects.get_or_create(email=email, defaults={'first_name':first, 'last_name':last, 'role':role, 'is_active':True})
    if c:
        u.set_password('educore123')
        u.save()
    return u

create_user('admin@educore.dev', 'System', 'Admin', 'admin')
create_user('priya@educore.dev', 'Priya', 'Teacher', 'teacher')
create_user('student1@educore.dev', 'Demo', 'Student', 'student')

print("✅ Demo users created successfully! You can login now.")
