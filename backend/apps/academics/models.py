"""
Academics models: Department, Class, Section, Subject, Enrollment, Timetable.
"""
import uuid
from django.conf import settings
from django.db import models


class Department(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)
    code = models.CharField(max_length=10, unique=True)
    head = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        limit_choices_to={"role": "teacher"},
        related_name="headed_departments",
    )
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class ClassGroup(models.Model):
    """A class/grade level (e.g. Grade 10, Class XII)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=50)  # e.g. "Grade 10"
    numeric_level = models.PositiveSmallIntegerField()  # 1-12
    department = models.ForeignKey(
        Department, on_delete=models.CASCADE, related_name="classes"
    )
    class_teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        limit_choices_to={"role": "teacher"},
        related_name="class_teacher_of",
    )
    academic_year = models.ForeignKey(
        "core.AcademicYear", on_delete=models.CASCADE, related_name="classes"
    )
    max_students = models.PositiveIntegerField(default=40)

    class Meta:
        ordering = ["numeric_level", "name"]
        unique_together = ["name", "academic_year"]
        verbose_name = "Class"
        verbose_name_plural = "Classes"

    def __str__(self):
        return f"{self.name} ({self.academic_year})"


class Section(models.Model):
    """Sections within a class (e.g. A, B, C)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    class_group = models.ForeignKey(
        ClassGroup, on_delete=models.CASCADE, related_name="sections"
    )
    name = models.CharField(max_length=10)  # A, B, C
    room_number = models.CharField(max_length=20, blank=True)

    class Meta:
        unique_together = ["class_group", "name"]
        ordering = ["name"]

    def __str__(self):
        return f"{self.class_group.name} - {self.name}"


class Subject(models.Model):
    """Master subject catalog."""

    class SubjectType(models.TextChoices):
        THEORY = "theory", "Theory"
        PRACTICAL = "practical", "Practical"
        ELECTIVE = "elective", "Elective"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=15, unique=True)
    department = models.ForeignKey(
        Department, on_delete=models.CASCADE, related_name="subjects"
    )
    subject_type = models.CharField(
        max_length=10, choices=SubjectType.choices, default=SubjectType.THEORY
    )
    credit_hours = models.PositiveSmallIntegerField(default=3)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.code} – {self.name}"


class ClassSubject(models.Model):
    """
    Junction: which subjects are taught in which class,
    and by which teacher. This is the timetable's source of truth.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    class_group = models.ForeignKey(
        ClassGroup, on_delete=models.CASCADE, related_name="class_subjects"
    )
    subject = models.ForeignKey(
        Subject, on_delete=models.CASCADE, related_name="class_subjects"
    )
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        limit_choices_to={"role": "teacher"},
        related_name="teaching_assignments",
    )

    class Meta:
        unique_together = ["class_group", "subject"]

    def __str__(self):
        return f"{self.class_group} → {self.subject}"


class Enrollment(models.Model):
    """Student enrollment in a class+section for an academic year."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        limit_choices_to={"role": "student"},
        related_name="enrollments",
    )
    class_group = models.ForeignKey(
        ClassGroup, on_delete=models.CASCADE, related_name="enrollments"
    )
    section = models.ForeignKey(
        Section, on_delete=models.CASCADE, related_name="enrollments"
    )
    roll_number = models.CharField(max_length=20, blank=True)
    enrolled_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        unique_together = ["student", "class_group"]
        ordering = ["roll_number"]

    def __str__(self):
        return f"{self.student} → {self.class_group} ({self.section})"


class TimetableSlot(models.Model):
    """Individual timetable entry."""

    class DayOfWeek(models.IntegerChoices):
        MONDAY = 1, "Monday"
        TUESDAY = 2, "Tuesday"
        WEDNESDAY = 3, "Wednesday"
        THURSDAY = 4, "Thursday"
        FRIDAY = 5, "Friday"
        SATURDAY = 6, "Saturday"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    class_subject = models.ForeignKey(
        ClassSubject, on_delete=models.CASCADE, related_name="timetable_slots"
    )
    section = models.ForeignKey(
        Section, on_delete=models.CASCADE, related_name="timetable_slots"
    )
    day = models.IntegerField(choices=DayOfWeek.choices)
    period_number = models.PositiveSmallIntegerField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    room = models.CharField(max_length=20, blank=True)

    class Meta:
        unique_together = ["section", "day", "period_number"]
        ordering = ["day", "period_number"]

    def __str__(self):
        return f"{self.section} | {self.get_day_display()} P{self.period_number}: {self.class_subject.subject}"
