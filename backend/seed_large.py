"""
Massive Seed Script for EduCore
Populates LKG to 10th Class (2 Sections each) with Students, Staff, Timetables, and Payroll.
Run: python seed_large.py
"""
import os, sys, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
sys.path.insert(0, os.path.dirname(__file__))
django.setup()

from django.utils import timezone
from django.db import transaction
from django.contrib.auth import get_user_model
from datetime import datetime, timedelta, date
import random

User = get_user_model()

print("🌟 Starting massive database population...")

try:
    from apps.core.models import AcademicYear
    from apps.academics.models import Department, ClassGroup, Section, Subject, ClassSubject, Enrollment, TimetableSlot
    from apps.attendance.models import AttendanceSession, AttendanceRecord
    from apps.finance.models import FeeStructure, StudentFee, Payment
    from apps.payroll.models import EmployeeProfile, SalaryStructure, SalarySlip
except Exception as e:
    print(f"Failed to import models: {e}")
    sys.exit(1)

# 1. Clear Data / Setup Constants
print("Dropping existing data...")
User.objects.all().delete()
AcademicYear.objects.all().delete()
Department.objects.all().delete()

# 2. Staff Generation
def create_user(email, first, last, role):
    u = User(email=email, first_name=first, last_name=last, role=role, is_active=True)
    u.set_password('educore123')
    u.save()
    return u

admin_user = create_user('admin@educore.dev', 'System', 'Admin', 'admin')

print("👨‍🏫 Generating 25 Teachers & 10 Non-teaching Staff...")
depts = {
    'Science': Department.objects.create(name='Science', code='SCI'),
    'Maths': Department.objects.create(name='Mathematics', code='MAT'),
    'Languages': Department.objects.create(name='Languages', code='LAN'),
    'Social': Department.objects.create(name='Social Studies', code='SOC'),
    'Admin': Department.objects.create(name='Administration', code='ADM'),
}

teachers = []
for i in range(1, 26):
    t = create_user(f'teacher{i}@educore.dev', 'Teacher', f'0{i}', 'teacher')
    teachers.append(t)
    profile = EmployeeProfile.objects.create(
        user=t, employee_id=f'T-{1000+i}', department=depts[random.choice(['Science', 'Maths', 'Languages', 'Social'])],
        designation='Senior Teacher' if i % 5 == 0 else 'Teacher', date_of_joining=date(2023, 6, 1)
    )
    # Payroll for Teacher
    SalaryStructure.objects.create(
        employee=profile, basic_salary=45000, hra=9000, da=4500, pf_deduction=5400, tax_deduction=1000
    )

staff = []
for i in range(1, 11):
    s = create_user(f'staff{i}@educore.dev', 'Staff', f'0{i}', 'admin')
    staff.append(s)
    profile = EmployeeProfile.objects.create(
        user=s, employee_id=f'A-{1000+i}', department=depts['Admin'],
        designation=random.choice(['Clerk', 'Accountant', 'Librarian', 'Caretaker']), date_of_joining=date(2023, 6, 1)
    )
    # Payroll for Staff
    SalaryStructure.objects.create(
        employee=profile, basic_salary=30000, hra=6000, da=3000, pf_deduction=2500, tax_deduction=0
    )

# Salary Slips for previously generated staff
print("💰 Generating Salary Slips for all staff (March 2026)...")
for emp in EmployeeProfile.objects.all():
    ss = emp.salary_structure
    SalarySlip.objects.create(
        employee=emp, month=3, year=2026,
        gross_amount=ss.gross_salary, deductions=ss.total_deductions, net_amount=ss.net_salary, status='paid', paid_at=timezone.now()
    )

# 3. Academics Generation
print("🏫 Generating 12 Classes (LKG to 10th) with 2 Sections each...")
ay = AcademicYear.objects.create(name='2025-26', start_date=date(2025,6,1), end_date=date(2026,5,31), is_current=True)

class_names = ['LKG', 'UKG', '1st Grade', '2nd Grade', '3rd Grade', '4th Grade', '5th Grade', '6th Grade', '7th Grade', '8th Grade', '9th Grade', '10th Grade']
subjects_catalog = [
    ('English', 'ENG', 'Languages'), ('Mathematics', 'MATH', 'Maths'), 
    ('Science', 'SCI', 'Science'), ('Social Studies', 'SST', 'Social'),
    ('Computer Science', 'CS', 'Science')
]
sub_objs = [Subject.objects.create(name=n, code=c, department=depts[d]) for n,c,d in subjects_catalog]

classes = []
sections = []
students = []

student_counter = 1
with transaction.atomic():
    for idx, cname in enumerate(class_names):
        cg = ClassGroup.objects.create(
            name=cname, numeric_level=idx, academic_year=ay, 
            department=depts['Admin'], class_teacher=teachers[idx*2 % len(teachers)]
        )
        classes.append(cg)
        
        # Fee structure for class
        fs = FeeStructure.objects.create(
            name=f'Annual Tuition {cname}', category='tuition', class_group=cg, academic_year=ay, 
            amount=40000 + (idx*2000), due_date=date(2026,3,31), description=f'{cname} Base Tuition Fee'
        )

        # 2 Sections for each class
        for sname in ['A', 'B']:
            sec = Section.objects.create(class_group=cg, name=sname, room_number=f'{idx}{sname}')
            sections.append(sec)
            
            # Map subjects to class section? No, ClassSubjects are at ClassGroup level
            
            # Generate 20-30 students per section
            num_students = random.randint(20, 30)
            for _ in range(num_students):
                stu = create_user(f'student{student_counter}@educore.dev', 'Student', str(student_counter), 'student')
                students.append(stu)
                Enrollment.objects.create(student=stu, class_group=cg, section=sec, roll_number=f'{cname[:3]}-{sname}-{student_counter:03d}')
                
                # Assign Fees
                stu_fee = StudentFee.objects.create(student=stu, fee_structure=fs, net_amount=fs.amount)
                if random.random() > 0.3:  # 70% paid
                    Payment.objects.create(student_fee=stu_fee, amount=fs.amount, method='online', transaction_id=f'TXN{student_counter}')
                
                student_counter += 1

print(f"👨‍🎓 Created {len(students)} total students.")

# Assign ClassSubjects and Timetable
print("📅 Building vast timetable and assignments...")
with transaction.atomic():
    for cg in classes:
        for subj in sub_objs:
            cs = ClassSubject.objects.create(class_group=cg, subject=subj, teacher=random.choice(teachers))
            # Timetable slots: 1 period per subject per day
            for sec in cg.sections.all():
                for day in range(1, 6): # Monday to Friday
                    TimetableSlot.objects.create(
                        class_subject=cs, section=sec, day=day, period_number=sub_objs.index(subj)+1,
                        start_time=f'{8+sub_objs.index(subj)}:00:00', end_time=f'{9+sub_objs.index(subj)}:00:00', room=sec.room_number
                    )

# Attendance Session for today (Demo)
print("✅ Creating today's live attendance sessions for all active sections...")
with transaction.atomic():
    for cs in ClassSubject.objects.all()[:50]:  # Just sample 50 to save time
        for sec in cs.class_group.sections.all():
            sess = AttendanceSession.objects.create(
                class_subject=cs, section=sec, date=date.today(), marked_by=cs.teacher, status='closed'
            )
            # Mark attendance for students in this section
            for enr in Enrollment.objects.filter(section=sec):
                AttendanceRecord.objects.create(
                    session=sess, student=enr.student, status=random.choices(['present', 'absent'], weights=[90, 10])[0]
                )

print("\n🎉 MEGA SEED COMPLETED SUCCESSFULLY.")
print(f"Total Users: {User.objects.count()}")
print(f"Total Classes: {len(classes)}  |  Total Sections: {len(sections)}")
print(f"Total Staff: 35 | Staff Salaries Generated: 35")
print(f"Demo Teacher: {teachers[0].email} / educore123")
print(f"Demo Admin: admin@educore.dev / educore123")
print(f"Demo Student: student1@educore.dev / educore123")
