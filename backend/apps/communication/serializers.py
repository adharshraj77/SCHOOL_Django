from rest_framework import serializers
from .models import Announcement, Event


class AnnouncementSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.full_name", read_only=True)

    class Meta:
        model = Announcement
        fields = "__all__"
        read_only_fields = ["author"]


class EventSerializer(serializers.ModelSerializer):
    organizer_name = serializers.CharField(source="organizer.full_name", read_only=True)

    class Meta:
        model = Event
        fields = "__all__"
        read_only_fields = ["organizer"]
