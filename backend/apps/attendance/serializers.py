from rest_framework import serializers
from .models import AttendanceSession, AttendanceRecord


class AttendanceRecordSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.full_name", read_only=True)

    class Meta:
        model = AttendanceRecord
        fields = "__all__"


class AttendanceSessionSerializer(serializers.ModelSerializer):
    records = AttendanceRecordSerializer(many=True, read_only=True)
    subject_name = serializers.CharField(
        source="class_subject.subject.name", read_only=True
    )
    section_name = serializers.CharField(source="section.name", read_only=True)
    marked_by_name = serializers.CharField(
        source="marked_by.full_name", read_only=True, default=None
    )

    class Meta:
        model = AttendanceSession
        fields = "__all__"


class BulkAttendanceSerializer(serializers.Serializer):
    """For marking attendance for an entire class at once."""

    session_id = serializers.UUIDField()
    records = serializers.ListField(
        child=serializers.DictField(child=serializers.CharField())
    )
