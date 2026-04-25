from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum, Q

from apps.core.permissions import IsAdmin
from .models import FeeStructure, FeeDiscount, StudentFee, Payment
from .serializers import (
    FeeStructureSerializer, FeeDiscountSerializer,
    StudentFeeSerializer, PaymentSerializer,
)


class FeeStructureViewSet(viewsets.ModelViewSet):
    queryset = FeeStructure.objects.select_related("class_group", "academic_year")
    serializer_class = FeeStructureSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]


class FeeDiscountViewSet(viewsets.ModelViewSet):
    queryset = FeeDiscount.objects.all()
    serializer_class = FeeDiscountSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]


class StudentFeeViewSet(viewsets.ModelViewSet):
    serializer_class = StudentFeeSerializer

    def get_queryset(self):
        qs = StudentFee.objects.select_related(
            "student", "fee_structure", "discount"
        ).prefetch_related("payments")
        if self.request.user.role == "student":
            return qs.filter(student=self.request.user)
        return qs

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]

    @action(detail=False, methods=["get"], permission_classes=[IsAdmin])
    def defaulters(self, request):
        """List students with overdue fees."""
        from django.utils import timezone
        overdue = StudentFee.objects.filter(
            status__in=["pending", "partial"],
            fee_structure__due_date__lt=timezone.now().date(),
        ).select_related("student", "fee_structure")
        serializer = StudentFeeSerializer(overdue, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"], permission_classes=[IsAdmin])
    def summary(self, request):
        """Finance summary dashboard data."""
        total = StudentFee.objects.aggregate(
            total_expected=Sum("net_amount"),
            total_collected=Sum("paid_amount"),
        )
        return Response({
            "total_expected": float(total["total_expected"] or 0),
            "total_collected": float(total["total_collected"] or 0),
            "outstanding": float((total["total_expected"] or 0) - (total["total_collected"] or 0)),
        })


class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer

    def get_queryset(self):
        qs = Payment.objects.select_related("student_fee__student")
        if self.request.user.role == "student":
            return qs.filter(student_fee__student=self.request.user)
        return qs

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]
