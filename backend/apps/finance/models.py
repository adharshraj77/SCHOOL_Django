"""
Finance: FeeStructure, FeeDiscount, StudentFee, Payment.
"""
import uuid
from django.conf import settings
from django.db import models
from django.core.validators import MinValueValidator


class FeeStructure(models.Model):
    """Fee template per class per academic year."""

    class FeeCategory(models.TextChoices):
        TUITION = "tuition", "Tuition"
        TRANSPORT = "transport", "Transport"
        LIBRARY = "library", "Library"
        LABORATORY = "laboratory", "Laboratory"
        SPORTS = "sports", "Sports"
        EXAM = "exam", "Examination"
        OTHER = "other", "Other"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)
    category = models.CharField(
        max_length=12, choices=FeeCategory.choices, default=FeeCategory.TUITION
    )
    class_group = models.ForeignKey(
        "academics.ClassGroup", on_delete=models.CASCADE, related_name="fee_structures"
    )
    academic_year = models.ForeignKey(
        "core.AcademicYear", on_delete=models.CASCADE, related_name="fee_structures"
    )
    amount = models.DecimalField(
        max_digits=10, decimal_places=2, validators=[MinValueValidator(0)]
    )
    due_date = models.DateField()
    is_recurring = models.BooleanField(default=False)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["due_date"]

    def __str__(self):
        return f"{self.name} – {self.class_group} (₹{self.amount})"


class FeeDiscount(models.Model):
    """Discount schema: percentage or flat."""

    class DiscountType(models.TextChoices):
        PERCENTAGE = "percentage", "Percentage"
        FLAT = "flat", "Flat Amount"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)
    discount_type = models.CharField(max_length=10, choices=DiscountType.choices)
    value = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.TextField(blank=True)

    def __str__(self):
        if self.discount_type == "percentage":
            return f"{self.name} ({self.value}%)"
        return f"{self.name} (₹{self.value})"


class StudentFee(models.Model):
    """Individual fee assignment to a student."""

    class FeeStatus(models.TextChoices):
        PENDING = "pending", "Pending"
        PARTIAL = "partial", "Partially Paid"
        PAID = "paid", "Paid"
        OVERDUE = "overdue", "Overdue"
        WAIVED = "waived", "Waived"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        limit_choices_to={"role": "student"},
        related_name="fees",
    )
    fee_structure = models.ForeignKey(
        FeeStructure, on_delete=models.CASCADE, related_name="student_fees"
    )
    discount = models.ForeignKey(
        FeeDiscount, on_delete=models.SET_NULL, null=True, blank=True
    )
    net_amount = models.DecimalField(max_digits=10, decimal_places=2)
    paid_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(
        max_length=10, choices=FeeStatus.choices, default=FeeStatus.PENDING
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ["student", "fee_structure"]

    def __str__(self):
        return f"{self.student} | {self.fee_structure.name}: ₹{self.net_amount} ({self.status})"

    @property
    def balance(self):
        return self.net_amount - self.paid_amount


class Payment(models.Model):
    """Actual payment transactions."""

    class PaymentMethod(models.TextChoices):
        CASH = "cash", "Cash"
        ONLINE = "online", "Online"
        CHEQUE = "cheque", "Cheque"
        UPI = "upi", "UPI"
        BANK_TRANSFER = "bank_transfer", "Bank Transfer"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student_fee = models.ForeignKey(
        StudentFee, on_delete=models.CASCADE, related_name="payments"
    )
    amount = models.DecimalField(
        max_digits=10, decimal_places=2, validators=[MinValueValidator(0.01)]
    )
    method = models.CharField(
        max_length=15, choices=PaymentMethod.choices, default=PaymentMethod.ONLINE
    )
    transaction_id = models.CharField(max_length=100, blank=True, unique=True)
    receipt_number = models.CharField(max_length=50, blank=True)
    paid_at = models.DateTimeField(auto_now_add=True)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["-paid_at"]

    def __str__(self):
        return f"₹{self.amount} by {self.student_fee.student} on {self.paid_at.date()}"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # Update StudentFee paid amount
        fee = self.student_fee
        total_paid = fee.payments.aggregate(total=models.Sum("amount"))["total"] or 0
        fee.paid_amount = total_paid
        if total_paid >= fee.net_amount:
            fee.status = StudentFee.FeeStatus.PAID
        elif total_paid > 0:
            fee.status = StudentFee.FeeStatus.PARTIAL
        fee.save()
