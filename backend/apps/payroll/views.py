from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone

from apps.core.permissions import IsAdmin
from .models import EmployeeProfile, SalaryStructure, SalarySlip, LeaveRecord
from .serializers import (
    EmployeeProfileSerializer, SalaryStructureSerializer,
    SalarySlipSerializer, LeaveRecordSerializer,
)


class EmployeeProfileViewSet(viewsets.ModelViewSet):
    queryset = EmployeeProfile.objects.select_related("user", "department").order_by("employee_id")
    serializer_class = EmployeeProfileSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]


class SalaryStructureViewSet(viewsets.ModelViewSet):
    queryset = SalaryStructure.objects.select_related("employee__user")
    serializer_class = SalaryStructureSerializer
    permission_classes = [IsAdmin]


class SalarySlipViewSet(viewsets.ModelViewSet):
    serializer_class = SalarySlipSerializer

    def get_queryset(self):
        qs = SalarySlip.objects.select_related("employee__user")
        user = self.request.user
        if user.role in ("teacher",):
            try:
                profile = user.employee_profile
                return qs.filter(employee=profile)
            except EmployeeProfile.DoesNotExist:
                return qs.none()
        return qs

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]

    @action(detail=False, methods=["post"], permission_classes=[IsAdmin])
    def generate_monthly(self, request):
        """Generate salary slips for all employees for a given month/year."""
        month = int(request.data.get("month", timezone.now().month))
        year = int(request.data.get("year", timezone.now().year))

        structures = SalaryStructure.objects.select_related("employee")
        created = []
        for ss in structures:
            slip, was_created = SalarySlip.objects.get_or_create(
                employee=ss.employee,
                month=month,
                year=year,
                defaults={
                    "gross_amount": ss.gross_salary,
                    "deductions": ss.total_deductions,
                    "net_amount": ss.net_salary,
                },
            )
            if was_created:
                created.append(slip)

        serializer = SalarySlipSerializer(created, many=True)
        return Response({
            "generated": len(created),
            "slips": serializer.data,
        })


class LeaveRecordViewSet(viewsets.ModelViewSet):
    serializer_class = LeaveRecordSerializer

    def get_queryset(self):
        qs = LeaveRecord.objects.select_related("employee__user", "approved_by")
        user = self.request.user
        if user.role in ("teacher",):
            try:
                return qs.filter(employee=user.employee_profile)
            except EmployeeProfile.DoesNotExist:
                return qs.none()
        return qs

    def get_permissions(self):
        if self.action in ("list", "retrieve", "create"):
            return [IsAuthenticated()]
        return [IsAdmin()]

    @action(detail=True, methods=["post"], permission_classes=[IsAdmin])
    def approve(self, request, pk=None):
        leave = self.get_object()
        leave.status = LeaveRecord.LeaveStatus.APPROVED
        leave.approved_by = request.user
        leave.save()
        return Response(LeaveRecordSerializer(leave).data)

    @action(detail=True, methods=["post"], permission_classes=[IsAdmin])
    def reject(self, request, pk=None):
        leave = self.get_object()
        leave.status = LeaveRecord.LeaveStatus.REJECTED
        leave.approved_by = request.user
        leave.save()
        return Response(LeaveRecordSerializer(leave).data)
