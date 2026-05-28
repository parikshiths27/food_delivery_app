from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Cart, CartItem, Order, OrderItem, Coupon, Payment
from .serializers import CartSerializer, CartItemSerializer, OrderSerializer, CouponSerializer
from restaurants.models import MenuItem

class CartViewSet(viewsets.ModelViewSet):
    serializer_class = CartSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Cart.objects.filter(user=self.request.user)

    def get_object(self):
        cart, created = Cart.objects.get_or_create(user=self.request.user)
        return cart

    @action(detail=False, methods=['post'])
    def add_item(self, request):
        cart = self.get_object()
        menu_item_id = request.data.get('menu_item_id')
        quantity = int(request.data.get('quantity', 1))

        try:
            menu_item = MenuItem.objects.get(id=menu_item_id)
        except MenuItem.DoesNotExist:
            return Response({'error': 'Menu item not found'}, status=status.HTTP_404_NOT_FOUND)

        cart_item, created = CartItem.objects.get_or_create(cart=cart, menu_item=menu_item)
        if not created:
            cart_item.quantity += quantity
        else:
            cart_item.quantity = quantity
        cart_item.save()

        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=['post'])
    def remove_item(self, request):
        cart = self.get_object()
        cart_item_id = request.data.get('cart_item_id')
        try:
            cart_item = CartItem.objects.get(id=cart_item_id, cart=cart)
            cart_item.delete()
        except CartItem.DoesNotExist:
            return Response({'error': 'Item not found in cart'}, status=status.HTTP_404_NOT_FOUND)
        
        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=['post'])
    def update_quantity(self, request):
        cart = self.get_object()
        menu_item_id = request.data.get('menu_item_id')
        cart_item_id = request.data.get('cart_item_id')
        quantity = int(request.data.get('quantity', 1))

        if cart_item_id:
            try:
                cart_item = CartItem.objects.get(id=cart_item_id, cart=cart)
                if quantity < 1:
                    cart_item.delete()
                else:
                    cart_item.quantity = quantity
                    cart_item.save()
            except CartItem.DoesNotExist:
                return Response({'error': 'Item not found in cart'}, status=status.HTTP_404_NOT_FOUND)
        elif menu_item_id:
            if quantity < 1:
                CartItem.objects.filter(cart=cart, menu_item_id=menu_item_id).delete()
            else:
                cart_item, created = CartItem.objects.get_or_create(cart=cart, menu_item_id=menu_item_id)
                cart_item.quantity = quantity
                cart_item.save()
        else:
            return Response({'error': 'Must provide either menu_item_id or cart_item_id'}, status=status.HTTP_400_BAD_REQUEST)

        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=['post'])
    def clear(self, request):
        cart = self.get_object()
        cart.items.all().delete()
        return Response(CartSerializer(cart).data)

class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role in ['Admin', 'RestaurantOwner']:
            return Order.objects.all() # In a real app, filter by restaurant for owners
        return Order.objects.filter(user=self.request.user).order_by('-created_at')

    def perform_create(self, serializer):
        items_data = self.request.data.get('items', [])
        
        total = 0
        order_items_to_create = []
        
        if items_data:
            for item_data in items_data:
                menu_item = MenuItem.objects.get(id=item_data.get('menu_item_id') or item_data.get('id'))
                quantity = int(item_data.get('quantity', 1))
                total += menu_item.price * quantity
                order_items_to_create.append({
                    'menu_item': menu_item,
                    'quantity': quantity,
                    'price': menu_item.price
                })
        else:
            # Fallback to backend cart
            try:
                cart = Cart.objects.get(user=self.request.user)
                for item in cart.items.all():
                    total += item.menu_item.price * item.quantity
                    order_items_to_create.append({
                        'menu_item': item.menu_item,
                        'quantity': item.quantity,
                        'price': item.menu_item.price
                    })
                cart.items.all().delete()
            except Cart.DoesNotExist:
                pass
                
        order = serializer.save(user=self.request.user, total_amount=total)
        
        for item in order_items_to_create:
            OrderItem.objects.create(
                order=order,
                menu_item=item['menu_item'],
                quantity=item['quantity'],
                price_at_time_of_order=item['price']
            )
            
        Payment.objects.create(order=order, amount=total)

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get('status')
        if new_status in dict(Order.STATUS_CHOICES):
            order.status = new_status
            if new_status == 'Out for Delivery':
                if not order.delivery_agent:
                    from accounts.models import User
                    agent = User.objects.filter(role='DeliveryAgent').first()
                    if not agent:
                        agent, _ = User.objects.get_or_create(
                            email='agent@nammabites.com',
                            defaults={
                                'username': 'ravi_agent',
                                'first_name': 'Ravi',
                                'last_name': 'Kumar',
                                'role': 'DeliveryAgent'
                            }
                        )
                    order.delivery_agent = agent
                
                from django.utils import timezone
                order.status_updated_at = timezone.now()
                order.agent_lat = order.restaurant.latitude
                order.agent_lng = order.restaurant.longitude
            
            order.save()
            return Response(OrderSerializer(order).data)
        return Response({'error': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['get'])
    def tracking(self, request, pk=None):
        order = self.get_object()
        
        customer_lat = 12.9784
        customer_lng = 77.6408
        restaurant_lat = 12.9718
        restaurant_lng = 77.6411
        
        if order.delivery_address and order.delivery_address.latitude:
            customer_lat = float(order.delivery_address.latitude)
            customer_lng = float(order.delivery_address.longitude)
            
        if order.restaurant and order.restaurant.latitude:
            restaurant_lat = float(order.restaurant.latitude)
            restaurant_lng = float(order.restaurant.longitude)
            
        agent_lat = restaurant_lat
        agent_lng = restaurant_lng
        eta = 12
        distance = 3.2
        
        if order.status == 'Out for Delivery':
            from django.utils import timezone
            elapsed = 0
            if order.status_updated_at:
                elapsed = (timezone.now() - order.status_updated_at).total_seconds()
            
            trip_duration = 90.0
            fraction = min(1.0, elapsed / trip_duration)
            
            agent_lat = restaurant_lat + (customer_lat - restaurant_lat) * fraction
            agent_lng = restaurant_lng + (customer_lng - restaurant_lng) * fraction
            
            from decimal import Decimal
            order.agent_lat = Decimal(str(agent_lat))
            order.agent_lng = Decimal(str(agent_lng))
            order.save()
            
            eta = max(0, int(12 * (1.0 - fraction)))
            distance = round(max(0.0, 3.2 * (1.0 - fraction)), 1)
        elif order.status == 'Delivered':
            agent_lat = customer_lat
            agent_lng = customer_lng
            eta = 0
            distance = 0.0
            
        return Response({
            'agent_lat': agent_lat,
            'agent_lng': agent_lng,
            'customer_lat': customer_lat,
            'customer_lng': customer_lng,
            'restaurant_lat': restaurant_lat,
            'restaurant_lng': restaurant_lng,
            'eta': eta,
            'distance': distance
        })

    @action(detail=True, methods=['post'])
    def process_payment(self, request, pk=None):
        order = self.get_object()
        payment_method = request.data.get('payment_method', 'Credit Card')
        
        try:
            payment = order.payment
            payment.status = 'Completed'
            payment.payment_method = payment_method
            payment.save()
            
            order.status = 'Accepted' # Or whatever status signifies paid
            order.save()
            
            return Response(OrderSerializer(order).data)
        except Payment.DoesNotExist:
            return Response({'error': 'No pending payment found for this order'}, status=status.HTTP_404_NOT_FOUND)

class CouponViewSet(viewsets.ModelViewSet):
    queryset = Coupon.objects.all()
    serializer_class = CouponSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
