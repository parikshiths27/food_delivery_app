from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/', include('restaurants.urls')),
    path('api/', include('orders.urls')),
    path('api/', include('reviews.urls')),
    path('api/', include('favorites.urls')),
    path('api/analytics/', include('analytics.urls')),
]
