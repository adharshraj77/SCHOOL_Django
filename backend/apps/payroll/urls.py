from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    EmployeeProfileViewSet, SalaryStructureViewSet,
    SalarySlipViewSet, LeaveRecordViewSet,
)

router = DefaultRouter()
router.register(r"employees", EmployeeProfileViewSet, basename="employee")
router.register(r"salary-structures", SalaryStructureViewSet, basename="salary-structure")
router.register(r"salary-slips", SalarySlipViewSet, basename="salary-slip")
router.register(r"leaves", LeaveRecordViewSet, basename="leave")

urlpatterns = [
    path("", include(router.urls)),
]
