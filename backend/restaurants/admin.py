from django.contrib import admin
from .models import Restaurant, Category, MenuItem

@admin.register(Restaurant)
class RestaurantAdmin(admin.ModelAdmin):
    list_display = ('name', 'owner', 'location_area', 'rating', 'is_active')
    list_filter = ('is_active', 'location_area')
    search_fields = ('name', 'location_area')

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'restaurant')
    list_filter = ('restaurant',)
    search_fields = ('name', 'restaurant__name')

@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ('name', 'restaurant', 'category', 'price', 'is_veg', 'is_available')
    list_filter = ('is_veg', 'is_available', 'restaurant', 'category')
    search_fields = ('name', 'restaurant__name', 'category__name')
