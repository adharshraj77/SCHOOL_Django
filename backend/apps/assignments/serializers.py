from rest_framework import serializers
from .models import Assignment, Submission


class AssignmentSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(
        source="class_subject.subject.name", read_only=True
    )
    created_by_name = serializers.CharField(
        source="created_by.full_name", read_only=True
    )
    submission_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Assignment
        fields = "__all__"
        read_only_fields = ["created_by"]


class SubmissionSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.full_name", read_only=True)
    assignment_title = serializers.CharField(source="assignment.title", read_only=True)

    class Meta:
        model = Submission
        fields = "__all__"
        read_only_fields = ["student"]
