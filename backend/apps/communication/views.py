from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from apps.core.permissions import IsAdmin, IsAdminOrTeacher
from .models import Announcement, Event
from .serializers import AnnouncementSerializer, EventSerializer


class AnnouncementViewSet(viewsets.ModelViewSet):
    serializer_class = AnnouncementSerializer

    def get_queryset(self):
        qs = Announcement.objects.select_related("author")
        user = self.request.user
        if user.role == "student":
            return qs.filter(is_published=True, target__in=["all", "students"])
        if user.role == "teacher":
            return qs.filter(is_published=True, target__in=["all", "teachers"])
        return qs

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdminOrTeacher()]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class EventViewSet(viewsets.ModelViewSet):
    serializer_class = EventSerializer

    def get_queryset(self):
        qs = Event.objects.select_related("organizer")
        if self.request.user.role in ("student", "parent"):
            return qs.filter(is_public=True)
        return qs

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsAdminOrTeacher()]

    def perform_create(self, serializer):
        serializer.save(organizer=self.request.user)
