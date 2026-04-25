from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count

from apps.core.permissions import IsAdmin, IsAdminOrTeacher
from .models import (
    Department, ClassGroup, Section, Subject,
    ClassSubject, Enrollment, TimetableSlot,
)
from .serializers import (
    DepartmentSerializer, ClassGroupListSerializer, ClassGroupDetailSerializer,
    SectionSerializer, SubjectSerializer, ClassSubjectSerializer,
    EnrollmentSerializer, TimetableSlotSerializer,
)


class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]


class ClassGroupViewSet(viewsets.ModelViewSet):
    serializer_class = ClassGroupListSerializer

    def get_queryset(self):
        qs = ClassGroup.objects.select_related(
            "department", "class_teacher", "academic_year"
        ).annotate(student_count=Count("enrollments")).order_by("numeric_level", "name")
        year = self.request.query_params.get("year")
        if year:
            qs = qs.filter(academic_year_id=year)
        return qs

    def get_serializer_class(self):
        if self.action == "retrieve":
            return ClassGroupDetailSerializer
        return ClassGroupListSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]


class SectionViewSet(viewsets.ModelViewSet):
    queryset = Section.objects.select_related("class_group")
    serializer_class = SectionSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]


class SubjectViewSet(viewsets.ModelViewSet):
    queryset = Subject.objects.select_related("department").order_by("name")
    serializer_class = SubjectSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]


class ClassSubjectViewSet(viewsets.ModelViewSet):
    queryset = ClassSubject.objects.select_related("class_group", "subject", "teacher").order_by("class_group__name", "subject__name")
    serializer_class = ClassSubjectSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]


class EnrollmentViewSet(viewsets.ModelViewSet):
    serializer_class = EnrollmentSerializer

    def get_queryset(self):
        qs = Enrollment.objects.select_related("student", "class_group", "section")
        user = self.request.user
        if user.role == "student":
            return qs.filter(student=user)
        if user.role == "teacher":
            # Teacher sees enrollments for classes they teach
            teaching_classes = ClassSubject.objects.filter(
                teacher=user
            ).values_list("class_group_id", flat=True)
            return qs.filter(class_group_id__in=teaching_classes)
        return qs  # Admin

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]


class TimetableSlotViewSet(viewsets.ModelViewSet):
    serializer_class = TimetableSlotSerializer

    def get_queryset(self):
        qs = TimetableSlot.objects.select_related(
            "class_subject__subject", "class_subject__teacher", "section"
        )
        section = self.request.query_params.get("section")
        if section:
            qs = qs.filter(section_id=section)
        teacher = self.request.query_params.get("teacher")
        if teacher:
            qs = qs.filter(class_subject__teacher_id=teacher)
        return qs

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]
