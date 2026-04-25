from django.contrib import admin
from .models import Assignment, Submission


@admin.register(Assignment)
class AssignmentAdmin(admin.ModelAdmin):
    list_display = ("title", "class_subject", "created_by", "due_date", "is_published")
    list_filter = ("is_published", "due_date")


@admin.register(Submission)
class SubmissionAdmin(admin.ModelAdmin):
    list_display = ("student", "assignment", "status", "marks_obtained", "submitted_at")
    list_filter = ("status",)
