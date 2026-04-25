"""
EduCore Production Seed — Realistic Indian school demo data.
Run: d:\\djangoapp\\venv\\Scripts\\python.exe seed_production.py
"""
import os, sys, django, random
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
sys.path.insert(0, os.path.dirname(__file__))
django.setup()

from django.utils import timezone
from django.contrib.auth import get_user_model
from datetime import datetime, timedelta, date, time

User = get_user_model()

def create_user(email, first, last, role, phone='', dob=None, password='educore123'):
    u, created = User.objects.get_or_create(email=email, defaults=dict(
        first_name=first, last_name=last, role=role, is_active=True, phone=phone,
        date_of_birth=dob,
    ))
    if created:
        u.set_password(password)
        u.save()
        print(f"  + {role}: {first} {last}")
    return u

print("\n━━━ EduCore Production Seed ━━━\n")

# ── ADMIN ────
print("▸ Creating admin user…")
admin = create_user('admin@educore.dev', 'Dr. Rajendra', 'Prasad', 'admin', '9876543210', date(1975,3,15))

# ── TEACHERS ────
print("▸ Creating teachers…")
teacher_data = [
    ('priya.sharma@educore.dev',   'Priya',    'Sharma',    '9812345001', date(1985,7,12)),  
    ('rajesh.kumar@educore.dev',   'Rajesh',   'Kumar',     '9812345002', date(1982,11,3)),  
    ('ananya.patel@educore.dev',   'Ananya',   'Patel',     '9812345003', date(1990,2,28)),  
    ('suresh.iyer@educore.dev',    'Suresh',   'Iyer',      '9812345004', date(1979,5,18)),  
    ('meena.reddy@educore.dev',    'Meena',    'Reddy',     '9812345005', date(1988,9,7)),   
    ('vikram.singh@educore.dev',   'Vikram',   'Singh',     '9812345006', date(1983,1,22)),  
    ('sunita.das@educore.dev',     'Sunita',   'Das',       '9812345007', date(1991,4,10)),  
    ('mahesh.gupta@educore.dev',   'Mahesh',   'Gupta',     '9812345008', date(1986,8,30)),  
    ('kavita.nair@educore.dev',    'Kavita',   'Nair',      '9812345009', date(1984,12,5)),  
    ('arun.mishra@educore.dev',    'Arun',     'Mishra',    '9812345010', date(1987,6,14)),  
    ('teacher1@educore.dev',       'Deepa',    'Joshi',     '9812345011', date(1989,3,25)),  
]
teachers = [create_user(e, f, l, 'teacher', p, d) for e,f,l,p,d in teacher_data]

# ── STUDENTS ────
print("▸ Creating students…")
student_data = [
    ('aarav.shah@educore.dev',      'Aarav',     'Shah',      '9900100001', date(2008,4,12)),
    ('diya.nair@educore.dev',       'Diya',      'Nair',      '9900100002', date(2008,7,23)),
    ('rohan.singh@educore.dev',     'Rohan',     'Singh',     '9900100003', date(2008,1,5)),
    ('ananya.iyer@educore.dev',     'Ananya',    'Iyer',      '9900100004', date(2008,11,18)),
    ('vivaan.mehta@educore.dev',    'Vivaan',    'Mehta',     '9900100005', date(2008,3,29)),
    ('ishaan.gupta@educore.dev',    'Ishaan',    'Gupta',     '9900100006', date(2008,6,14)),
    ('aditi.reddy@educore.dev',     'Aditi',     'Reddy',     '9900100007', date(2008,9,1)),
    ('arjun.kumar@educore.dev',     'Arjun',     'Kumar',     '9900100008', date(2008,2,20)),
    ('priya.das@educore.dev',       'Priya',     'Das',       '9900100009', date(2008,5,7)),
    ('kabir.verma@educore.dev',     'Kabir',     'Verma',     '9900100010', date(2008,8,16)),
    ('sara.khan@educore.dev',       'Sara',      'Khan',      '9900100011', date(2008,10,30)),
    ('dev.patel@educore.dev',       'Dev',       'Patel',     '9900100012', date(2008,12,12)),
    ('riya.sharma@educore.dev',     'Riya',      'Sharma',    '9900100013', date(2009,1,9)),
    ('karan.joshi@educore.dev',     'Karan',     'Joshi',     '9900100014', date(2009,3,17)),
    ('maya.bose@educore.dev',       'Maya',      'Bose',      '9900100015', date(2009,5,25)),
    ('neil.chatterjee@educore.dev', 'Neil',      'Chatterjee','9900100016', date(2009,7,3)),
    ('tara.menon@educore.dev',      'Tara',      'Menon',     '9900100017', date(2009,9,11)),
    ('varun.pillai@educore.dev',    'Varun',     'Pillai',    '9900100018', date(2009,11,22)),
    ('zara.malik@educore.dev',      'Zara',      'Malik',     '9900100019', date(2009,2,14)),
    ('aditya.rao@educore.dev',      'Aditya',    'Rao',       '9900100020', date(2009,4,8)),
    ('student1@educore.dev',        'Sneha',     'Deshmukh',  '9900100021', date(2008,6,30)),
    ('neha.kapoor@educore.dev',     'Neha',      'Kapoor',    '9900100022', date(2008,8,19)),
    ('rahul.saxena@educore.dev',    'Rahul',     'Saxena',    '9900100023', date(2009,10,5)),
    ('pooja.thakur@educore.dev',    'Pooja',     'Thakur',    '9900100024', date(2009,12,28)),
]
students = [create_user(e, f, l, 'student', p, d) for e,f,l,p,d in student_data]

# ── ACADEMIC STRUCTURE ────
try:
    from apps.core.models import AcademicYear
    from apps.academics.models import (
        Department, ClassGroup, Section, Subject, ClassSubject, Enrollment, TimetableSlot
    )
    print("▸ Creating academic structure…")

    ay, _ = AcademicYear.objects.get_or_create(
        name='2025-26', defaults=dict(start_date=date(2025,6,1), end_date=date(2026,5,31), is_current=True)
    )

    dept_data = [('Science','SCI'), ('Commerce','COM'), ('Arts','ART')]
    depts = {}
    for name, code in dept_data:
        d, _ = Department.objects.get_or_create(code=code, defaults=dict(name=name, head=admin))
        depts[name] = d

    class_data = [
        ('Class 10-A', 'Science', 10), ('Class 10-B', 'Science', 10),
        ('Class 11 Science', 'Science', 11), ('Class 11 Commerce', 'Commerce', 11),
        ('Class 12 Science', 'Science', 12), ('Class 12 Arts', 'Arts', 12),
    ]
    classes = {}
    for i, (name, dept_key, level) in enumerate(class_data):
        c, _ = ClassGroup.objects.get_or_create(
            name=name, academic_year=ay,
            defaults=dict(department=depts[dept_key], numeric_level=level, class_teacher=teachers[i % len(teachers)])
        )
        classes[name] = c

    for cg_name, c in classes.items():
        Section.objects.get_or_create(class_group=c, name='A')

    subject_data = [
        ('Mathematics',   'MATH101', 'Science'),
        ('Physics',       'PHY101',  'Science'),
        ('Chemistry',     'CHM101',  'Science'),
        ('Biology',       'BIO101',  'Science'),
        ('English',       'ENG101',  'Arts'),
        ('Hindi',         'HIN101',  'Arts'),
        ('Computer Sci.', 'CS101',   'Science'),
        ('Accountancy',   'ACC101',  'Commerce'),
        ('Economics',     'ECO101',  'Commerce'),
        ('History',       'HIS101',  'Arts'),
    ]
    subjects = {}
    for name, code, dept_key in subject_data:
        s, _ = Subject.objects.get_or_create(code=code, defaults=dict(name=name, department=depts[dept_key]))
        subjects[code] = s

    # Class subjects — assign teachers
    cs_assignments = [
        ('Class 10-A', 'MATH101', 0), ('Class 10-A', 'PHY101', 1), ('Class 10-A', 'ENG101', 2),
        ('Class 10-A', 'HIN101', 3),  ('Class 10-A', 'CS101', 4),
        ('Class 10-B', 'MATH101', 5), ('Class 10-B', 'CHM101', 6), ('Class 10-B', 'ENG101', 7),
        ('Class 11 Science', 'MATH101', 0), ('Class 11 Science', 'PHY101', 1),
        ('Class 11 Science', 'CHM101', 2), ('Class 11 Science', 'BIO101', 3),
        ('Class 11 Commerce', 'ACC101', 4), ('Class 11 Commerce', 'ECO101', 5),
        ('Class 11 Commerce', 'ENG101', 6),
        ('Class 12 Science', 'MATH101', 7), ('Class 12 Science', 'PHY101', 8),
        ('Class 12 Science', 'CS101', 9),
        ('Class 12 Arts', 'HIS101', 10), ('Class 12 Arts', 'ENG101', 0),
    ]
    cs_objs = []
    for cg_name, sub_code, ti in cs_assignments:
        cs, _ = ClassSubject.objects.get_or_create(
            class_group=classes[cg_name], subject=subjects[sub_code],
            defaults=dict(teacher=teachers[ti % len(teachers)])
        )
        cs_objs.append(cs)

    # Enroll students
    class_names = list(classes.keys())
    for i, student in enumerate(students):
        cg_name = class_names[i % len(class_names)]
        sec = Section.objects.filter(class_group=classes[cg_name]).first()
        Enrollment.objects.get_or_create(
            student=student, class_group=classes[cg_name],
            defaults=dict(section=sec, is_active=True)
        )

    # Timetable slots
    DAYS = ['monday','tuesday','wednesday','thursday','friday','saturday']
    PERIODS = [('08:30','09:20'), ('09:20','10:10'), ('10:30','11:20'), ('11:20','12:10'), ('13:00','13:50'), ('13:50','14:40')]
    rooms = ['Room 101','Room 102','Room 103','Lab A','Lab B','Library','Computer Lab','Room 201','Room 202']

    for cs_obj in cs_objs[:12]:
        for _ in range(3):
            day = random.choice(DAYS)
            period = random.choice(PERIODS)
            sec = Section.objects.filter(class_group=cs_obj.class_group).first()
            try:
                TimetableSlot.objects.get_or_create(
                    class_subject=cs_obj, day=day, start_time=period[0],
                    defaults=dict(
                        end_time=period[1],
                        section=sec,
                        room=random.choice(rooms),
                    )
                )
            except:
                pass

    print("  ✓ Academic structure created")
except Exception as e:
    import traceback; traceback.print_exc()

# ── ATTENDANCE ────
try:
    from apps.attendance.models import AttendanceSession, AttendanceRecord
    print("▸ Creating attendance records…")
    cs_list = ClassSubject.objects.all()[:6]
    for cs in cs_list:
        sec = Section.objects.filter(class_group=cs.class_group).first()
        if not sec: continue
        enrolled = Enrollment.objects.filter(class_group=cs.class_group, is_active=True)
        for i in range(10):
            d = date.today() - timedelta(days=i)
            if d.weekday() >= 6: continue
            session, _ = AttendanceSession.objects.get_or_create(
                class_subject=cs, section=sec, date=d, period_number=1,
                defaults=dict(marked_by=cs.teacher, status='closed')
            )
            for enrollment in enrolled:
                AttendanceRecord.objects.get_or_create(
                    session=session, student=enrollment.student,
                    defaults=dict(status=random.choices(['present','present','present','present','absent','late'], weights=[60,60,60,60,15,5])[0])
                )
    print("  ✓ Attendance records created")
except Exception as e:
    print(f"  ! Attendance: {e}")

# ── FINANCE ────
try:
    from apps.finance.models import FeeStructure, StudentFee, Payment
    print("▸ Creating finance data…")
    for cg_name, cg in classes.items():
        fee_struct, _ = FeeStructure.objects.get_or_create(
            name=f'Annual Tuition - {cg_name}', class_group=cg, academic_year=ay,
            amount=random.choice([45000, 55000, 60000, 75000]),
            due_date=date(2026, 3, 31),
            defaults=dict(description=f'Full year tuition fee for {cg_name}')
        )
        enrolled = Enrollment.objects.filter(class_group=cg, is_active=True)
        for enrollment in enrolled:
            paid_pct = random.choice([1.0, 1.0, 1.0, 0.5, 0.75, 0])
            paid = int(fee_struct.amount * paid_pct)
            status = 'paid' if paid_pct == 1 else ('partial' if paid_pct > 0 else 'unpaid')
            stu_fee, created = StudentFee.objects.get_or_create(
                student=enrollment.student, fee_structure=fee_struct,
                defaults=dict(net_amount=fee_struct.amount, paid_amount=paid, status=status)
            )
            if created and paid > 0:
                Payment.objects.create(
                    student_fee=stu_fee, amount=paid, method=random.choice(['online','cash','cheque']),
                    transaction_id=f'TXN{random.randint(100000,999999)}'
                )
    print("  ✓ Finance data created")
except Exception as e:
    import traceback; traceback.print_exc()

# ── EXAMS ────
try:
    from apps.exams.models import ExamType, Exam, ExamSchedule, ExamEnrollment, Mark
    print("▸ Creating exam data…")
    
    et_mid, _ = ExamType.objects.get_or_create(name='Mid-Term', defaults=dict(weightage=40, description='Mid semester examination'))
    et_final, _ = ExamType.objects.get_or_create(name='Final', defaults=dict(weightage=60, description='End of year examination'))
    
    exam_mid, _ = Exam.objects.get_or_create(
        name='Mid-Term Examination 2025-26', exam_type=et_mid, academic_year=ay,
        defaults=dict(start_date=date(2025,10,15), end_date=date(2025,10,25), is_published=True)
    )
    
    for cs in cs_objs[:8]:
        schedule, _ = ExamSchedule.objects.get_or_create(
            exam=exam_mid, class_subject=cs, date=date(2025,10,15) + timedelta(days=random.randint(0,9)),
            defaults=dict(start_time='10:00', end_time='13:00', max_marks=100, passing_marks=35, room=random.choice(rooms))
        )
        enrolled = Enrollment.objects.filter(class_group=cs.class_group, is_active=True)
        for enrollment in enrolled:
            ExamEnrollment.objects.get_or_create(
                exam=exam_mid, student=enrollment.student,
                defaults=dict(status='eligible')
            )
            Mark.objects.get_or_create(
                exam_schedule=schedule, student=enrollment.student,
                defaults=dict(
                    marks_obtained=random.randint(35, 98),
                    graded_by=cs.teacher,
                )
            )
    print("  ✓ Exam data created")
except Exception as e:
    print(f"  ! Exams: {e}")

# ── ASSIGNMENTS ────
try:
    from apps.assignments.models import Assignment, Submission
    print("▸ Creating assignments…")
    assignment_titles = [
        'Linear Equations Practice Set', 'Newton\'s Laws Essay', 'Chemical Bonding Worksheet',
        'Shakespeare Analysis Paper', 'Hindi Prose Comprehension', 'Python Programming Lab',
        'Balance Sheet Exercise', 'Demand-Supply Graph Analysis', 'World War II Timeline',
        'Cell Biology Diagram', 'Trigonometry Problem Set', 'Electromagnetic Induction Report',
    ]
    for i, cs in enumerate(cs_objs[:12]):
        title = assignment_titles[i % len(assignment_titles)]
        due = timezone.now() + timedelta(days=random.randint(-3, 14))
        asgn, created = Assignment.objects.get_or_create(
            title=title, class_subject=cs,
            defaults=dict(
                description=f'Complete the {title.lower()} and submit before the deadline.',
                created_by=cs.teacher,
                due_date=due,
                max_marks=random.choice([50, 100, 25]),
                is_published=True,
            )
        )
        if created:
            enrolled = Enrollment.objects.filter(class_group=cs.class_group, is_active=True)
            for enrollment in enrolled[:random.randint(2, 5)]:
                Submission.objects.get_or_create(
                    assignment=asgn, student=enrollment.student,
                    defaults=dict(
                        text_response=f'Submission by {enrollment.student.first_name}',
                        status=random.choice(['submitted', 'graded']),
                        marks_obtained=random.randint(15, int(float(asgn.max_marks))),
                    )
                )
    print("  ✓ Assignments created")
except Exception as e:
    print(f"  ! Assignments: {e}")

# ── PAYROLL ────
try:
    from apps.payroll.models import EmployeeProfile, SalaryStructure, SalarySlip, LeaveRecord
    print("▸ Creating payroll data…")
    designations = [
        'Senior Mathematics Teacher', 'Physics HOD', 'Chemistry Teacher',
        'Biology Lab Coordinator', 'English Faculty', 'Hindi Teacher',
        'Computer Science Instructor', 'Commerce Faculty', 'Economics Teacher',
        'History & Civics Teacher', 'Vice Principal',
    ]
    for i, teacher in enumerate(teachers):
        dept = list(depts.values())[i % len(depts)]
        ep, _ = EmployeeProfile.objects.get_or_create(
            user=teacher,
            defaults=dict(
                employee_id=f'EMP{1001+i}',
                department=dept,
                designation=designations[i % len(designations)],
                employment_type='full_time',
                date_of_joining=date(2020+random.randint(0,4), random.randint(1,12), random.randint(1,28)),
                qualification=random.choice(['M.Sc., B.Ed.', 'M.A., B.Ed.', 'M.Tech, Ph.D.', 'M.Com., B.Ed.', 'MBA, B.Ed.']),
                experience_years=random.randint(3, 20),
                bank_name=random.choice(['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Punjab National Bank']),
                bank_account=f'{random.randint(10000000000, 99999999999)}',
                ifsc_code=f'{random.choice(["SBIN","HDFC","ICIC","PUNB"])}0{random.randint(100000,999999)}',
                pan_number=f'{random.choice(["A","B","C","D"])}{random.choice(["P","E","R","K"])}{random.choice(["S","T","V","M"])}{random.choice(["P","K","R","S"])}{random.choice(["A","B","C","D"])}{random.randint(1000,9999)}{random.choice(["A","B","C","D"])}',
            )
        )
        basic = random.choice([35000, 40000, 45000, 50000, 55000, 60000])
        ss, _ = SalaryStructure.objects.get_or_create(
            employee=ep,
            defaults=dict(
                basic_salary=basic,
                hra=int(basic * 0.4),
                da=int(basic * 0.12),
                transport_allowance=3000,
                medical_allowance=2500,
                pf_deduction=int(basic * 0.12),
                tax_deduction=int(basic * 0.1),
                other_deductions=500,
            )
        )

        # Generate salary slips for last 3 months
        for month_offset in range(3):
            m = timezone.now().month - month_offset
            y = timezone.now().year
            if m <= 0:
                m += 12
                y -= 1
            SalarySlip.objects.get_or_create(
                employee=ep, month=m, year=y,
                defaults=dict(
                    gross_amount=ss.gross_salary,
                    deductions=ss.total_deductions,
                    net_amount=ss.net_salary,
                    status=random.choice(['paid', 'paid', 'generated']),
                )
            )

    # Leave records
    leave_types = ['casual','sick','earned']
    for teacher in teachers[:6]:
        try:
            ep = teacher.employee_profile
            for _ in range(random.randint(1, 3)):
                start = date.today() + timedelta(days=random.randint(-30, 30))
                LeaveRecord.objects.get_or_create(
                    employee=ep, start_date=start,
                    defaults=dict(
                        leave_type=random.choice(leave_types),
                        end_date=start + timedelta(days=random.randint(1, 5)),
                        reason=random.choice([
                            'Family function', 'Medical appointment', 
                            'Personal work', 'Not feeling well',
                            'Festival celebration', 'Child\'s school event',
                        ]),
                        status=random.choice(['pending','approved','approved']),
                        approved_by=admin if random.random() > 0.3 else None,
                    )
                )
        except:
            pass

    print("  ✓ Payroll data created")
except Exception as e:
    import traceback; traceback.print_exc()

# ── ANNOUNCEMENTS & EVENTS ────
try:
    from apps.communication.models import Announcement, Event
    print("▸ Creating announcements & events…")
    announcements = [
        ('Mid-Term Examination Schedule Released', 'The mid-term examination schedule for all classes has been published. Please check the timetable section for details. Students must carry their admit cards.', 'all'),
        ('Annual Sports Day — April 18', 'The annual inter-house sports competition will be held on April 18th. All students are encouraged to participate. Registration closes April 15th.', 'students'),
        ('Parent-Teacher Meeting — April 25', 'A parent-teacher meeting has been scheduled for April 25th from 10 AM to 2 PM. Attendance of all parents is mandatory. Progress reports will be distributed.', 'all'),
        ('Library Extended Hours During Exams', 'The school library will remain open until 6:30 PM during the examination period. Students are encouraged to use the reading room for preparation.', 'students'),
        ('Staff Professional Development Workshop', 'All teaching staff are required to attend the pedagogical methods workshop on Saturday, April 20th. Certificate of completion will be provided.', 'teachers'),
    ]
    for title, content, target in announcements:
        Announcement.objects.get_or_create(
            title=title,
            defaults=dict(content=content, author=admin, target=target, is_published=True)
        )

    events = [
        ('Annual Day Celebration', 'Grand annual day with cultural performances and award ceremony.', 30),
        ('Science Exhibition', 'Inter-school science exhibition and project showcase.', 45),
        ('Career Counseling Seminar', 'Expert-led session on career paths for Class 11 and 12 students.', 15),
    ]
    for title, desc, days_ahead in events:
        Event.objects.get_or_create(
            title=title,
            defaults=dict(
                description=desc,
                start_datetime=timezone.now() + timedelta(days=days_ahead),
                end_datetime=timezone.now() + timedelta(days=days_ahead, hours=4),
                organizer=admin, is_public=True,
            )
        )
    print("  ✓ Announcements & events created")
except Exception as e:
    print(f"  ! Communication: {e}")

# ── INSTITUTION ────
try:
    from apps.core.models import Institution
    print("▸ Setting institution info…")
    Institution.objects.update_or_create(pk=1, defaults=dict(
        name='Delhi Public School, Vasant Kunj',
        code='DPSVK',
        address='Sector B-6, Vasant Kunj, New Delhi - 110070',
        phone='+91-11-2689-5000',
        email='info@dpsvk.edu.in',
        website='https://dpsvk.edu.in',
        established_date=date(1996, 4, 1),
        motto='Service Before Self',
    ))
    print("  ✓ Institution configured")
except Exception as e:
    print(f"  ! Institution: {e}")

print("\n━━━ Seed Complete! ━━━")
print("Login credentials:")
print("  Admin:   admin@educore.dev / educore123")
print("  Teacher: teacher1@educore.dev / educore123") 
print("  Student: student1@educore.dev / educore123")
