"""
Examinations: ExamType, Exam, ExamSchedule, ExamEnrollment, Mark, GradeScale.
"""
import uuid
from django.conf import settings
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class ExamType(models.Model):
    """Categories: Unit Test, Mid-term, Final, etc."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=50, unique=True)
    weightage = models.DecimalField(
        max_digits=5, decimal_places=2, default=100,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )
    description = models.TextField(blank=True)

    def __str__(self):
        return self.name


class Exam(models.Model):
    """An examination event for a specific academic year."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)
    exam_type = models.ForeignKey(ExamType, on_delete=models.CASCADE, related_name="exams")
    academic_year = models.ForeignKey(
        "core.AcademicYear", on_delete=models.CASCADE, related_name="exams"
    )
    start_date = models.DateField()
    end_date = models.DateField()
    is_published = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-start_date"]

    def __str__(self):
        return f"{self.name} ({self.exam_type})"


class ExamSchedule(models.Model):
    """Per-subject schedule within an exam."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    exam = models.ForeignKey(Exam, on_delete=models.CASCADE, related_name="schedules")
    class_subject = models.ForeignKey(
        "academics.ClassSubject", on_delete=models.CASCADE, related_name="exam_schedules"
    )
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    max_marks = models.DecimalField(max_digits=6, decimal_places=2, default=100)
    passing_marks = models.DecimalField(max_digits=6, decimal_places=2, default=35)
    room = models.CharField(max_length=50, blank=True)

    class Meta:
        unique_together = ["exam", "class_subject"]
        ordering = ["date", "start_time"]

    def __str__(self):
        return f"{self.exam} | {self.class_subject.subject}"


class ExamEnrollment(models.Model):
    """
    Student enrollment in an exam.
    Business rule: student must have ≥75% attendance to be eligible.
    """

    class EnrollmentStatus(models.TextChoices):
        ELIGIBLE = "eligible", "Eligible"
        NOT_ELIGIBLE = "not_eligible", "Not Eligible"
        EXEMPTED = "exempted", "Exempted"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    exam = models.ForeignKey(Exam, on_delete=models.CASCADE, related_name="enrollments")
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        limit_choices_to={"role": "student"},
        related_name="exam_enrollments",
    )
    status = models.CharField(
        max_length=15, choices=EnrollmentStatus.choices, default=EnrollmentStatus.ELIGIBLE
    )
    enrollment_date = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ["exam", "student"]

    def __str__(self):
        return f"{self.student} → {self.exam} ({self.status})"


class Mark(models.Model):
    """Individual subject marks for a student in an exam."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    exam_schedule = models.ForeignKey(
        ExamSchedule, on_delete=models.CASCADE, related_name="marks"
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        limit_choices_to={"role": "student"},
        related_name="marks",
    )
    marks_obtained = models.DecimalField(max_digits=6, decimal_places=2)
    is_absent = models.BooleanField(default=False)
    remarks = models.CharField(max_length=255, blank=True)
    graded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="graded_marks",
    )
    graded_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ["exam_schedule", "student"]

    def __str__(self):
        return f"{self.student} | {self.exam_schedule}: {self.marks_obtained}"

    @property
    def is_passing(self):
        return self.marks_obtained >= self.exam_schedule.passing_marks

    @property
    def percentage(self):
        if self.exam_schedule.max_marks:
            return round(
                (self.marks_obtained / self.exam_schedule.max_marks) * 100, 2
            )
        return 0


class GradeScale(models.Model):
    """Grade mapping: percentage ranges → letter grades."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=5)  # A+, A, B+, etc.
    min_percentage = models.DecimalField(max_digits=5, decimal_places=2)
    max_percentage = models.DecimalField(max_digits=5, decimal_places=2)
    grade_point = models.DecimalField(max_digits=3, decimal_places=1)
    description = models.CharField(max_length=50, blank=True)

    class Meta:
        ordering = ["-min_percentage"]

    def __str__(self):
        return f"{self.name} ({self.min_percentage}–{self.max_percentage}%)"
