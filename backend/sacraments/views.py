from django.shortcuts import render

# Create your views here.
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.filters import SearchFilter

from .models import Sacrament
from .serializers import SacramentSerializer
from rest_framework.views import APIView
from rest_framework.response import Response


class SacramentListCreateView(
    generics.ListCreateAPIView
):

    queryset = Sacrament.objects.all().order_by("-id")
    serializer_class = SacramentSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [SearchFilter]

    search_fields = [
        "member__first_name",
        "member__last_name",
        "sacrament_type",
        "celebrant",
    ]


class SacramentDetailView(
    generics.RetrieveUpdateDestroyAPIView
):

    queryset = Sacrament.objects.all()
    serializer_class = SacramentSerializer
    permission_classes = [IsAuthenticated]

class SacramentDashboardView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        return Response({
            "baptisms": Sacrament.objects.filter(
                sacrament_type="BAPTISM"
            ).count(),

            "communions": Sacrament.objects.filter(
                sacrament_type="COMMUNION"
            ).count(),

            "confirmations": Sacrament.objects.filter(
                sacrament_type="CONFIRMATION"
            ).count(),

            "marriages": Sacrament.objects.filter(
                sacrament_type="MARRIAGE"
            ).count(),

            "total": Sacrament.objects.count()
        })