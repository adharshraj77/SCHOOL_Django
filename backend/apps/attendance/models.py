"""
Attendance models: Session and individual Records.
"""
import uuid
from django.conf import settings
from django.db import models


class AttendanceSession(models.Model):
    """
    One attendance-taking session per class-subject per date.
    Created by the teacher when they start marking.
    """

    class Status(models.TextChoices):
        OPEN = "open", "Open"
        CLOSED = "closed", "Closed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    class_subject = models.ForeignKey(
        "academics.ClassSubject", on_delete=models.CASCADE, related_name="attendance_sessions"
    )
    section = models.ForeignKey(
        "academics.Section", on_delete=models.CASCADE, related_name="attendance_sessions"
    )
    date = models.DateField()
    period_number = models.PositiveSmallIntegerField(null=True, blank=True)
    marked_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name="marked_sessions"
    )
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.OPEN)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ["class_subject", "section", "date", "period_number"]
        ordering = ["-date", "period_number"]

    def __str__(self):
        return f"{self.class_subject} | {self.section} | {self.date}"


class AttendanceRecord(models.Model):
    """Individual student attendance entry within a session."""

    class AttendanceStatus(models.TextChoices):
        PRESENT = "present", "Present"
        ABSENT = "absent", "Absent"
        LATE = "late", "Late"
        EXCUSED = "excused", "Excused"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session = models.ForeignKey(
        AttendanceSession, on_delete=models.CASCADE, related_name="records"
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        limit_choices_to={"role": "student"},
        related_name="attendance_records",
    )
    status = models.CharField(
        max_length=10, choices=AttendanceStatus.choices, default=AttendanceStatus.PRESENT
    )
    remarks = models.CharField(max_length=255, blank=True)

    class Meta:
        unique_together = ["session", "student"]

    def __str__(self):
        return f"{self.student} – {self.status} ({self.session.date})"
