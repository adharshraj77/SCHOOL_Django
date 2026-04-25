from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    DepartmentViewSet, ClassGroupViewSet, SectionViewSet,
    SubjectViewSet, ClassSubjectViewSet, EnrollmentViewSet,
    TimetableSlotViewSet,
)

router = DefaultRouter()
router.register(r"departments", DepartmentViewSet, basename="department")
router.register(r"classes", ClassGroupViewSet, basename="class")
router.register(r"sections", SectionViewSet, basename="section")
router.register(r"subjects", SubjectViewSet, basename="subject")
router.register(r"class-subjects", ClassSubjectViewSet, basename="class-subject")
router.register(r"enrollments", EnrollmentViewSet, basename="enrollment")
router.register(r"timetable", TimetableSlotViewSet, basename="timetable")

urlpatterns = [
    path("", include(router.urls)),
]
