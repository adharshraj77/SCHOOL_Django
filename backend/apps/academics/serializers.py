from rest_framework import serializers
from .models import (
    Department, ClassGroup, Section, Subject,
    ClassSubject, Enrollment, TimetableSlot,
)


class DepartmentSerializer(serializers.ModelSerializer):
    head_name = serializers.CharField(source="head.full_name", read_only=True, default=None)

    class Meta:
        model = Department
        fields = "__all__"


class SectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Section
        fields = "__all__"


class ClassGroupListSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source="department.name", read_only=True)
    class_teacher_name = serializers.CharField(
        source="class_teacher.full_name", read_only=True, default=None
    )
    sections = SectionSerializer(many=True, read_only=True)
    student_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = ClassGroup
        fields = "__all__"


class ClassGroupDetailSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source="department.name", read_only=True)
    sections = SectionSerializer(many=True, read_only=True)

    class Meta:
        model = ClassGroup
        fields = "__all__"


class SubjectSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source="department.name", read_only=True)

    class Meta:
        model = Subject
        fields = "__all__"


class ClassSubjectSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source="subject.name", read_only=True)
    teacher_name = serializers.CharField(source="teacher.full_name", read_only=True, default=None)

    class Meta:
        model = ClassSubject
        fields = "__all__"


class EnrollmentSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.full_name", read_only=True)
    class_name = serializers.CharField(source="class_group.name", read_only=True)
    section_name = serializers.CharField(source="section.name", read_only=True)

    class Meta:
        model = Enrollment
        fields = "__all__"


class TimetableSlotSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(
        source="class_subject.subject.name", read_only=True
    )
    teacher_name = serializers.CharField(
        source="class_subject.teacher.full_name", read_only=True, default=None
    )
    day_display = serializers.CharField(source="get_day_display", read_only=True)

    class Meta:
        model = TimetableSlot
        fields = "__all__"
