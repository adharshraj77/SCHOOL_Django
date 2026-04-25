from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count, Q

from apps.core.permissions import IsAdminOrTeacher
from .models import AttendanceSession, AttendanceRecord
from .serializers import (
    AttendanceSessionSerializer,
    AttendanceRecordSerializer,
    BulkAttendanceSerializer,
)


class AttendanceSessionViewSet(viewsets.ModelViewSet):
    serializer_class = AttendanceSessionSerializer

    def get_queryset(self):
        qs = AttendanceSession.objects.select_related(
            "class_subject__subject", "class_subject__teacher",
            "section", "marked_by",
        ).prefetch_related("records__student")
        user = self.request.user
        if user.role == "teacher":
            qs = qs.filter(marked_by=user)
        elif user.role == "student":
            qs = qs.filter(records__student=user)
        return qs

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [IsAdminOrTeacher()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(marked_by=self.request.user)

    @action(detail=False, methods=["post"], permission_classes=[IsAdminOrTeacher])
    def bulk_mark(self, request):
        """Mark attendance for all students in a session at once."""
        serializer = BulkAttendanceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        session_id = serializer.validated_data["session_id"]
        records_data = serializer.validated_data["records"]

        try:
            session = AttendanceSession.objects.get(pk=session_id)
        except AttendanceSession.DoesNotExist:
            return Response(
                {"detail": "Session not found"}, status=status.HTTP_404_NOT_FOUND
            )

        created = []
        for rec in records_data:
            obj, _ = AttendanceRecord.objects.update_or_create(
                session=session,
                student_id=rec["student_id"],
                defaults={
                    "status": rec.get("status", "present"),
                    "remarks": rec.get("remarks", ""),
                },
            )
            created.append(obj)

        session.status = AttendanceSession.Status.CLOSED
        session.save()

        return Response(
            AttendanceRecordSerializer(created, many=True).data,
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["get"], permission_classes=[IsAuthenticated])
    def summary(self, request):
        """Attendance summary for a student."""
        student_id = request.query_params.get("student", request.user.id)
        records = AttendanceRecord.objects.filter(student_id=student_id)
        total = records.count()
        present = records.filter(status__in=["present", "late"]).count()
        return Response({
            "total_sessions": total,
            "present": present,
            "absent": total - present,
            "percentage": round((present / total) * 100, 1) if total else 0,
        })


class AttendanceRecordViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AttendanceRecordSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = AttendanceRecord.objects.select_related("student", "session")
        user = self.request.user
        if user.role == "student":
            return qs.filter(student=user)
        return qs
