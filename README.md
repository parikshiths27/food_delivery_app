# Namma Bites - Premium Bengaluru Food Delivery Platform

Namma Bites is a high-fidelity, premium food delivery web application tailored for Bengaluru's elite culinary ecosystem. The application features authentic local branding, real-time logistics tracking, detailed dining menus, persisted carts, coupon processing, and a comprehensive logistics control dashboard.

---

## 🚀 Key Features

### 1. Live Delivery Map Tracking
* **Stunning Dark Map Aesthetic:** Dynamic integration of CartoDB Dark Matter map layers utilizing pure Leaflet.js.
* **Animated Couriers:** The delivery agent marker moves smoothly in real time along the routing path between the restaurant kitchen and customer address using high-performance `requestAnimationFrame` interpolation.
* **Custom Glowing divIcons:** Circular glowing markers styled with Tailwind CSS (Green Bouncing Restaurant, Red Pulsing Customer, and Rose Glowing courier navigation marker).
* **Dynamic Logistics Metrics:** Displays remaining ETA minutes and distance kilometers calculated instantly.
* **Mobile Responsive Bottom Sheets:** Custom sliding bottom sheet drawer built with spring physics (`framer-motion`) for seamless mobile viewport tracking.

### 2. Bengaluru Dining Seeding & Menu Upgrades
* **17 Iconic Bengaluru Restaurants:** Seeded with realistic coordinates, ratings, delivery times, and pricing baselines (including *Meghana Foods*, *Truffles*, *Rameshwaram Cafe*, *Vidyarthi Bhavan*, *A2B*, etc.).
* **Dosa Menu Expansions:** Detailed menu items categorized under a unified `South Indian / Dosa` header specifically for *Vidyarthi Bhavan* and *A2B* with 10 custom dosa options and working high-resolution Unsplash images.
* **Pure Veg & Pricing Controls:** Configured indicators, distinct veg tags, and adjusted cost-for-two ratios.

### 3. Cart & Checkout Systems
* **localStorage Caching:** Guest cart items persist across page refreshes.
* **Server-Side Syncing:** Authenticated cart records automatically merge and sync with the SQLite backend databases on login.
* **Checkout Offers:** Fully active coupon codes engine supporting `BLR50` (50% Off), `WELCOME20`, and `BENGALURU` with minimum order amount requirements.
* **Secure Pay Gateway Simulators:** Interactive credit card checkout cards (glowing 3D flipped Visa cards), Net Banking selects, and dynamic UPI QR code generator displays.

### 4. Admin Intelligence Command Center
* **logistics Control Room:** Interactive grid enabling administrators to manually toggle statuses (Order Confirmed, Preparing, Out for Delivery, Delivered, Cancelled) and immediately sync coordinates.
* **Dashboard Analytics:** Live summaries showing 30-day order metrics, total revenue counts, ticket size averages, and top ordered dining charts.

---

## 🛠️ Technology Stack
* **Frontend:** React 19, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Leaflet.js
* **Backend:** Django 5, Django Rest Framework (DRF), Simple-JWT Auth, SQLite3

---

## ⚙️ Installation & Setup

### 1. Backend Setup
Navigate into the `backend` directory:
```bash
cd backend
```

Ensure the virtual environment is set up and activate it:
On Windows:
```powershell
.\venv\Scripts\activate
```

Install backend dependencies (Django, Django Rest Framework, simplejwt, django-cors-headers, django-filter):
```bash
pip install -r requirements.txt
```

Run database migrations:
```bash
python manage.py makemigrations
python manage.py migrate
```

Seed the database with Bengaluru restaurants, detailed menus, addresses, coupons, and historical orders:
```bash
python seed_data.py
```

Start the Django API development server (listens on `http://127.0.0.1:8000/`):
```bash
python manage.py runserver
```

---

### 2. Frontend Setup
Navigate into the `frontend` directory:
```bash
cd ../frontend
```

Install node packages (including Leaflet):
```bash
npm install
```

Start the Vite React development server (listens on `http://localhost:5173/`):
```bash
npm run dev
```

---

## 🔑 Demo Development Credentials

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Customer / Admin** | `customer@nammabites.com` | `password123` | Full Admin Logistics Command & Customer Bookings |
| **Restaurant Owner** | `owner@nammabites.com` | `password123` | Restaurant Menu & Order Operations |
