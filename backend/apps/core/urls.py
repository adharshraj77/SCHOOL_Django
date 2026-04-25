from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import CustomTokenObtainPairView, UserViewSet, InstitutionView, AcademicYearViewSet

router = DefaultRouter()
router.register(r"users", UserViewSet, basename="user")
router.register(r"academic-years", AcademicYearViewSet, basename="academic-year")

urlpatterns = [
    path("auth/login/", CustomTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("institution/", InstitutionView.as_view(), name="institution"),
    path("", include(router.urls)),
]
