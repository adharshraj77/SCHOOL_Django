from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count

from apps.core.permissions import IsAdmin, IsAdminOrTeacher
from .models import ExamType, Exam, ExamSchedule, ExamEnrollment, Mark, GradeScale
from .serializers import (
    ExamTypeSerializer, ExamListSerializer, ExamDetailSerializer,
    ExamScheduleSerializer, ExamEnrollmentSerializer, MarkSerializer,
    GradeScaleSerializer,
)


class ExamTypeViewSet(viewsets.ModelViewSet):
    queryset = ExamType.objects.all()
    serializer_class = ExamTypeSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]


class ExamViewSet(viewsets.ModelViewSet):
    def get_queryset(self):
        return Exam.objects.select_related("exam_type", "academic_year").annotate(
            schedule_count=Count("schedules")
        ).order_by("-start_date", "-id")

    def get_serializer_class(self):
        if self.action == "retrieve":
            return ExamDetailSerializer
        return ExamListSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]

    @action(detail=True, methods=["post"], permission_classes=[IsAdmin])
    def publish(self, request, pk=None):
        exam = self.get_object()
        exam.is_published = True
        exam.save()
        return Response({"detail": "Exam published"})


class ExamScheduleViewSet(viewsets.ModelViewSet):
    queryset = ExamSchedule.objects.select_related(
        "exam", "class_subject__subject", "class_subject__class_group"
    )
    serializer_class = ExamScheduleSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]


class ExamEnrollmentViewSet(viewsets.ModelViewSet):
    serializer_class = ExamEnrollmentSerializer

    def get_queryset(self):
        qs = ExamEnrollment.objects.select_related("student", "exam")
        if self.request.user.role == "student":
            return qs.filter(student=self.request.user)
        return qs

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]

    @action(detail=False, methods=["post"], permission_classes=[IsAdmin])
    def check_eligibility(self, request):
        """Check attendance-based eligibility for all students in an exam."""
        from apps.attendance.models import AttendanceRecord

        exam_id = request.data.get("exam_id")
        min_attendance = float(request.data.get("min_attendance", 75))

        try:
            exam = Exam.objects.get(pk=exam_id)
        except Exam.DoesNotExist:
            return Response({"detail": "Exam not found"}, status=status.HTTP_404_NOT_FOUND)

        enrollments = ExamEnrollment.objects.filter(exam=exam)
        results = []
        for enrollment in enrollments:
            total = AttendanceRecord.objects.filter(student=enrollment.student).count()
            present = AttendanceRecord.objects.filter(
                student=enrollment.student, status__in=["present", "late"]
            ).count()
            pct = (present / total * 100) if total > 0 else 0
            new_status = (
                ExamEnrollment.EnrollmentStatus.ELIGIBLE
                if pct >= min_attendance
                else ExamEnrollment.EnrollmentStatus.NOT_ELIGIBLE
            )
            enrollment.status = new_status
            enrollment.save()
            results.append({
                "student": str(enrollment.student),
                "attendance": round(pct, 1),
                "status": new_status,
            })
        return Response(results)


class MarkViewSet(viewsets.ModelViewSet):
    serializer_class = MarkSerializer

    def get_queryset(self):
        qs = Mark.objects.select_related(
            "student", "exam_schedule__class_subject__subject", "graded_by"
        )
        if self.request.user.role == "student":
            return qs.filter(student=self.request.user)
        if self.request.user.role == "teacher":
            return qs.filter(graded_by=self.request.user)
        return qs

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        if self.action in ("create", "update", "partial_update"):
            return [IsAdminOrTeacher()]
        return [IsAdmin()]

    def perform_create(self, serializer):
        serializer.save(graded_by=self.request.user)

    @action(detail=False, methods=["get"], permission_classes=[IsAuthenticated])
    def report_card(self, request):
        """Get all marks for a student in a specific exam."""
        student_id = request.query_params.get("student", request.user.id)
        exam_id = request.query_params.get("exam")
        if not exam_id:
            return Response({"detail": "exam query param required"}, status=400)
        marks = self.get_queryset().filter(
            student_id=student_id,
            exam_schedule__exam_id=exam_id,
        )
        serializer = MarkSerializer(marks, many=True)
        total_obtained = sum(m.marks_obtained for m in marks)
        total_max = sum(m.exam_schedule.max_marks for m in marks)
        return Response({
            "marks": serializer.data,
            "total_obtained": float(total_obtained),
            "total_max": float(total_max),
            "percentage": round(float(total_obtained / total_max * 100), 2) if total_max else 0,
        })


class GradeScaleViewSet(viewsets.ModelViewSet):
    queryset = GradeScale.objects.all()
    serializer_class = GradeScaleSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]
