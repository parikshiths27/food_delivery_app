import os
import django
import sys
from datetime import datetime, timedelta

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from restaurants.models import Restaurant, Category, MenuItem
from accounts.models import User, Address
from orders.models import Coupon

def seed_db():
    print("Clearing existing data...")
    Restaurant.objects.all().delete()
    User.objects.all().delete()
    Coupon.objects.all().delete()
    Address.objects.all().delete()
    
    # 1. Create Owner User
    owner, created = User.objects.get_or_create(
        email='owner@nammabites.com',
        defaults={
            'username': 'namma_owner',
            'first_name': 'Namma',
            'last_name': 'Owner',
            'role': 'RestaurantOwner'
        }
    )
    if created or owner:
        owner.set_password('password123')
        owner.save()

    # 2. Create Test Customer User
    customer, created = User.objects.get_or_create(
        email='customer@nammabites.com',
        defaults={
            'username': 'customer',
            'first_name': 'Karthik',
            'last_name': 'Gowda',
            'role': 'Admin',
            'phone_number': '9876543210',
            'is_staff': True,
            'is_superuser': True
        }
    )
    if created or customer:
        customer.role = 'Admin'
        customer.is_staff = True
        customer.is_superuser = True
        customer.set_password('password123')
        customer.save()

    # 3. Create Default Saved Address for Test Customer
    Address.objects.create(
        user=customer,
        street_address="102, 4th Cross, 12th Main Rd, Indiranagar",
        city="Bengaluru",
        state="Karnataka",
        pincode="560038",
        latitude=12.9784,
        longitude=77.6408,
        is_default=True
    )
    Address.objects.create(
        user=customer,
        street_address="Flat 405, Block B, Raheja Residency, Koramangala",
        city="Bengaluru",
        state="Karnataka",
        pincode="560034",
        latitude=12.9335,
        longitude=77.6244,
        is_default=False
    )
    print("Seeded standard user (customer / password123) and default addresses with geolocations.")

    # 4. Create Active Coupons
    Coupon.objects.create(
        code="BLR50",
        discount_percentage=50.00,
        expiry_date=datetime.now() + timedelta(days=30),
        minimum_order_amount=200.00,
        is_active=True
    )
    Coupon.objects.create(
        code="WELCOME20",
        discount_percentage=20.00,
        expiry_date=datetime.now() + timedelta(days=30),
        minimum_order_amount=150.00,
        is_active=True
    )
    Coupon.objects.create(
        code="BENGALURU",
        discount_percentage=30.00,
        expiry_date=datetime.now() + timedelta(days=30),
        minimum_order_amount=300.00,
        is_active=True
    )
    print("Seeded active coupons (BLR50, WELCOME20, BENGALURU).")

    # 5. Define Cuisine-specific Menu Items
    menus = {
        "biryani_north": {
            "Starters": [
                {"name": "Guntur Chicken Kabab", "desc": "Crispy and spicy deep-fried chicken marinated in traditional Andhra spices.", "price": 220, "veg": False, "img": "https://images.unsplash.com/photo-1606755962773-d324e0a13086?q=80&w=300"},
                {"name": "Paneer Tikka Angare", "desc": "Fresh cottage cheese cubes marinated in spiced yogurt and grilled in a clay oven.", "price": 190, "veg": True, "img": "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?q=80&w=300"},
                {"name": "Pepper Chicken Fry", "desc": "Juicy chicken bites tossed with fresh ground black pepper, curry leaves, and green chillies.", "price": 240, "veg": False, "img": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?q=80&w=300"},
                {"name": "Veg Seekh Kabab", "desc": "Minced vegetables and cottage cheese skewers flavored with exotic herbs and spices.", "price": 180, "veg": True, "img": "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?q=80&w=300"},
                {"name": "Spicy Gobi Manchurian", "desc": "Deep fried cauliflower florets tossed in a sweet, sour, and spicy Manchurian sauce.", "price": 160, "veg": True, "img": "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?q=80&w=300"}
            ],
            "Main Course": [
                {"name": "Butter Chicken Masala", "desc": "Tandoori grilled chicken chunks simmered in a rich, creamy, and buttery tomato gravy.", "price": 290, "veg": False, "img": "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?q=80&w=300"},
                {"name": "Paneer Butter Masala", "desc": "Paneer cubes cooked in a velvety tomato, onion, and cashew gravy finished with cream.", "price": 260, "veg": True, "img": "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?q=80&w=300"},
                {"name": "Andhra Chicken Curry", "desc": "Traditional, hot, and spicy chicken curry prepared with a special house-made spice blend.", "price": 280, "veg": False, "img": "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?q=80&w=300"},
                {"name": "Dal Makhani Double", "desc": "Slow-cooked black lentils and red kidney beans enriched with butter and cream.", "price": 210, "veg": True, "img": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=300"},
                {"name": "Veg Kadai Special", "desc": "Assorted fresh vegetables tossed in a spicy kadai gravy with freshly pounded spices.", "price": 220, "veg": True, "img": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=300"}
            ],
            "Biryani Specials": [
                {"name": "Special Boneless Chicken Biryani", "desc": "Basmati rice layered with juicy, spicy boneless chicken pieces and cooked on dum.", "price": 310, "veg": False, "img": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=300"},
                {"name": "Iconic Mutton Dum Biryani", "desc": "Rich, fragrant rice layered with tender chunks of seasoned baby goat meat.", "price": 380, "veg": False, "img": "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?q=80&w=300"},
                {"name": "Paneer Tikka Biryani", "desc": "Tandoori paneer tikka tossed in masala and layered with premium fragrant basmati rice.", "price": 270, "veg": True, "img": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=300"},
                {"name": "Fragrant Veg Dum Biryani", "desc": "Fresh seasonal vegetables marinated in traditional spices and slow cooked with basmati rice.", "price": 240, "veg": True, "img": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=300"}
            ],
            "Breads & Accompaniments": [
                {"name": "Butter Naan", "desc": "Soft, tandoor-baked flatbread glazed with premium fresh butter.", "price": 60, "veg": True, "img": "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?q=80&w=300"},
                {"name": "Garlic Naan", "desc": "Soft flatbread flavored with minced garlic and baked in a clay oven.", "price": 75, "veg": True, "img": "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?q=80&w=300"},
                {"name": "Double Ka Meetha", "desc": "Saffron-infused bread pudding garnished with roasted nuts and edible silver foil.", "price": 120, "veg": True, "img": "https://images.unsplash.com/photo-1587314168485-3236d6710814?q=80&w=300"}
            ]
        },
        "cafe_burgers": {
            "Signature Burgers": [
                {"name": "Classic Gourmet Cheese Burger", "desc": "Juicy prime patty with aged cheddar, caramelized onions, house sauce, and butter pickles.", "price": 280, "veg": False, "img": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=300"},
                {"name": "Ultimate Veggie Crunch Burger", "desc": "Crispy vegetable patty topped with sliced jalapenos, swiss cheese, and tangy chipotle mayo.", "price": 240, "veg": True, "img": "https://images.unsplash.com/photo-1521305916504-4a1121188589?q=80&w=300"},
                {"name": "Spicy Peri Peri Chicken Burger", "desc": "Batter-fried chicken thigh tossed in peri-peri seasoning with lettuce, onions, and spicy sauce.", "price": 290, "veg": False, "img": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=300"},
                {"name": "Peri Peri Grilled Wrap", "desc": "Spiced chicken/paneer chunks wrapped in a warm tortilla with crunchy lettuce and herb yogurt.", "price": 220, "veg": False, "img": "https://images.unsplash.com/photo-1626700051175-6518c4793f4f?q=80&w=300"}
            ],
            "Munchies & Sides": [
                {"name": "Golden Salted Fries", "desc": "Perfectly cut premium potatoes, double fried and seasoned with sea salt.", "price": 120, "veg": True, "img": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?q=80&w=300"},
                {"name": "Peri Peri Seasoned Fries", "desc": "Crispy golden fries tossed in our signature fiery peri peri spice mix.", "price": 140, "veg": True, "img": "https://images.unsplash.com/photo-1576107232684-1279f390859f?q=80&w=300"},
                {"name": "Cheesy Loaded Nachos", "desc": "Tortilla chips drenched in hot cheese sauce, fresh salsa, guacamole, and sour cream.", "price": 180, "veg": True, "img": "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?q=80&w=300"},
                {"name": "Crispy Onion Rings", "desc": "Thick-cut fresh onion rings batter-dipped and panko-crusted, served with ranch.", "price": 130, "veg": True, "img": "https://images.unsplash.com/photo-1639024471283-2bc7b3c6a267?q=80&w=300"}
            ],
            "Decadent Desserts": [
                {"name": "Chocolate Mud Cake", "desc": "Rich, dense, and moist chocolate cake layered with dark chocolate ganache.", "price": 180, "veg": True, "img": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=300"},
                {"name": "New York Blueberry Cheesecake", "desc": "Classic creamy cheesecake on a buttery graham cracker crust with sweet blueberry compote.", "price": 220, "veg": True, "img": "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?q=80&w=300"},
                {"name": "Sizzling Brownie with Ice Cream", "desc": "Fudgy hot chocolate brownie served on a sizzling hot plate with vanilla ice cream and hot fudge.", "price": 240, "veg": True, "img": "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=300"}
            ],
            "Thick Shakes & Drinks": [
                {"name": "Belgian Chocolate Shake", "desc": "Thick shake crafted with premium Belgian cocoa, ice cream, and dark chocolate chips.", "price": 170, "veg": True, "img": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=300"},
                {"name": "Alphonso Mango Shake", "desc": "Rich summer shake made with fresh Alphonso mango pulp and vanilla bean ice cream.", "price": 180, "veg": True, "img": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=300"},
                {"name": "Premium Cold Coffee", "desc": "Perfectly balanced double shot espresso blended with chilled milk and vanilla gelato.", "price": 150, "veg": True, "img": "https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=300"},
                {"name": "Fresh Lime Mint Soda", "desc": "Refreshing fizzy drink made with freshly squeezed lime juice, mint leaves, and rock salt.", "price": 90, "veg": True, "img": "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=300"}
            ]
        },
        "south_indian": {
            "Idli & Vada Specials": [
                {"name": "Ghee Podi Idli", "desc": "Soft button idlis smeared with hot ghee and our signature gunpowder spice mix.", "price": 120, "veg": True, "img": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=300"},
                {"name": "Crispy Medu Vada (2 Pcs)", "desc": "Traditional deep-fried lentil donuts served with coconut chutney and piping hot sambar.", "price": 90, "veg": True, "img": "https://images.unsplash.com/photo-1589301760014-d929f39ce9b0?q=80&w=300"},
                {"name": "Sambar Button Idli Bowl", "desc": "Mini steamed rice cakes drowned in an aromatic lentil sambar and finished with pure ghee.", "price": 110, "veg": True, "img": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=300"}
            ],
            "South Indian / Dosa": [
                {"name": "Masala Dosa", "desc": "Crispy golden crepe with spicy red chutney spread and stuffed with spiced mashed potato.", "price": 80, "veg": True, "img": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=300"},
                {"name": "Set Dosa", "desc": "Spongy, soft, and thick dosas served in a set of three with delicious veg kurma and coconut chutney.", "price": 80, "veg": True, "img": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=300"},
                {"name": "Rava Dosa", "desc": "Crispy and lacy crepe made from semolina, rice flour, and spices, served with fresh coconut chutney.", "price": 85, "veg": True, "img": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=300"},
                {"name": "Butter Dosa", "desc": "Golden brown crispy crepe roasted in pure premium butter, served with potato sagu and sambar.", "price": 90, "veg": True, "img": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=300"},
                {"name": "Benne Masala Dosa", "desc": "Davangere style butter masala dosa, extremely crispy on the outside and soft inside.", "price": 95, "veg": True, "img": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=300"},
                {"name": "Mysore Masala Dosa", "desc": "Crispy dosa with a layer of special spicy Mysore chutney spread on the inside, stuffed with spiced potato mash.", "price": 95, "veg": True, "img": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=300"},
                {"name": "Onion Rava Dosa", "desc": "Lacy rava dosa sprinkled with finely chopped fresh onions, coriander, and green chillies.", "price": 90, "veg": True, "img": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=300"},
                {"name": "Podi Dosa", "desc": "Crispy dosa smeared with spiced lentil powder (gunpowder) and pure ghee.", "price": 95, "veg": True, "img": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=300"},
                {"name": "Uthappam", "desc": "Thick rice pancake topped with fresh vegetables, coriander, and green chillies.", "price": 85, "veg": True, "img": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=300"},
                {"name": "Ghee Roast", "desc": "Paper-thin extra large crispy crepe roasted to perfection in pure cow ghee.", "price": 95, "veg": True, "img": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=300"}
            ],
            "Traditional Mains": [
                {"name": "Royal Bisi Bele Bath", "desc": "Flavory hot lentil rice cooked with signature spices, tamarind, and fresh vegetables.", "price": 130, "veg": True, "img": "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?q=80&w=300"},
                {"name": "Khara Bath & Kesari Duo", "desc": "The quintessential Chow Chow Bath — half spicy rava upma and half sweet pineapple halwa.", "price": 120, "veg": True, "img": "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?q=80&w=300"},
                {"name": "Home Style Curd Rice", "desc": "Soothing soft rice mixed with fresh yogurt and tempered with mustard seeds, curry leaves, and ginger.", "price": 100, "veg": True, "img": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=300"}
            ],
            "Traditional Sweets": [
                {"name": "Special Kaju Katli (250g)", "desc": "Delicate diamond-shaped cashew fudge made with premium cashew meal and silver leaf.", "price": 280, "veg": True, "img": "https://images.unsplash.com/photo-1587314168485-3236d6710814?q=80&w=300"},
                {"name": "Ghee Mysore Pak", "desc": "Traditional rich sweet made with roasted gram flour, loaded with pure clarified butter.", "price": 150, "veg": True, "img": "https://images.unsplash.com/photo-1587314168485-3236d6710814?q=80&w=300"},
                {"name": "Hot Golden Jalebi", "desc": "Crispy deep-fried spiral batter soaked in thick saffron cardamom syrup.", "price": 120, "veg": True, "img": "https://images.unsplash.com/photo-1587314168485-3236d6710814?q=80&w=300"}
            ],
            "Hot Beverages": [
                {"name": "Traditional Bengaluru Filter Coffee", "desc": "Authentic strong decoction coffee frothed with thick boiling milk in brass tumbler and dabarah.", "price": 40, "veg": True, "img": "https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=300"},
                {"name": "Special Cardamom Tea", "desc": "Milk tea brewed with freshly crushed cardamom pods and organic tea leaves.", "price": 35, "veg": True, "img": "https://images.unsplash.com/photo-1576092768241-dec231879fc3?q=80&w=300"}
            ]
        },
        "pizza_italian": {
            "Classic Pizzas": [
                {"name": "Double Cheese Margherita Pizza", "desc": "Loaded with extra fresh liquid mozzarella cheese on an herb-infused classic tomato sauce base.", "price": 320, "veg": True, "img": "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=300"},
                {"name": "Farmhouse Veggie Supreme Pizza", "desc": "Topped with crunchy onions, capsicum, tomatoes, mushrooms, and golden baby corn.", "price": 380, "veg": True, "img": "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=300"},
                {"name": "Spicy Peppy Paneer Pizza", "desc": "Succulent paneer tikka, red paprika, and capsicum with signature dynamic pizza sauce.", "price": 390, "veg": True, "img": "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=300"},
                {"name": "Classic Pepperoni Pizza", "desc": "Authentic smoked pepperoni slices with mozzarella cheese and Italian tomato paste.", "price": 460, "veg": False, "img": "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=300"}
            ],
            "Sides & Appetizers": [
                {"name": "Signature Garlic Breadstix", "desc": "Freshly baked buttery breadsticks flavored with herbs and garlic, served with jalapeno cheese dip.", "price": 130, "veg": True, "img": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?q=80&w=300"},
                {"name": "Stuffed Garlic Bread Double", "desc": "Garlic bread stuffed with mozzarella, sweet corn, and hot green chillies.", "price": 160, "veg": True, "img": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?q=80&w=300"},
                {"name": "Seasoned Potato Wedges", "desc": "Baked golden potato wedges dusted with Italian dry oregano and garlic powder.", "price": 110, "veg": True, "img": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?q=80&w=300"}
            ],
            "Gourmet Pastas": [
                {"name": "Creamy Veg Alfredo Pasta", "desc": "Penne pasta tossed in rich white cheese sauce with mushrooms, broccoli, and olives.", "price": 240, "veg": True, "img": "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?q=80&w=300"},
                {"name": "Spicy Chicken Arrabiata Pasta", "desc": "Penne pasta in hot and tangy red tomato sauce with grilled chicken, garlic, and red pepper flakes.", "price": 270, "veg": False, "img": "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?q=80&w=300"}
            ],
            "Sweet Treats & Drinks": [
                {"name": "Warm Choco Lava Cake", "desc": "Delicious chocolate cake with a rich liquid chocolate core that flows upon slicing.", "price": 120, "veg": True, "img": "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=300"},
                {"name": "Cold Pepsi Can (330ml)", "desc": "Carbonated sweet cola soft drink served chilled.", "price": 50, "veg": True, "img": "https://images.unsplash.com/photo-1629203851122-3726ecdf080e?q=80&w=300"},
                {"name": "Mirinda Orange (330ml)", "desc": "Sweet fizzy orange soda.", "price": 50, "veg": True, "img": "https://images.unsplash.com/photo-1629203851122-3726ecdf080e?q=80&w=300"}
            ]
        },
        "mexican_healthy": {
            "Burritos & Wraps": [
                {"name": "Gourmet Cheesy Chicken Burrito", "desc": "Grilled chicken, cilantro lime rice, pinto beans, fresh salsa, and hot liquid cheese rolled in warm tortilla.", "price": 260, "veg": False, "img": "https://images.unsplash.com/photo-1562059390-a761a084768e?q=80&w=300"},
                {"name": "Spicy Chipotle Veggie Burrito", "desc": "Fajita peppers, lime rice, black beans, pico de gallo, and spicy chipotle cream.", "price": 230, "veg": True, "img": "https://images.unsplash.com/photo-1562059390-a761a084768e?q=80&w=300"},
                {"name": "Paneer Tikka Burrito Wrap", "desc": "Spiced paneer chunks, kidney beans, and sweet corn with southwest sour cream.", "price": 240, "veg": True, "img": "https://images.unsplash.com/photo-1562059390-a761a084768e?q=80&w=300"}
            ],
            "Rice Bowls & Salads": [
                {"name": "BBQ Shredded Chicken Bowl", "desc": "Tender chicken shredded in BBQ sauce, served over brown rice with black beans and corn.", "price": 280, "veg": False, "img": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=300"},
                {"name": "Crunchy Protein Salad Bowl", "desc": "Assorted greens, sprouts, cherry tomatoes, cucumbers, walnuts, and cottage cheese tossed in olive oil vinaigrette.", "price": 240, "veg": True, "img": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=300"},
                {"name": "Southwest Paneer Rice Bowl", "desc": "Spiced paneer cubes, black beans, corn, rice, and guacamole topped with tortilla chips.", "price": 260, "veg": True, "img": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=300"}
            ],
            "Tacos & Quesadillas": [
                {"name": "Crispy Grilled Chicken Tacos (3 Pcs)", "desc": "Hard shell tacos filled with spiced chicken, lettuce, cheddar, and tomato salsa.", "price": 210, "veg": False, "img": "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?q=80&w=300"},
                {"name": "Soft Double Cheese Quesadilla", "desc": "Toasted flour tortilla loaded with mixed cheeses and served with fresh guacamole.", "price": 190, "veg": True, "img": "https://images.unsplash.com/photo-1615870216519-2f9fa575fa5c?q=80&w=300"}
            ],
            "Mexican Munchies": [
                {"name": "Chips & Fresh Tomato Salsa", "desc": "Crispy corn tortilla chips paired with freshly made diced tomato, onion, cilantro salsa.", "price": 120, "veg": True, "img": "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?q=80&w=300"},
                {"name": "Chips & Guacamole Double", "desc": "Crispy corn tortilla chips paired with our classic rich guacamole made from Haas avocados.", "price": 170, "veg": True, "img": "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?q=80&w=300"},
                {"name": "Cinnamon Sugar Churros", "desc": "Crispy deep-fried dough pastry straws dusted in cinnamon sugar, served with chocolate syrup.", "price": 140, "veg": True, "img": "https://images.unsplash.com/photo-1587314168485-3236d6710814?q=80&w=300"}
            ],
            "Cold Beverages": [
                {"name": "Organic Hibiscus Ice Tea", "desc": "Freshly brewed herbal hibiscus tea sweetened with raw cane sugar.", "price": 90, "veg": True, "img": "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=300"},
                {"name": "Fresh Mint Limeade", "desc": "Zesty cold lemonade infused with fresh mint extract.", "price": 85, "veg": True, "img": "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=300"}
            ]
        },
        "chinese_asian": {
            "Soup & Starters": [
                {"name": "Hot & Sour Veg Soup", "desc": "Spicy and tangy vegetable broth packed with mushrooms, carrots, tofu, and bamboo shoots.", "price": 110, "veg": True, "img": "https://images.unsplash.com/photo-1547592165-e1d17fed6006?q=80&w=300"},
                {"name": "Crispy Vegetable Spring Rolls", "desc": "Golden fried rolls filled with seasoned shredded cabbage, carrots, glass noodles, served with sweet chilli sauce.", "price": 160, "veg": True, "img": "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=300"},
                {"name": "Chilli Baby Corn Crunch", "desc": "Crispy fried baby corn tossed in a dark soy, onion, ginger, and green chilli glaze.", "price": 180, "veg": True, "img": "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?q=80&w=300"},
                {"name": "Golden Drumsticks (4 Pcs)", "desc": "Succulent chicken lollipops batter-fried to absolute crispness and tossed in spicy Szechuan sauce.", "price": 240, "veg": False, "img": "https://images.unsplash.com/photo-1606755962773-d324e0a13086?q=80&w=300"}
            ],
            "Noodles & Rice": [
                {"name": "Classic Veg Hakka Noodles", "desc": "Stir-fried soft noodles tossed with bell peppers, carrots, spring onions, and light soy sauce.", "price": 190, "veg": True, "img": "https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=300"},
                {"name": "Spicy Schezwan Chicken Noodles", "desc": "Stir-fried noodles with chicken, egg, and vegetables tossed in our hot fiery house-made Schezwan paste.", "price": 230, "veg": False, "img": "https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=300"},
                {"name": "Fragrant Chicken Fried Rice", "desc": "Stir-fried rice with fluffy eggs, shredded chicken, peas, and green onions cooked on high wok flame.", "price": 220, "veg": False, "img": "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?q=80&w=300"}
            ],
            "Wok Tossed Gravies": [
                {"name": "Gobi Manchurian Gravy Special", "desc": "Crispy cauliflower florets simmered in a dark soy cilantro ginger gravy.", "price": 200, "veg": True, "img": "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?q=80&w=300"},
                {"name": "Classic Chilli Chicken Gravy", "desc": "Boneless chicken chunks tossed with bell peppers and onions in a traditional dark spicy soy gravy.", "price": 250, "veg": False, "img": "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?q=80&w=300"}
            ],
            "Dim Sum & Baos": [
                {"name": "Steamed Crystal Veg Dim Sums", "desc": "Thin transcluent wrapper filled with minced exotic seasonal vegetables and steamed.", "price": 170, "veg": True, "img": "https://images.unsplash.com/photo-1563245372-f21724e3856d?q=80&w=300"},
                {"name": "Steamed Chicken Momos", "desc": "Himalayan-style momos filled with perfectly spiced minced chicken, served with dynamic garlic-tomato dip.", "price": 190, "veg": False, "img": "https://images.unsplash.com/photo-1563245372-f21724e3856d?q=80&w=300"}
            ],
            "Cold Refreshers": [
                {"name": "Thai Peach Ice Tea", "desc": "Brewed black tea infused with sweet peach extract and served over ice.", "price": 95, "veg": True, "img": "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=300"}
            ]
        }
    }

    # 6. Restaurant Core Data Definition (17 बेंगलुरु Restaurants)
    restaurants_data = [
        {
            "name": "Meghana Foods",
            "cuisine": "Andhra · Biryani · North Indian",
            "area": "Indiranagar",
            "address": "124, 1st Stage, Double Road, Indiranagar, Bengaluru",
            "cost": 500, "time": 25, "rating": 4.6, "pure_veg": False, "menu_type": "biryani_north",
            "img": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=600",
            "lat": 12.9716, "lng": 77.6410
        },
        {
            "name": "Truffles",
            "cuisine": "Burgers · Cafe · Continental",
            "area": "Koramangala",
            "address": "22, 5th Block, Jyoti Nivas College Road, Koramangala, Bengaluru",
            "cost": 450, "time": 28, "rating": 4.5, "pure_veg": False, "menu_type": "cafe_burgers",
            "img": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600",
            "lat": 12.9335, "lng": 77.6244
        },
        {
            "name": "Empire Restaurant",
            "cuisine": "North Indian · Kebabs · Biryani",
            "area": "Koramangala",
            "address": "103, Industrial Area, 5th Block, Koramangala, Bengaluru",
            "cost": 450, "time": 28, "rating": 4.3, "pure_veg": False, "menu_type": "biryani_north",
            "img": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600",
            "lat": 12.9348, "lng": 77.6139
        },
        {
            "name": "Rameshwaram Cafe",
            "cuisine": "South Indian · Quick Service · Sweets",
            "area": "Indiranagar",
            "address": "12th Main Road, Indiranagar, Bengaluru",
            "cost": 200, "time": 15, "rating": 4.7, "pure_veg": True, "menu_type": "south_indian",
            "img": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=600",
            "lat": 12.971899, "lng": 77.641151
        },
        {
            "name": "Nagarjuna",
            "cuisine": "Andhra · Traditional Meals · Biryani",
            "area": "MG Road",
            "address": "44, Residency Road, MG Road, Bengaluru",
            "cost": 600, "time": 30, "rating": 4.5, "pure_veg": False, "menu_type": "biryani_north",
            "img": "https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?q=80&w=600",
            "lat": 12.9723, "lng": 77.6083
        },
        {
            "name": "Leon Grill",
            "cuisine": "Burgers · Wraps · Grilled Chicken",
            "area": "HSR Layout",
            "address": "14th Main Rd, Sector 7, HSR Layout, Bengaluru",
            "cost": 400, "time": 20, "rating": 4.2, "pure_veg": False, "menu_type": "cafe_burgers",
            "img": "https://images.unsplash.com/photo-1521305916504-4a1121188589?q=80&w=600",
            "lat": 12.9112, "lng": 77.6385
        },
        {
            "name": "Vidyarthi Bhavan",
            "cuisine": "Traditional South Indian · Dosa · Coffee",
            "area": "Jayanagar",
            "address": "Gandhi Bazaar Main Road, Basavanagudi near Jayanagar, Bengaluru",
            "cost": 150, "time": 30, "rating": 4.8, "pure_veg": True, "menu_type": "south_indian",
            "img": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=600",
            "lat": 12.9436, "lng": 77.5739
        },
        {
            "name": "Mani’s Dum Biryani",
            "cuisine": "Authentic Biryani · Mughlai",
            "area": "Whitefield",
            "address": "Whitefield Main Road, near ITPL, Whitefield, Bengaluru",
            "cost": 350, "time": 25, "rating": 4.3, "pure_veg": False, "menu_type": "biryani_north",
            "img": "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?q=80&w=600",
            "lat": 12.9698, "lng": 77.7499
        },
        {
            "name": "California Burrito",
            "cuisine": "Mexican · Healthy Bowls · Salads",
            "area": "MG Road",
            "address": "Garuda Mall, Magrath Road, MG Road, Bengaluru",
            "cost": 500, "time": 22, "rating": 4.4, "pure_veg": False, "menu_type": "mexican_healthy",
            "img": "https://images.unsplash.com/photo-1562059390-a761a084768e?q=80&w=600",
            "lat": 12.9721, "lng": 77.6094
        },
        {
            "name": "Beijing Bites",
            "cuisine": "Indo-Chinese · Asian · Dim Sums",
            "area": "Marathahalli",
            "address": "Spice Garden Layout, Marathahalli, Bengaluru",
            "cost": 550, "time": 32, "rating": 4.1, "pure_veg": False, "menu_type": "chinese_asian",
            "img": "https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=600",
            "lat": 12.9565, "lng": 77.6974
        },
        {
            "name": "Kritunga",
            "cuisine": "Andhra · Rayalaseema Spicy · Biryani",
            "area": "Whitefield",
            "address": "Sigma Soft Tech Park, Whitefield, Bengaluru",
            "cost": 650, "time": 35, "rating": 4.1, "pure_veg": False, "menu_type": "biryani_north",
            "img": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?q=80&w=600",
            "lat": 12.9803, "lng": 77.7281
        },
        {
            "name": "Sharief Bhai",
            "cuisine": "Biryani · Traditional Mughlai · Kebabs",
            "area": "HSR Layout",
            "address": "Sector 6, HSR Layout, Bengaluru",
            "cost": 500, "time": 25, "rating": 4.4, "pure_veg": False, "menu_type": "biryani_north",
            "img": "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?q=80&w=600",
            "lat": 12.9115, "lng": 77.6391
        },
        {
            "name": "A2B - Adyar Ananda Bhavan",
            "cuisine": "Pure Veg South Indian · Sweets · North Indian",
            "area": "Rajajinagar",
            "address": "1st Block, Rajajinagar, Bengaluru",
            "cost": 300, "time": 24, "rating": 4.3, "pure_veg": True, "menu_type": "south_indian",
            "img": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=600",
            "lat": 12.9882, "lng": 77.5543
        },
        {
            "name": "Burger Seigneur",
            "cuisine": "Gourmet Burgers · Thick Shakes · Sides",
            "area": "Indiranagar",
            "address": "10th Main Road, Indiranagar, Bengaluru",
            "cost": 750, "time": 26, "rating": 4.6, "pure_veg": False, "menu_type": "cafe_burgers",
            "img": "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?q=80&w=600",
            "lat": 12.9701, "lng": 77.6425
        },
        {
            "name": "Domino's Pizza",
            "cuisine": "Pizza · Italian · Garlic Bread",
            "area": "Electronic City",
            "address": "Phase 1, Electronic City, Bengaluru",
            "cost": 450, "time": 20, "rating": 4.3, "pure_veg": False, "menu_type": "pizza_italian",
            "img": "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600",
            "lat": 12.8450, "lng": 77.6620
        },
        {
            "name": "Pizza Hut",
            "cuisine": "Pizza · Fast Food · Pastas",
            "area": "Whitefield",
            "address": "Phoenix Marketcity, Whitefield, Bengaluru",
            "cost": 500, "time": 25, "rating": 4.2, "pure_veg": False, "menu_type": "pizza_italian",
            "img": "https://images.unsplash.com/photo-1590947132387-155cc02f3212?q=80&w=600",
            "lat": 12.9807, "lng": 77.7011
        },
        {
            "name": "McDonald's",
            "cuisine": "Burgers · Quick Service · Fries",
            "area": "Malleshwaram",
            "address": "Mantri Square Mall, Malleshwaram, Bengaluru",
            "cost": 300, "time": 18, "rating": 4.2, "pure_veg": False, "menu_type": "cafe_burgers",
            "img": "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?q=80&w=600",
            "lat": 12.9902, "lng": 77.5714
        }
    ]

    print("Seeding restaurants and detailed menus...")
    for data in restaurants_data:
        res = Restaurant.objects.create(
            owner=owner,
            name=data["name"],
            description=f"Bengaluru's favorite destination for {data['cuisine']}.",
            banner_image=data["img"],
            logo=data["img"],
            address=data["address"],
            location_area=data["area"],
            cuisine_type=data["cuisine"],
            cost_for_two=data["cost"],
            delivery_time_mins=data["time"],
            rating=data["rating"],
            is_active=True,
            is_open=True,
            latitude=data.get("lat", 12.9716),
            longitude=data.get("lng", 77.5946)
        )

        menu_template = menus.get(data["menu_type"])
        
        # We iterate over category names and generate menu items
        for cat_name, items in menu_template.items():
            cat = Category.objects.create(restaurant=res, name=cat_name)
            
            for item in items:
                # Determine Veg/Non-Veg. If restaurant is pure veg, force it to be veg!
                is_veg = True if data["pure_veg"] else item["veg"]
                
                # Customize name slightly to reflect the restaurant name (to make it feel fully customized!)
                custom_name = item["name"]
                if "Special" in custom_name or "Gourmet" in custom_name or "Signature" in custom_name:
                    custom_name = custom_name.replace("Special", f"{data['name']} Special")
                    custom_name = custom_name.replace("Gourmet", f"{data['name']} Gourmet")
                    custom_name = custom_name.replace("Signature", f"{data['name']} Signature")
                
                # Adjust pricing slightly depending on restaurant premium level
                ratio = data["cost"] / 400.0
                adjusted_price = round((item["price"] * ratio) / 5) * 5 # Round to nearest 5
                
                MenuItem.objects.create(
                    restaurant=res,
                    category=cat,
                    name=custom_name,
                    description=item["desc"],
                    price=max(adjusted_price, 40), # Ensure min price is 40
                    image=item["img"],
                    is_veg=is_veg,
                    is_available=True
                )

    # 6. Seed historical orders to populate analytics dashboard
    print("Seeding past orders...")
    from django.utils import timezone
    from orders.models import Order, OrderItem, Payment
    import random

    restaurants = list(Restaurant.objects.all())
    user_addresses = list(Address.objects.filter(user=customer))
    default_address = user_addresses[0] if user_addresses else None
    
    statuses = ['Delivered', 'Delivered', 'Delivered', 'Preparing', 'Out for Delivery', 'Accepted', 'Order Confirmed', 'Cancelled']
    
    for i in range(18):
        restaurant = random.choice(restaurants)
        menu_items = list(MenuItem.objects.filter(restaurant=restaurant))
        if not menu_items:
            continue
        
        # Select 1-3 random items
        selected_items = random.sample(menu_items, k=random.randint(1, min(3, len(menu_items))))
        
        # Create order in the last 30 days
        order_status = random.choice(statuses)
        order_date = timezone.now() - timedelta(days=random.randint(0, 29), hours=random.randint(0, 23))
        
        total_amount = 0
        items_to_create = []
        for item in selected_items:
            qty = random.randint(1, 2)
            total_amount += item.price * qty
            items_to_create.append((item, qty))
            
        order = Order.objects.create(
            user=customer,
            restaurant=restaurant,
            delivery_address=default_address,
            total_amount=total_amount,
            status=order_status
        )
        # Override auto_now_add for created_at using update
        Order.objects.filter(id=order.id).update(created_at=order_date)
        
        for item, qty in items_to_create:
            OrderItem.objects.create(
                order=order,
                menu_item=item,
                quantity=qty,
                price_at_time_of_order=item.price
            )
            
        Payment.objects.create(
            order=order,
            amount=total_amount,
            status='Completed' if order_status in ['Delivered', 'Preparing', 'Out for Delivery', 'Accepted'] else 'Pending',
            payment_method=random.choice(['Credit Card', 'UPI', 'Net Banking'])
        )

    print("Seeding complete! Successfully seeded 17 restaurants, 255+ menu items, and 18 historical orders!")

if __name__ == '__main__':
    seed_db()
