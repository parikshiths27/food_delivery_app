from rest_framework import serializers
from .models import Cart, CartItem, Order, OrderItem, Coupon, Payment
from restaurants.serializers import MenuItemSerializer, RestaurantSerializer
from accounts.serializers import AddressSerializer, UserSerializer

class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = '__all__'

class CartItemSerializer(serializers.ModelSerializer):
    menu_item_details = MenuItemSerializer(source='menu_item', read_only=True)
    
    class Meta:
        model = CartItem
        fields = ['id', 'cart', 'menu_item', 'menu_item_details', 'quantity']
        read_only_fields = ['cart']

class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_amount = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ['id', 'user', 'items', 'total_amount']

    def get_total_amount(self, obj):
        return sum(item.menu_item.price * item.quantity for item in obj.items.all() if item.menu_item)

class OrderItemSerializer(serializers.ModelSerializer):
    menu_item_details = MenuItemSerializer(source='menu_item', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'order', 'menu_item', 'menu_item_details', 'quantity', 'price_at_time_of_order']
        read_only_fields = ['order', 'price_at_time_of_order']

class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'
        read_only_fields = ['order', 'amount']

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    restaurant_details = RestaurantSerializer(source='restaurant', read_only=True)
    delivery_address_details = AddressSerializer(source='delivery_address', read_only=True)
    user_details = UserSerializer(source='user', read_only=True)
    payment = PaymentSerializer(read_only=True)
    
    class Meta:
        model = Order
        fields = '__all__'
        read_only_fields = ['user', 'total_amount', 'status']
