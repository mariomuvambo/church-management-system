from django.shortcuts import render

# Create your views here.
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.filters import SearchFilter

from .models import Member
from .serializers import MemberSerializer


class MemberListCreateView(generics.ListCreateAPIView):

    queryset = Member.objects.all().order_by("-id")
    serializer_class = MemberSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [SearchFilter]
    search_fields = [
        "first_name",
        "last_name",
        "member_code",
        "phone",
        "email",
    ]


class MemberDetailView(generics.RetrieveUpdateDestroyAPIView):

    queryset = Member.objects.all()
    serializer_class = MemberSerializer
    permission_classes = [IsAuthenticated]