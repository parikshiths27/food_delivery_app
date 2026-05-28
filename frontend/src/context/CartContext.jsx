import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(false);

  // Sync Cart state when user logs in or out
  useEffect(() => {
    const initCart = async () => {
      setLoading(true);
      if (user) {
        // Sync local guest items to backend first (merging)
        const savedCart = localStorage.getItem('nammabites_cart');
        const localItems = savedCart ? JSON.parse(savedCart) : [];
        
        if (localItems.length > 0) {
          // If we had local storage items, sync them to backend
          for (const item of localItems) {
            try {
              await axios.post('http://127.0.0.1:8000/api/cart/add/', {
                menu_item_id: item.id,
                quantity: item.quantity
              });
            } catch (err) {
              console.error("Failed to sync local item to backend cart:", item, err);
            }
          }
          // Clear local storage guest cart
          localStorage.removeItem('nammabites_cart');
          localStorage.removeItem('nammabites_cart_restaurant');
        }
        
        // Fetch backend cart
        await fetchBackendCart();
      } else {
        // If logged out, load cart from localStorage
        const savedCart = localStorage.getItem('nammabites_cart');
        const savedRestaurant = localStorage.getItem('nammabites_cart_restaurant');
        setCartItems(savedCart ? JSON.parse(savedCart) : []);
        setRestaurant(savedRestaurant ? JSON.parse(savedRestaurant) : null);
      }
      setLoading(false);
    };

    initCart();
  }, [user]);

  // Keep local storage in sync ONLY for guest users (logged out)
  useEffect(() => {
    if (!user) {
      localStorage.setItem('nammabites_cart', JSON.stringify(cartItems));
      if (restaurant) {
        localStorage.setItem('nammabites_cart_restaurant', JSON.stringify(restaurant));
      } else {
        localStorage.removeItem('nammabites_cart_restaurant');
      }
    }
  }, [cartItems, restaurant, user]);

  const fetchBackendCart = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:8000/api/cart/');
      const data = response.data;
      
      const backendItems = data.items.map((item) => ({
        id: item.menu_item_details.id,
        name: item.menu_item_details.name,
        price: parseFloat(item.menu_item_details.price),
        image: item.menu_item_details.image,
        is_veg: item.menu_item_details.is_veg,
        quantity: item.quantity,
        cart_item_id: item.id
      }));
      
      setCartItems(backendItems);

      if (backendItems.length > 0 && data.items[0]?.menu_item_details?.restaurant) {
        const resId = data.items[0].menu_item_details.restaurant;
        // Fetch restaurant details dynamically to get the correct name
        try {
          const resResponse = await axios.get(`http://127.0.0.1:8000/api/restaurants/${resId}/`);
          setRestaurant({
            id: resResponse.data.id,
            name: resResponse.data.name
          });
        } catch (err) {
          console.error("Failed to fetch restaurant detail for cart:", err);
          setRestaurant({
            id: resId,
            name: "Bengaluru Diner"
          });
        }
      } else {
        setRestaurant(null);
      }
    } catch (error) {
      console.error("Error fetching backend cart:", error);
    }
  };

  const addToCart = async (item, currentRestaurant) => {
    // If cart has items from another restaurant, enforce confirmation and clear cart
    if (cartItems.length > 0 && restaurant && restaurant.id !== currentRestaurant.id) {
      if (window.confirm("Your cart contains items from another restaurant. Would you like to clear your cart and add this item?")) {
        if (user) {
          try {
            await axios.post('http://127.0.0.1:8000/api/cart/clear/');
          } catch (err) {
            console.error("Failed to clear backend cart:", err);
          }
        }
        setCartItems([]);
        setRestaurant(null);
      } else {
        return;
      }
    }

    if (user) {
      try {
        setLoading(true);
        await axios.post('http://127.0.0.1:8000/api/cart/add/', {
          menu_item_id: item.id,
          quantity: 1
        });
        await fetchBackendCart();
      } catch (error) {
        console.error("Failed to add item to backend cart:", error);
      } finally {
        setLoading(false);
      }
    } else {
      // Guest User local storage update
      if (cartItems.length === 0) {
        setRestaurant({
          id: currentRestaurant.id,
          name: currentRestaurant.name
        });
      }
      setCartItems((prevItems) => {
        const existingItem = prevItems.find((i) => i.id === item.id);
        if (existingItem) {
          return prevItems.map((i) =>
            i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
          );
        }
        return [...prevItems, { ...item, quantity: 1 }];
      });
    }
  };

  const removeFromCart = async (itemId) => {
    if (user) {
      try {
        setLoading(true);
        await axios.post('http://127.0.0.1:8000/api/cart/update/', {
          menu_item_id: itemId,
          quantity: 0
        });
        await fetchBackendCart();
      } catch (error) {
        console.error("Failed to remove item from backend cart:", error);
      } finally {
        setLoading(false);
      }
    } else {
      setCartItems((prevItems) => {
        const updatedCart = prevItems.filter((i) => i.id !== itemId);
        if (updatedCart.length === 0) {
          setRestaurant(null);
        }
        return updatedCart;
      });
    }
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(itemId);
      return;
    }

    if (user) {
      try {
        setLoading(true);
        await axios.post('http://127.0.0.1:8000/api/cart/update/', {
          menu_item_id: itemId,
          quantity: newQuantity
        });
        await fetchBackendCart();
      } catch (error) {
        console.error("Failed to update quantity in backend cart:", error);
      } finally {
        setLoading(false);
      }
    } else {
      setCartItems((prevItems) =>
        prevItems.map((i) => (i.id === itemId ? { ...i, quantity: newQuantity } : i))
      );
    }
  };

  const clearCart = async () => {
    if (user) {
      try {
        setLoading(true);
        await axios.post('http://127.0.0.1:8000/api/cart/clear/');
        setCartItems([]);
        setRestaurant(null);
      } catch (error) {
        console.error("Failed to clear backend cart:", error);
      } finally {
        setLoading(false);
      }
    } else {
      setCartItems([]);
      setRestaurant(null);
    }
  };

  const getItemQuantity = (itemId) => {
    const item = cartItems.find((i) => i.id === itemId);
    return item ? item.quantity : 0;
  };

  const cartTotal = cartItems.reduce((total, item) => total + parseFloat(item.price) * item.quantity, 0);
  const deliveryFee = cartTotal > 0 ? 39 : 0;
  const gst = cartTotal * 0.05; // 5% GST
  const grandTotal = cartTotal + deliveryFee + gst;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        restaurant,
        loading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getItemQuantity,
        cartTotal,
        deliveryFee,
        gst,
        grandTotal,
        refreshCart: fetchBackendCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
