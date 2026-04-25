from django.contrib import admin
from .models import Announcement, Event


@admin.register(Announcement)
class AnnouncementAdmin(admin.ModelAdmin):
    list_display = ("title", "author", "priority", "target", "is_published", "created_at")
    list_filter = ("priority", "target", "is_published")


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ("title", "start_datetime", "end_datetime", "organizer")
    list_filter = ("is_public",)
