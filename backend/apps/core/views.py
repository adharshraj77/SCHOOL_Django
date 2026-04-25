"""
Core API views.
"""
from rest_framework import viewsets, status, generics
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView
from django_filters.rest_framework import DjangoFilterBackend

from .models import User, Institution, AcademicYear
from .serializers import (
    CustomTokenObtainPairSerializer,
    UserListSerializer,
    UserCreateSerializer,
    UserDetailSerializer,
    InstitutionSerializer,
    AcademicYearSerializer,
    ChangePasswordSerializer,
)
from .permissions import IsAdmin, IsOwnerOrAdmin


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class UserViewSet(viewsets.ModelViewSet):
    """
    Admin-managed user CRUD.
    list/create → Admin only.
    retrieve/update → Admin or self.
    """

    queryset = User.objects.all()
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["role", "is_active"]

    def get_serializer_class(self):
        if self.action == "create":
            return UserCreateSerializer
        if self.action == "list":
            return UserListSerializer
        return UserDetailSerializer

    def get_permissions(self):
        if self.action in ("list", "create", "destroy"):
            return [IsAdmin()]
        return [IsOwnerOrAdmin()]

    @action(detail=False, methods=["get", "patch"], permission_classes=[IsAuthenticated])
    def me(self, request):
        if request.method == "GET":
            serializer = UserDetailSerializer(request.user)
            return Response(serializer.data)
        serializer = UserDetailSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    @action(detail=False, methods=["post"], permission_classes=[IsAuthenticated])
    def change_password(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if not request.user.check_password(serializer.validated_data["old_password"]):
            return Response(
                {"old_password": "Wrong password"}, status=status.HTTP_400_BAD_REQUEST
            )
        request.user.set_password(serializer.validated_data["new_password"])
        request.user.save()
        return Response({"detail": "Password updated"})

    @action(detail=False, methods=["get"], permission_classes=[IsAdmin])
    def stats(self, request):
        """Quick user counts by role."""
        from django.db.models import Count
        data = (
            User.objects.values("role")
            .annotate(count=Count("id"))
            .order_by("role")
        )
        return Response({item["role"]: item["count"] for item in data})


class InstitutionView(generics.RetrieveUpdateAPIView):
    serializer_class = InstitutionSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        obj, _ = Institution.objects.get_or_create(
            pk=1, defaults={"name": "EduCore School", "code": "EDU001"}
        )
        return obj


class AcademicYearViewSet(viewsets.ModelViewSet):
    queryset = AcademicYear.objects.all()
    serializer_class = AcademicYearSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdmin()]
