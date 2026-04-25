from django.contrib import admin
from .models import FeeStructure, FeeDiscount, StudentFee, Payment


@admin.register(FeeStructure)
class FeeStructureAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "class_group", "amount", "due_date")
    list_filter = ("category", "academic_year")


@admin.register(FeeDiscount)
class FeeDiscountAdmin(admin.ModelAdmin):
    list_display = ("name", "discount_type", "value")


@admin.register(StudentFee)
class StudentFeeAdmin(admin.ModelAdmin):
    list_display = ("student", "fee_structure", "net_amount", "paid_amount", "status")
    list_filter = ("status",)


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("student_fee", "amount", "method", "transaction_id", "paid_at")
    list_filter = ("method",)
