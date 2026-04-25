from rest_framework import serializers
from .models import ExamType, Exam, ExamSchedule, ExamEnrollment, Mark, GradeScale


class ExamTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExamType
        fields = "__all__"


class ExamScheduleSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(
        source="class_subject.subject.name", read_only=True
    )
    class_name = serializers.CharField(
        source="class_subject.class_group.name", read_only=True
    )

    class Meta:
        model = ExamSchedule
        fields = "__all__"


class ExamListSerializer(serializers.ModelSerializer):
    exam_type_name = serializers.CharField(source="exam_type.name", read_only=True)
    schedule_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Exam
        fields = "__all__"


class ExamDetailSerializer(serializers.ModelSerializer):
    exam_type_name = serializers.CharField(source="exam_type.name", read_only=True)
    schedules = ExamScheduleSerializer(many=True, read_only=True)

    class Meta:
        model = Exam
        fields = "__all__"


class ExamEnrollmentSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.full_name", read_only=True)
    exam_name = serializers.CharField(source="exam.name", read_only=True)

    class Meta:
        model = ExamEnrollment
        fields = "__all__"


class MarkSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.full_name", read_only=True)
    subject_name = serializers.CharField(
        source="exam_schedule.class_subject.subject.name", read_only=True
    )
    is_passing = serializers.BooleanField(read_only=True)
    percentage = serializers.FloatField(read_only=True)

    class Meta:
        model = Mark
        fields = "__all__"


class GradeScaleSerializer(serializers.ModelSerializer):
    class Meta:
        model = GradeScale
        fields = "__all__"
