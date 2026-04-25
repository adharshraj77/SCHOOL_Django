from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count
from django.utils import timezone

from apps.core.permissions import IsAdminOrTeacher
from .models import Assignment, Submission
from .serializers import AssignmentSerializer, SubmissionSerializer


class AssignmentViewSet(viewsets.ModelViewSet):
    serializer_class = AssignmentSerializer

    def get_queryset(self):
        qs = Assignment.objects.select_related(
            "class_subject__subject", "created_by"
        ).annotate(submission_count=Count("submissions")).order_by("-due_date", "-id")
        user = self.request.user
        if user.role == "teacher":
            return qs.filter(created_by=user)
        if user.role == "student":
            from apps.academics.models import Enrollment
            class_ids = Enrollment.objects.filter(
                student=user, is_active=True
            ).values_list("class_group_id", flat=True)
            return qs.filter(
                class_subject__class_group_id__in=class_ids, is_published=True
            )
        return qs

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [IsAdminOrTeacher()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class SubmissionViewSet(viewsets.ModelViewSet):
    serializer_class = SubmissionSerializer

    def get_queryset(self):
        qs = Submission.objects.select_related("student", "assignment")
        user = self.request.user
        if user.role == "student":
            return qs.filter(student=user)
        if user.role == "teacher":
            return qs.filter(assignment__created_by=user)
        return qs

    def get_permissions(self):
        if self.action == "create":
            return [IsAuthenticated()]
        if self.action in ("update", "partial_update"):
            return [IsAdminOrTeacher()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        assignment = serializer.validated_data["assignment"]
        status = "submitted"
        if timezone.now() > assignment.due_date:
            status = "late"
        serializer.save(student=self.request.user, status=status)
