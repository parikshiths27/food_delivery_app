import React from 'react';

const PlaceholderPage = ({ title }) => (
  <div className="flex items-center justify-center h-[80vh]">
    <h1 className="text-3xl font-bold text-gray-700">{title}</h1>
  </div>
);

const RestaurantDetails = () => <PlaceholderPage title="Restaurant Details Page" />;
const Cart = () => <PlaceholderPage title="Cart Page" />;
const Checkout = () => <PlaceholderPage title="Checkout Page" />;
const OrderTracking = () => <PlaceholderPage title="Order Tracking Page" />;
const Profile = () => <PlaceholderPage title="User Profile Page" />;
const AdminDashboard = () => <PlaceholderPage title="Admin Dashboard Page" />;

export { RestaurantDetails, Cart, Checkout, OrderTracking, Profile, AdminDashboard };
