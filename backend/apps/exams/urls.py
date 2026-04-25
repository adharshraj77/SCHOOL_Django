from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ExamTypeViewSet, ExamViewSet, ExamScheduleViewSet,
    ExamEnrollmentViewSet, MarkViewSet, GradeScaleViewSet,
)

router = DefaultRouter()
router.register(r"types", ExamTypeViewSet, basename="exam-type")
router.register(r"exams", ExamViewSet, basename="exam")
router.register(r"schedules", ExamScheduleViewSet, basename="exam-schedule")
router.register(r"enrollments", ExamEnrollmentViewSet, basename="exam-enrollment")
router.register(r"marks", MarkViewSet, basename="mark")
router.register(r"grade-scales", GradeScaleViewSet, basename="grade-scale")

urlpatterns = [
    path("", include(router.urls)),
]
