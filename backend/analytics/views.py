from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.db.models import Count, Sum, Avg
from django.utils import timezone
from datetime import timedelta
from restaurants.models import Restaurant, MenuItem
from orders.models import Order, OrderItem
from favorites.models import Favorite
from restaurants.serializers import RestaurantSerializer, MenuItemSerializer

class RecommendationAPIView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        user = request.user if request.user.is_authenticated else None
        
        # 1. Trending in Bengaluru (Top rated & most ordered)
        trending_restaurants = Restaurant.objects.filter(is_active=True).order_by('-rating')[:5]
        
        # 2. Popular Near You (mock logic: just highly rated in a specific area, or fallback to all)
        popular_near_you = Restaurant.objects.filter(is_active=True).order_by('?')[:5] # Random for mock, in real we use location

        response_data = {
            "trending_in_bengaluru": RestaurantSerializer(trending_restaurants, many=True).data,
            "popular_near_you": RestaurantSerializer(popular_near_you, many=True).data,
        }

        if user:
            # 3. Recommended For You (based on favorites or past orders)
            favorite_restaurant_ids = Favorite.objects.filter(user=user).values_list('restaurant_id', flat=True)
            recommended = Restaurant.objects.filter(id__in=favorite_restaurant_ids).order_by('-rating')[:5]
            if not recommended.exists():
                recommended = trending_restaurants # fallback
            
            response_data["recommended_for_you"] = RestaurantSerializer(recommended, many=True).data
            
            # 4. Because You Ordered ...
            last_order = Order.objects.filter(user=user).order_by('-created_at').first()
            if last_order:
                # Get category from last order
                last_items = OrderItem.objects.filter(order=last_order)
                if last_items.exists():
                    category_name = last_items.first().menu_item.category.name
                    similar_items = MenuItem.objects.filter(category__name=category_name).order_by('?')[:5]
                    response_data[f"because_you_ordered_{category_name.lower().replace(' ', '_')}"] = MenuItemSerializer(similar_items, many=True).data

        return Response(response_data)

class AdminDashboardAPIView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        now = timezone.now()
        thirty_days_ago = now - timedelta(days=30)
        
        recent_orders = Order.objects.filter(created_at__gte=thirty_days_ago)
        
        total_orders = recent_orders.count()
        total_revenue = recent_orders.aggregate(Sum('total_amount'))['total_amount__sum'] or 0
        
        top_restaurants = Restaurant.objects.annotate(order_count=Count('orders')).order_by('-order_count')[:5]
        
        # Most ordered foods
        most_ordered_items = OrderItem.objects.values('menu_item__name').annotate(total_quantity=Sum('quantity')).order_by('-total_quantity')[:5]
        
        return Response({
            "total_orders_30d": total_orders,
            "total_revenue_30d": total_revenue,
            "top_restaurants": [{"name": r.name, "orders": r.order_count} for r in top_restaurants],
            "most_ordered_foods": list(most_ordered_items)
        })
