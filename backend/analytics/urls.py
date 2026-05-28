from django.urls import path
from .views import RecommendationAPIView, AdminDashboardAPIView

urlpatterns = [
    path('recommendations/', RecommendationAPIView.as_view(), name='recommendations'),
    path('dashboard/', AdminDashboardAPIView.as_view(), name='admin-dashboard'),
]
