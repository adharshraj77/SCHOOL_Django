from django.contrib import admin
from .models import (
    Department, ClassGroup, Section, Subject,
    ClassSubject, Enrollment, TimetableSlot,
)


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "head")
    search_fields = ("name", "code")


@admin.register(ClassGroup)
class ClassGroupAdmin(admin.ModelAdmin):
    list_display = ("name", "numeric_level", "department", "class_teacher", "academic_year")
    list_filter = ("academic_year", "department")


@admin.register(Section)
class SectionAdmin(admin.ModelAdmin):
    list_display = ("class_group", "name", "room_number")
    list_filter = ("class_group",)


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ("code", "name", "department", "subject_type", "credit_hours")
    list_filter = ("department", "subject_type")
    search_fields = ("name", "code")


@admin.register(ClassSubject)
class ClassSubjectAdmin(admin.ModelAdmin):
    list_display = ("class_group", "subject", "teacher")
    list_filter = ("class_group",)


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ("student", "class_group", "section", "roll_number", "is_active")
    list_filter = ("class_group", "is_active")
    search_fields = ("student__email", "student__first_name", "roll_number")


@admin.register(TimetableSlot)
class TimetableSlotAdmin(admin.ModelAdmin):
    list_display = ("section", "day", "period_number", "class_subject", "start_time", "end_time")
    list_filter = ("day", "section")
