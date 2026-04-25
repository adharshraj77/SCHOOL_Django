from rest_framework import serializers
from .models import EmployeeProfile, SalaryStructure, SalarySlip, LeaveRecord


class EmployeeProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source="user.full_name", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = EmployeeProfile
        fields = "__all__"


class SalaryStructureSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source="employee.user.full_name", read_only=True)
    gross_salary = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    total_deductions = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    net_salary = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = SalaryStructure
        fields = "__all__"


class SalarySlipSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source="employee.user.full_name", read_only=True)

    class Meta:
        model = SalarySlip
        fields = "__all__"


class LeaveRecordSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source="employee.user.full_name", read_only=True)
    days = serializers.IntegerField(read_only=True)

    class Meta:
        model = LeaveRecord
        fields = "__all__"
        read_only_fields = ["approved_by"]
