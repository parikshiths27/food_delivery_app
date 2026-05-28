from rest_framework import serializers
from .models import Favorite
from restaurants.serializers import RestaurantSerializer

class FavoriteSerializer(serializers.ModelSerializer):
    restaurant_details = RestaurantSerializer(source='restaurant', read_only=True)

    class Meta:
        model = Favorite
        fields = ['id', 'user', 'restaurant', 'restaurant_details', 'created_at']
        read_only_fields = ['user', 'created_at']
