"""
Management command to seed the database with demo data.
Usage: python manage.py seed_demo
"""
import random
from datetime import date, time, timedelta
from decimal import Decimal
from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.core.models import User, Institution, AcademicYear
from apps.academics.models import (
    Department, ClassGroup, Section, Subject, ClassSubject, Enrollment, TimetableSlot,
)
from apps.attendance.models import AttendanceSession, AttendanceRecord
from apps.exams.models import ExamType, Exam, ExamSchedule, GradeScale
from apps.finance.models import FeeStructure, StudentFee
from apps.payroll.models import EmployeeProfile, SalaryStructure
from apps.communication.models import Announcement, Event


class Command(BaseCommand):
    help = "Seeds the database with demo data for EduCore"

    def handle(self, *args, **options):
        self.stdout.write("🌱 Seeding EduCore demo data...")

        # ── Institution ──
        inst, _ = Institution.objects.get_or_create(
            pk=1,
            defaults={
                "name": "Sunrise International Academy",
                "code": "SIA2025",
                "address": "123 Education Lane, Knowledge City",
                "phone": "+91-9876543210",
                "email": "info@sunrise.edu.in",
                "motto": "Illuminating Minds, Shaping Futures",
            },
        )
        self.stdout.write(f"  ✓ Institution: {inst.name}")

        # ── Academic Year ──
        ay, _ = AcademicYear.objects.get_or_create(
            name="2025-2026",
            defaults={
                "start_date": date(2025, 4, 1),
                "end_date": date(2026, 3, 31),
                "is_current": True,
            },
        )
        self.stdout.write(f"  ✓ Academic Year: {ay.name}")

        # ── Admin User ──
        admin_user, created = User.objects.get_or_create(
            email="admin@educore.dev",
            defaults={
                "first_name": "System",
                "last_name": "Admin",
                "role": "admin",
                "is_staff": True,
                "is_superuser": True,
            },
        )
        if created:
            admin_user.set_password("admin123")
            admin_user.save()
        self.stdout.write(f"  ✓ Admin: {admin_user.email}")

        # ── Departments ──
        dept_data = [
            ("Science", "SCI"),
            ("Mathematics", "MAT"),
            ("Languages", "LNG"),
            ("Social Studies", "SOC"),
            ("Computer Science", "CSE"),
        ]
        departments = {}
        for name, code in dept_data:
            dept, _ = Department.objects.get_or_create(name=name, defaults={"code": code})
            departments[code] = dept
        self.stdout.write(f"  ✓ Departments: {len(departments)}")

        # ── Teachers ──
        teacher_data = [
            ("Priya", "Sharma", "priya@educore.dev", "SCI"),
            ("Rajesh", "Kumar", "rajesh@educore.dev", "MAT"),
            ("Anita", "Verma", "anita@educore.dev", "LNG"),
            ("Suresh", "Patel", "suresh@educore.dev", "SOC"),
            ("Kavitha", "Nair", "kavitha@educore.dev", "CSE"),
            ("Amit", "Singh", "amit@educore.dev", "SCI"),
            ("Deepa", "Iyer", "deepa@educore.dev", "MAT"),
        ]
        teachers = []
        for i, (fn, ln, email, dept_code) in enumerate(teacher_data, 1):
            teacher, created = User.objects.get_or_create(
                email=email,
                defaults={
                    "first_name": fn,
                    "last_name": ln,
                    "role": "teacher",
                },
            )
            if created:
                teacher.set_password("teacher123")
                teacher.save()
            teachers.append(teacher)

            # Employee profile
            EmployeeProfile.objects.get_or_create(
                user=teacher,
                defaults={
                    "employee_id": f"EMP{i:03d}",
                    "department": departments[dept_code],
                    "designation": "Senior Teacher" if i <= 3 else "Teacher",
                    "date_of_joining": date(2020 + (i % 3), 6, 1),
                    "experience_years": 5 + i,
                },
            )

            # Salary structure
            profile = teacher.employee_profile
            SalaryStructure.objects.get_or_create(
                employee=profile,
                defaults={
                    "basic_salary": Decimal("40000") + Decimal(i * 2000),
                    "hra": Decimal("12000"),
                    "da": Decimal("8000"),
                    "transport_allowance": Decimal("3000"),
                    "medical_allowance": Decimal("2000"),
                    "pf_deduction": Decimal("4800"),
                    "tax_deduction": Decimal("3000"),
                },
            )

        self.stdout.write(f"  ✓ Teachers: {len(teachers)}")

        # ── Classes & Sections ──
        classes = []
        for level in range(6, 13):
            cg, _ = ClassGroup.objects.get_or_create(
                name=f"Grade {level}",
                academic_year=ay,
                defaults={
                    "numeric_level": level,
                    "department": departments["SCI"] if level >= 11 else departments["MAT"],
                    "class_teacher": teachers[(level - 6) % len(teachers)],
                    "max_students": 40,
                },
            )
            classes.append(cg)
            for sec_name in ["A", "B"]:
                Section.objects.get_or_create(
                    class_group=cg, name=sec_name,
                    defaults={"room_number": f"{level}{sec_name}01"},
                )
        self.stdout.write(f"  ✓ Classes: {len(classes)} (Grades 6-12)")

        # ── Subjects ──
        subject_data = [
            ("Physics", "PHY101", "SCI", "theory"),
            ("Chemistry", "CHE101", "SCI", "theory"),
            ("Biology", "BIO101", "SCI", "theory"),
            ("Mathematics", "MAT101", "MAT", "theory"),
            ("Advanced Maths", "MAT201", "MAT", "theory"),
            ("English", "ENG101", "LNG", "theory"),
            ("Hindi", "HIN101", "LNG", "theory"),
            ("History", "HIS101", "SOC", "theory"),
            ("Geography", "GEO101", "SOC", "theory"),
            ("Computer Science", "CSE101", "CSE", "practical"),
            ("Physical Education", "PE101", "SOC", "practical"),
        ]
        subjects = {}
        for name, code, dept_code, stype in subject_data:
            subj, _ = Subject.objects.get_or_create(
                code=code,
                defaults={
                    "name": name,
                    "department": departments[dept_code],
                    "subject_type": stype,
                },
            )
            subjects[code] = subj
        self.stdout.write(f"  ✓ Subjects: {len(subjects)}")

        # ── ClassSubjects (assign subjects to classes with teachers) ──
        core_subjects = ["ENG101", "HIN101", "MAT101", "PHY101", "CHE101"]
        for cg in classes:
            for i, scode in enumerate(core_subjects):
                ClassSubject.objects.get_or_create(
                    class_group=cg,
                    subject=subjects[scode],
                    defaults={"teacher": teachers[i % len(teachers)]},
                )
        self.stdout.write("  ✓ Class-Subject assignments created")

        # ── Students & Enrollments ──
        first_names = [
            "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun",
            "Sai", "Reyansh", "Ayaan", "Krishna", "Ishaan",
            "Ananya", "Diya", "Myra", "Sara", "Aanya",
            "Aadhya", "Ira", "Saanvi", "Pari", "Avni",
        ]
        last_names = [
            "Shah", "Reddy", "Gupta", "Joshi", "Mehta",
            "Rao", "Chopra", "Thakur", "Bhat", "Mishra",
        ]

        student_count = 0
        for cg in classes:
            sections = list(cg.sections.all())
            for sec_idx, section in enumerate(sections):
                for s in range(8):  # 8 students per section
                    fn = first_names[(student_count + s) % len(first_names)]
                    ln = last_names[(student_count + s) % len(last_names)]
                    email = f"student{student_count + s + 1}@educore.dev"
                    student, created = User.objects.get_or_create(
                        email=email,
                        defaults={
                            "first_name": fn,
                            "last_name": ln,
                            "role": "student",
                        },
                    )
                    if created:
                        student.set_password("student123")
                        student.save()
                    Enrollment.objects.get_or_create(
                        student=student,
                        class_group=cg,
                        defaults={
                            "section": section,
                            "roll_number": f"{cg.numeric_level}{section.name}{s + 1:02d}",
                        },
                    )
                    student_count += 1
        self.stdout.write(f"  ✓ Students: {student_count}")

        # ── Exam Types & Grade Scale ──
        exam_types = {}
        for name, w in [("Unit Test", 20), ("Mid-Term", 30), ("Final Exam", 50)]:
            et, _ = ExamType.objects.get_or_create(name=name, defaults={"weightage": w})
            exam_types[name] = et

        grade_data = [
            ("A+", 90, 100, 10.0), ("A", 80, 89.99, 9.0),
            ("B+", 70, 79.99, 8.0), ("B", 60, 69.99, 7.0),
            ("C+", 50, 59.99, 6.0), ("C", 40, 49.99, 5.0),
            ("F", 0, 39.99, 0.0),
        ]
        for name, mn, mx, gp in grade_data:
            GradeScale.objects.get_or_create(
                name=name,
                defaults={"min_percentage": mn, "max_percentage": mx, "grade_point": gp},
            )
        self.stdout.write("  ✓ Exam types & grade scales created")

        # ── Fee Structures ──
        for cg in classes:
            FeeStructure.objects.get_or_create(
                name=f"Tuition Fee – {cg.name}",
                class_group=cg,
                academic_year=ay,
                defaults={
                    "category": "tuition",
                    "amount": Decimal("25000") + Decimal(cg.numeric_level * 1000),
                    "due_date": date(2025, 7, 15),
                },
            )
        self.stdout.write("  ✓ Fee structures created")

        # ── Announcements ──
        Announcement.objects.get_or_create(
            title="Welcome to Academic Year 2025-2026",
            defaults={
                "content": "We are excited to welcome all students and staff to the new academic year. "
                           "Let's make this year the best one yet!",
                "author": admin_user,
                "priority": "high",
                "target": "all",
                "is_published": True,
                "publish_date": timezone.now(),
            },
        )
        Announcement.objects.get_or_create(
            title="Parent-Teacher Meeting – August 2025",
            defaults={
                "content": "The first PTM of the year will be held on August 15th. "
                           "All parents are requested to attend.",
                "author": admin_user,
                "priority": "medium",
                "target": "all",
                "is_published": True,
                "publish_date": timezone.now(),
            },
        )
        self.stdout.write("  ✓ Announcements created")

        # ── Events ──
        Event.objects.get_or_create(
            title="Annual Sports Day",
            defaults={
                "description": "Inter-house sports competition for all classes.",
                "start_datetime": timezone.now() + timedelta(days=30),
                "end_datetime": timezone.now() + timedelta(days=30, hours=6),
                "location": "School Sports Ground",
                "organizer": admin_user,
            },
        )
        self.stdout.write("  ✓ Events created")

        self.stdout.write(self.style.SUCCESS(
            "\n🎉 Demo data seeded successfully!\n"
            "  Login credentials:\n"
            "  ├─ Admin:   admin@educore.dev / admin123\n"
            "  ├─ Teacher: priya@educore.dev / teacher123\n"
            "  └─ Student: student1@educore.dev / student123\n"
        ))
