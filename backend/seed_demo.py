"""
Comprehensive seed script for EduCore — creates rich demo data
Run: python seed_demo.py
"""
import os, sys, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
sys.path.insert(0, os.path.dirname(__file__))
django.setup()

from django.utils import timezone
from django.contrib.auth import get_user_model
from datetime import datetime, timedelta, date
import random

User = get_user_model()

# ── Helpers ──────────────────────────────────────────────────────────────────
def create_user(email, first, last, role, password='educore123'):
    u, created = User.objects.get_or_create(email=email, defaults=dict(
        first_name=first, last_name=last, role=role, is_active=True,
    ))
    if created:
        u.set_password(password)
        u.save()
        print(f"  ✅ {role}: {first} {last} <{email}>")
    return u

# ── Users ────────────────────────────────────────────────────────────────────
print("\n👤 Checking users…")
admin = create_user('admin@educore.dev', 'System', 'Admin', 'admin', 'admin123')

teachers = [
    create_user('priya@educore.dev',   'Priya',   'Sharma',   'teacher', 'teacher123'),
    create_user('rajesh@educore.dev',  'Rajesh',  'Kumar',    'teacher', 'teacher123'),
    create_user('ananya@educore.dev',  'Ananya',  'Patel',    'teacher', 'teacher123'),
]

student_names = [
    ('Aarav','Shah'),('Priya','Nair'),('Riya','Singh'),('Karan','Mehta'),('Ananya','Iyer')
]
students = []
for i,(fn,ln) in enumerate(student_names):
    s = create_user(f'student{i+1}@educore.dev', fn, ln, 'student', 'student123')
    students.append(s)

# ── Academics ────────────────────────────────────────────────────────────────
ay = None
try:
    from apps.core.models import AcademicYear
    from apps.academics.models import (
        Department, ClassGroup, Section, Subject, ClassSubject, Enrollment, TimetableSlot
    )
    print("\n📚 Creating academic structure…")

    ay, _ = AcademicYear.objects.get_or_create(
        name='2025-26', defaults=dict(start_date=date(2025,6,1), end_date=date(2026,5,31), is_current=True)
    )

    depts = {}
    for name in ['Science','Commerce']:
        d, _ = Department.objects.get_or_create(code=name[:3].upper(), defaults=dict(name=name, head=admin))
        depts[name] = d

    classes = {}
    for name, dept_key in [('Grade 11 Science','Science'),('Grade 11 Commerce','Commerce')]:
        c, _ = ClassGroup.objects.get_or_create(name=name, academic_year=ay, defaults=dict(department=depts[dept_key], numeric_level=11, class_teacher=teachers[0]))
        classes[name] = c

    sections = {}
    for cg_name, c in classes.items():
        s, _ = Section.objects.get_or_create(class_group=c, name='A')
        sections[cg_name] = s

    subjects = {}
    for name, code, dept_key in [('Mathematics','MATH101','Science'), ('Physics','PHY101','Science'), ('Accountancy','ACC101','Commerce')]:
        s, _ = Subject.objects.get_or_create(code=code, defaults=dict(name=name, department=depts[dept_key]))
        subjects[code] = s

    # Enroll students
    for i, student in enumerate(students):
        cg_name = list(classes.keys())[i % len(classes)]
        Enrollment.objects.get_or_create(student=student, class_group=classes[cg_name], defaults=dict(section=sections[cg_name], is_active=True))

    # Class subjects
    cs_objs = []
    for cg_name, subj_code in [('Grade 11 Science','MATH101'), ('Grade 11 Science','PHY101'), ('Grade 11 Commerce','ACC101')]:
        cs, _ = ClassSubject.objects.get_or_create(class_group=classes[cg_name], subject=subjects[subj_code], defaults=dict(teacher=teachers[0]))
        cs_objs.append(cs)

    print("  ✅ Academic structure created")
except Exception as e:
    print(f"  ⚠ Academics: {e}")

# ── Attendance ────────────────────────────────────────────────────────────────
try:
    from apps.attendance.models import AttendanceSession, AttendanceRecord
    from apps.academics.models import ClassSubject, Section
    print("\n✅ Creating attendance data…")
    cs = ClassSubject.objects.first()
    sec = Section.objects.first()
    if cs and sec:
        for i in range(5):
            d = date.today() - timedelta(days=i)
            session, _ = AttendanceSession.objects.get_or_create(
                class_subject=cs, section=sec, date=d, period_number=1,
                defaults=dict(marked_by=teachers[0], status='closed')
            )
            for student in students:
                AttendanceRecord.objects.get_or_create(session=session, student=student, defaults=dict(status=random.choice(['present','present','present','absent'])))
        print("  ✅ Attendance sessions created")
except Exception as e:
    print(f"  ⚠ Attendance: {e}")

# ── Finance ───────────────────────────────────────────────────────────────────
try:
    from apps.finance.models import FeeStructure, StudentFee, Payment
    from apps.academics.models import ClassGroup
    print("\n💳 Creating finance data…")
    if ay:
        cg = ClassGroup.objects.first()
        if cg:
            fee_struct, _ = FeeStructure.objects.get_or_create(
                name='Annual Tuition 2025-26', class_group=cg, academic_year=ay, amount=60000, due_date=date(2026,3,31),
                defaults=dict(description='Full year tuition fee')
            )
            for student in students[:3]:
                stu_fee, _ = StudentFee.objects.get_or_create(
                    student=student, fee_structure=fee_struct,
                    defaults=dict(net_amount=60000, paid_amount=60000, status='paid')
                )
                if not Payment.objects.filter(student_fee=stu_fee).exists():
                    Payment.objects.create(student_fee=stu_fee, amount=60000, method='online', transaction_id=f'TXN{random.randint(1000,9999)}')
            print("  ✅ Finance data created")
except Exception as e:
    import traceback
    traceback.print_exc()
    print(f"  ⚠ Finance: {e}")

# ── Exams ─────────────────────────────────────────────────────────────────────
try:
    from apps.exams.models import ExamType, Exam, ExamSchedule, Mark
    from apps.academics.models import ClassSubject
    print("\n📋 Creating exam data…")
    if ay:
        exam_type, _ = ExamType.objects.get_or_create(name='Mid-Term', defaults=dict(description='Mid semester examination'))
        exam, _ = Exam.objects.get_or_create(
            title='Mid-Term Examination 2025-26', academic_year=ay,
            defaults=dict(exam_type=exam_type, start_date=date(2026,4,10), end_date=date(2026,4,20), is_published=True)
        )
        cs = ClassSubject.objects.first()
        if cs:
            schedule, _ = ExamSchedule.objects.get_or_create(
                exam=exam, class_subject=cs, date=date(2026,4,10),
                defaults=dict(start_time='10:00', end_time='13:00', max_marks=100, pass_marks=40)
            )
            for student in students[:3]:
                m = random.randint(45, 95)
                Mark.objects.get_or_create(exam_schedule=schedule, student=student, defaults=dict(marks_obtained=m, grade='A' if m>80 else 'B'))
        print("  ✅ Exam structure created")
except Exception as e:
    print(f"  ⚠ Exams: {e}")

# ── Announcements & Events ────────────────────────────────────────────────────
try:
    from apps.communication.models import Announcement, Event
    print("\n📢 Creating announcements & events…")
    Announcement.objects.get_or_create(
        title='Mid-Term Exams Start',
        defaults=dict(content='Get ready for exams!', author=admin, target='all', is_published=True)
    )
    Event.objects.get_or_create(
        title='Annual Sports Day',
        defaults=dict(description='Celebrate campus athletics!', start_datetime=timezone.now() + timedelta(days=10), end_datetime=timezone.now() + timedelta(days=10, hours=5), organizer=admin)
    )
    print("  ✅ Announcements & events created")
except Exception as e:
    print(f"  ⚠ Communication: {e}")
