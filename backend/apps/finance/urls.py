from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    FeeStructureViewSet, FeeDiscountViewSet,
    StudentFeeViewSet, PaymentViewSet,
)

router = DefaultRouter()
router.register(r"fee-structures", FeeStructureViewSet, basename="fee-structure")
router.register(r"discounts", FeeDiscountViewSet, basename="fee-discount")
router.register(r"student-fees", StudentFeeViewSet, basename="student-fee")
router.register(r"payments", PaymentViewSet, basename="payment")

urlpatterns = [
    path("", include(router.urls)),
]
