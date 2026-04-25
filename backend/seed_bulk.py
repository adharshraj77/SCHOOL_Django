"""
Highly Optimized Dummy Data Seeder for EduCore (SQLite Friendly)
Run: python seed_bulk.py
"""
import os, sys, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
sys.path.insert(0, os.path.dirname(__file__))
django.setup()

import time
import random
from datetime import date, timedelta
from django.db import transaction
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import make_password
from django.utils import timezone

try:
    from apps.core.models import AcademicYear
    from apps.academics.models import Department, ClassGroup, Section, Subject, ClassSubject, Enrollment, TimetableSlot
    from apps.attendance.models import AttendanceSession, AttendanceRecord
    from apps.finance.models import FeeStructure, StudentFee, Payment
    from apps.payroll.models import EmployeeProfile, SalaryStructure, SalarySlip
except Exception as e:
    print(f"Failed to import models: {e}")
    sys.exit(1)

User = get_user_model()

print("🌟 Starting OPTIMIZED Database Population...")
t0 = time.time()

# 1. Clear Data / Constants
print("Dropping existing data...")
User.objects.all().delete()
AcademicYear.objects.all().delete()
Department.objects.all().delete()

# Pre-hashed password
DEFAULT_PASSWORD = make_password('educore123')

# 2. Setup Base Structures
ay = AcademicYear.objects.create(name='2025-26', start_date=date(2025,6,1), end_date=date(2026,5,31), is_current=True)

depts = {
    'Science': Department.objects.create(name='Science', code='SCI'),
    'Maths': Department.objects.create(name='Mathematics', code='MAT'),
    'Languages': Department.objects.create(name='Languages', code='LAN'),
    'Social': Department.objects.create(name='Social Studies', code='SOC'),
    'Admin': Department.objects.create(name='Administration', code='ADM'),
}

subjects_catalog = [
    ('English', 'ENG', 'Languages'), ('Mathematics', 'MATH', 'Maths'), 
    ('Science', 'SCI', 'Science'), ('Social Studies', 'SST', 'Social'),
    ('Computer Science', 'CS', 'Science')
]
sub_objs = [Subject.objects.create(name=n, code=c, department=depts[d]) for n,c,d in subjects_catalog]

# 3. Create Admin & Staff
print("👨‍🏫 Creating 1 Admin, 25 Teachers & 10 Non-teaching Staff...")
users_to_create = []

# Admin
users_to_create.append(User(email='admin@educore.dev', first_name='System', last_name='Admin', role='admin', is_active=True, password=DEFAULT_PASSWORD))

# Teachers
for i in range(1, 26):
    users_to_create.append(User(email=f'teacher{i}@educore.dev', first_name='Teacher', last_name=f'0{i}', role='teacher', is_active=True, password=DEFAULT_PASSWORD))

# Staff
for i in range(1, 11):
    users_to_create.append(User(email=f'staff{i}@educore.dev', first_name='Staff', last_name=f'0{i}', role='admin', is_active=True, password=DEFAULT_PASSWORD))

User.objects.bulk_create(users_to_create)

# Retrieve created users for foreign key assignment
admin_user = User.objects.get(email='admin@educore.dev')
db_teachers = list(User.objects.filter(role='teacher').order_by('id'))
db_staff = list(User.objects.filter(email__startswith='staff').order_by('id'))

# 4. Create Employee Profiles and Salary Structures
print("💳 Generating Payroll (Profiles & Salaries)...")
profiles = []
for i, t in enumerate(db_teachers):
    profiles.append(EmployeeProfile(user=t, employee_id=f'T-{1000+i}', department=depts[random.choice(['Science', 'Maths'])], designation='Teacher', date_of_joining=date(2023, 6, 1)))

for i, s in enumerate(db_staff):
    profiles.append(EmployeeProfile(user=s, employee_id=f'A-{1000+i}', department=depts['Admin'], designation='Staff', date_of_joining=date(2023, 6, 1)))

EmployeeProfile.objects.bulk_create(profiles)

# Salary Structures
salaries = []
for p in EmployeeProfile.objects.all():
    base = 45000 if 'T-' in p.employee_id else 30000
    salaries.append(SalaryStructure(employee=p, basic_salary=base, hra=base*0.2, da=base*0.1, pf_deduction=2000, tax_deduction=500))

SalaryStructure.objects.bulk_create(salaries)

# Salary Slips for previously generated staff
slips = []
for ss in SalaryStructure.objects.all():
    slips.append(SalarySlip(
        employee=ss.employee, month=3, year=2026,
        gross_amount=ss.gross_salary, deductions=ss.total_deductions, net_amount=ss.net_salary, status='paid', paid_at=timezone.now()
    ))
SalarySlip.objects.bulk_create(slips)

# 5. Create Academics & Students
print("🏫 Generating 12 Classes, 2 Sections each, 25 Students each (600 Total)...")
class_names = ['LKG', 'UKG', '1st Grade', '2nd Grade', '3rd Grade', '4th Grade', '5th Grade', '6th Grade', '7th Grade', '8th Grade', '9th Grade', '10th Grade']

classes = []
for idx, cname in enumerate(class_names):
    classes.append(ClassGroup(
        name=cname, numeric_level=idx, academic_year=ay, 
        department=depts['Admin'], class_teacher=db_teachers[idx*2 % len(db_teachers)]
    ))
ClassGroup.objects.bulk_create(classes)
db_classes = ClassGroup.objects.all().order_by('numeric_level')

sections = []
for cg in db_classes:
    sections.append(Section(class_group=cg, name='A', room_number=f'{cg.numeric_level}A'))
    sections.append(Section(class_group=cg, name='B', room_number=f'{cg.numeric_level}B'))
Section.objects.bulk_create(sections)
db_sections = Section.objects.all()

# Fee Structures
fee_structs = []
for idx, cg in enumerate(db_classes):
    fee_structs.append(FeeStructure(
        name=f'Tuition {cg.name}', category='tuition', class_group=cg, academic_year=ay, 
        amount=40000 + (idx*1000), due_date=date(2026,3,31), description=f'{cg.name} Base Tuition Fee'
    ))
FeeStructure.objects.bulk_create(fee_structs)
db_fee_structs = FeeStructure.objects.all()

# Students
students_to_create = []
student_counter = 1
for _ in range(600):
    # Fix the primary key ID collision for users using the pre-computed max ID
    students_to_create.append(User(
        email=f'student{student_counter}@educore.dev', first_name='Student', last_name=f'{student_counter}', 
        role='student', is_active=True, password=DEFAULT_PASSWORD
    ))
    student_counter += 1

User.objects.bulk_create(students_to_create)
db_students = list(User.objects.filter(role='student').order_by('id'))

# Enrollments & Fees
enrollments = []
student_fees = []

s_idx = 0
for sec in db_sections:
    # 25 students per section
    cg = sec.class_group
    fs = db_fee_structs.get(class_group=cg)
    for _ in range(25):
        if s_idx >= len(db_students): break
        stu = db_students[s_idx]
        enrollments.append(Enrollment(student=stu, class_group=cg, section=sec, roll_number=f'{cg.name[:3]}-{sec.name}-{s_idx:03d}'))
        status = 'paid' if random.random() > 0.3 else 'pending'
        paid_amt = fs.amount if status == 'paid' else 0
        student_fees.append(StudentFee(student=stu, fee_structure=fs, net_amount=fs.amount, paid_amount=paid_amt, status=status))
        s_idx += 1

Enrollment.objects.bulk_create(enrollments)
StudentFee.objects.bulk_create(student_fees)

import uuid
db_student_fees = StudentFee.objects.filter(status='paid')
payments = [Payment(student_fee=sf, amount=sf.net_amount, method='online', transaction_id=f'TXN{uuid.uuid4().hex[:8]}') for sf in db_student_fees]
Payment.objects.bulk_create(payments)

# 6. Assign Timetable
print("📅 Building Timetable Slots & Class Subjects...")
class_subjects = []
for cg in db_classes:
    for subj in sub_objs:
        class_subjects.append(ClassSubject(class_group=cg, subject=subj, teacher=random.choice(db_teachers)))
ClassSubject.objects.bulk_create(class_subjects)
db_class_subjects = ClassSubject.objects.all()

slots = []
for sec in db_sections:
    cg_subjects = [cs for cs in db_class_subjects if cs.class_group_id == sec.class_group_id]
    for day in range(1, 6): # Mon-Fri
        for p in range(len(cg_subjects)):
            cs = cg_subjects[p]
            slots.append(TimetableSlot(
                class_subject=cs, section=sec, day=day, period_number=p+1,
                start_time=f'{8+p}:00:00', end_time=f'{9+p}:00:00', room=sec.room_number
            ))

TimetableSlot.objects.bulk_create(slots)

t1 = time.time()
print(f"\n🎉 MEGA OPTIMIZED SEED COMPLETED in {t1 - t0:.2f} seconds!")
print(f"Total Users: {User.objects.count()}")
print(f"Total Students: {len(db_students)}")
print(f"Total Staff: {len(db_teachers) + len(db_staff)}")
print(f"Demo Logins (Password: educore123):")
print(f"  Admin: admin@educore.dev")
print(f"  Teacher: teacher1@educore.dev")
print(f"  Student: student1@educore.dev")
