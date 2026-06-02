from django.shortcuts import render

# Create your views here.
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.filters import SearchFilter

from .models import Member, Family
from .serializers import MemberSerializer
from rest_framework.views import APIView
from rest_framework.response import Response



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

class MemberDashboardView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        return Response({
            "total_members": Member.objects.count(),
            "active_members": Member.objects.filter(
                active=True
            ).count(),
            "inactive_members": Member.objects.filter(
                active=False
            ).count(),
            "families": Family.objects.count()
        })