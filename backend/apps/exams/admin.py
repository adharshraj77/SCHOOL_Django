from django.contrib import admin
from .models import ExamType, Exam, ExamSchedule, ExamEnrollment, Mark, GradeScale


@admin.register(ExamType)
class ExamTypeAdmin(admin.ModelAdmin):
    list_display = ("name", "weightage")


class ExamScheduleInline(admin.TabularInline):
    model = ExamSchedule
    extra = 0


@admin.register(Exam)
class ExamAdmin(admin.ModelAdmin):
    list_display = ("name", "exam_type", "academic_year", "start_date", "end_date", "is_published")
    list_filter = ("exam_type", "is_published")
    inlines = [ExamScheduleInline]


@admin.register(ExamSchedule)
class ExamScheduleAdmin(admin.ModelAdmin):
    list_display = ("exam", "class_subject", "date", "max_marks", "passing_marks")


@admin.register(ExamEnrollment)
class ExamEnrollmentAdmin(admin.ModelAdmin):
    list_display = ("student", "exam", "status")
    list_filter = ("status",)


@admin.register(Mark)
class MarkAdmin(admin.ModelAdmin):
    list_display = ("student", "exam_schedule", "marks_obtained", "is_absent")
    list_filter = ("is_absent",)


@admin.register(GradeScale)
class GradeScaleAdmin(admin.ModelAdmin):
    list_display = ("name", "min_percentage", "max_percentage", "grade_point")
