from django.contrib import admin
from .models import EmployeeProfile, SalaryStructure, SalarySlip, LeaveRecord


@admin.register(EmployeeProfile)
class EmployeeProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "employee_id", "designation", "employment_type", "date_of_joining")
    search_fields = ("user__email", "employee_id")


@admin.register(SalaryStructure)
class SalaryStructureAdmin(admin.ModelAdmin):
    list_display = ("employee", "basic_salary", "gross_salary", "net_salary")


@admin.register(SalarySlip)
class SalarySlipAdmin(admin.ModelAdmin):
    list_display = ("employee", "month", "year", "net_amount", "status")
    list_filter = ("status", "year", "month")


@admin.register(LeaveRecord)
class LeaveRecordAdmin(admin.ModelAdmin):
    list_display = ("employee", "leave_type", "start_date", "end_date", "status")
    list_filter = ("leave_type", "status")
