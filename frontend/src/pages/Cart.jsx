import React, { useContext, useState, useEffect } from 'react';
import { Trash2, MapPin, Tag, Plus, CheckCircle, AlertCircle, ShoppingBag, ArrowRight } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const Cart = () => {
  const { 
    cartItems, 
    restaurant, 
    updateQuantity, 
    removeFromCart, 
    cartTotal, 
    deliveryFee: originalDeliveryFee, 
    gst: originalGst, 
    clearCart 
  } = useContext(CartContext);
  
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [error, setError] = useState('');

  // Address State
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [addressLoading, setAddressLoading] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);
  
  // New Address Form State
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('Bengaluru');
  const [newState, setNewState] = useState('Karnataka');
  const [newPincode, setNewPincode] = useState('');
  const [isDefaultAddress, setIsDefaultAddress] = useState(false);

  // Coupon State
  const [coupons, setCoupons] = useState([]);
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  useEffect(() => {
    if (user) {
      fetchAddresses();
      fetchCoupons();
    }
  }, [user]);

  const fetchAddresses = async () => {
    setAddressLoading(true);
    try {
      const response = await axios.get('http://127.0.0.1:8000/api/auth/addresses/');
      setAddresses(response.data);
      if (response.data.length > 0) {
        // Auto-select default or first address
        const defaultAddr = response.data.find(addr => addr.is_default);
        setSelectedAddressId(defaultAddr ? defaultAddr.id : response.data[0].id);
      }
    } catch (err) {
      console.error('Failed to fetch addresses:', err);
    } finally {
      setAddressLoading(false);
    }
  };

  const fetchCoupons = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:8000/api/coupons/');
      // Filter active coupons
      const activeCoupons = response.data.filter(c => c.is_active);
      setCoupons(activeCoupons);
    } catch (err) {
      console.error('Failed to fetch coupons:', err);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newStreet || !newPincode) {
      setError('Please fill in street address and pincode.');
      return;
    }
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/auth/addresses/', {
        street_address: newStreet,
        city: newCity,
        state: newState,
        pincode: newPincode,
        is_default: isDefaultAddress
      });
      setAddresses([...addresses, response.data]);
      setSelectedAddressId(response.data.id);
      setShowAddAddress(false);
      setNewStreet('');
      setNewPincode('');
      setIsDefaultAddress(false);
    } catch (err) {
      console.error('Failed to add address:', err);
      setError('Failed to save address.');
    }
  };

  // Coupon Calculation
  const handleApplyCoupon = (couponCode) => {
    setCouponError('');
    setCouponSuccess('');
    
    const code = (couponCode || couponCodeInput).trim().toUpperCase();
    if (!code) return;

    const coupon = coupons.find(c => c.code === code);
    if (!coupon) {
      setCouponError('Invalid coupon code.');
      setAppliedCoupon(null);
      return;
    }

    if (cartTotal < parseFloat(coupon.minimum_order_amount)) {
      setCouponError(`Min order amount to use this coupon is ₹${Math.round(coupon.minimum_order_amount)}`);
      setAppliedCoupon(null);
      return;
    }

    setAppliedCoupon(coupon);
    setCouponSuccess(`Coupon ${coupon.code} applied! Saved ${Math.round(coupon.discount_percentage)}%`);
    setCouponCodeInput(code);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCodeInput('');
    setCouponSuccess('');
    setCouponError('');
  };

  // Dynamic cost calculations
  const discountAmount = appliedCoupon 
    ? (cartTotal * parseFloat(appliedCoupon.discount_percentage)) / 100 
    : 0;

  const finalCartTotal = Math.max(0, cartTotal - discountAmount);
  const deliveryFee = finalCartTotal > 0 ? (finalCartTotal > 500 ? 0 : originalDeliveryFee) : 0;
  const gst = finalCartTotal * 0.05;
  const grandTotal = finalCartTotal + deliveryFee + gst;

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!selectedAddressId) {
      setError('Please select or add a delivery address.');
      return;
    }
    
    setIsPlacingOrder(true);
    setError('');

    try {
      const itemsPayload = cartItems.map(item => ({
        menu_item_id: item.id,
        quantity: item.quantity
      }));

      const payload = {
        restaurant: restaurant.id,
        delivery_address: selectedAddressId,
        items: itemsPayload
      };

      if (appliedCoupon) {
        payload.coupon = appliedCoupon.id;
      }

      const response = await axios.post('http://127.0.0.1:8000/api/orders/', payload);

      clearCart();
      navigate(`/checkout/${response.data.id}`);
    } catch (err) {
      console.error('Error placing order:', err.response?.data || err.message);
      setError('Failed to place order. Please review your address and try again.');
      setIsPlacingOrder(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="bg-transparent min-h-screen pt-32 pb-12 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-rose-50 dark:bg-rose-950/20 p-8 rounded-full mb-8"
        >
          <ShoppingBag className="w-16 h-16 text-primary" />
        </motion.div>
        <h2 className="text-3xl font-serif font-black text-gray-900 dark:text-dark-text mb-2">Your cart is empty</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-sm text-center">Add Bengaluru's premium delights to your cart and experience elite dining.</p>
        <Link to="/" className="bg-primary hover:bg-primary/95 text-white font-extrabold py-3.5 px-8 rounded-xl transition shadow-lg flex items-center gap-2 cursor-pointer">
          Browse Top Restaurants <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-transparent min-h-screen pt-24 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col lg:flex-row gap-10 items-start">
          
          {/* Left Column - Cart Items & Address */}
          <div className="flex-grow w-full lg:w-3/5 space-y-8">
            
            {/* Header */}
            <div>
              <span className="text-[10px] font-black uppercase text-primary tracking-widest bg-rose-50 dark:bg-rose-950/45 px-3 py-1 rounded-full"> बेंगलुरु Finest</span>
              <h1 className="text-4xl md:text-5xl font-serif font-black text-gray-900 dark:text-dark-text mt-3 mb-1">Confirm Dining Order</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold">Preparing fresh from {restaurant?.name || 'Bengaluru Diner'}</p>
            </div>
            
            {/* Cart Items List */}
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="bg-white dark:bg-dark-card border border-gray-150 dark:border-gray-800/80 rounded-2xl p-4.5 flex items-center justify-between shadow-sm">
                  <div className="flex items-center space-x-4">
                    <img 
                      src={item.image || "https://images.unsplash.com/photo-1589301760014-d929f39ce9b0?q=80&w=150"} 
                      alt={item.name} 
                      className="w-16 h-16 rounded-xl object-cover"
                    />
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className={`w-3.5 h-3.5 border ${item.is_veg ? 'border-emerald-600' : 'border-rose-600'} rounded flex items-center justify-center p-0.5 shrink-0`}>
                          <span className={`w-1.5 h-1.5 ${item.is_veg ? 'bg-emerald-600' : 'bg-rose-600'} rounded-full`}></span>
                        </span>
                        <h3 className="font-extrabold text-gray-900 dark:text-dark-text text-base line-clamp-1">{item.name}</h3>
                      </div>
                      <p className="text-gray-500 dark:text-gray-400 text-xs font-bold mt-1">₹{Math.round(item.price)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-5 shrink-0">
                    <div className="flex items-center border border-rose-200 dark:border-rose-900/60 rounded-full px-2.5 py-1 bg-rose-50/50 dark:bg-rose-950/20">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="text-primary font-black hover:text-rose-700 px-2 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="text-primary font-black px-1.5 text-sm">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="text-primary font-black hover:text-rose-700 px-2 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-extrabold text-gray-900 dark:text-dark-text text-sm w-16 text-right">₹{Math.round(parseFloat(item.price) * item.quantity)}</span>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="text-gray-400 hover:text-red-500 transition cursor-pointer"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Delivery Address Section */}
            <div className="bg-white dark:bg-dark-card border border-gray-150 dark:border-gray-800/80 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-serif font-black text-gray-900 dark:text-dark-text flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" /> Delivery address
                </h2>
                {!showAddAddress && (
                  <button 
                    onClick={() => setShowAddAddress(true)}
                    className="text-xs font-black text-primary hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add New
                  </button>
                )}
              </div>

              {/* Add Address Form */}
              <AnimatePresence>
                {showAddAddress && (
                  <motion.form 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    onSubmit={handleAddAddress}
                    className="bg-rose-50/30 dark:bg-rose-950/10 p-4 rounded-xl border border-rose-100/50 dark:border-rose-900/10 space-y-3 mb-6"
                  >
                    <h3 className="text-sm font-extrabold text-gray-900 dark:text-dark-text">Save New Delivery Address</h3>
                    <input 
                      type="text" 
                      value={newStreet}
                      onChange={(e) => setNewStreet(e.target.value)}
                      placeholder="Flat No, House/Building, Street Area" 
                      className="w-full bg-white dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-900 dark:text-dark-text focus:outline-none focus:border-primary placeholder-gray-400"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input 
                        type="text" 
                        value={newCity}
                        disabled
                        placeholder="Bengaluru" 
                        className="w-full bg-gray-100 dark:bg-gray-700/50 border border-gray-150 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-500 cursor-not-allowed"
                      />
                      <input 
                        type="text" 
                        value={newPincode}
                        onChange={(e) => setNewPincode(e.target.value)}
                        placeholder="Pincode (e.g. 560038)" 
                        className="w-full bg-white dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-900 dark:text-dark-text focus:outline-none focus:border-primary placeholder-gray-400"
                      />
                    </div>
                    
                    <div className="flex items-center justify-between pt-1">
                      <label className="flex items-center text-xs font-bold text-gray-600 dark:text-gray-400 cursor-pointer">
                        <input 
                          type="checkbox"
                          checked={isDefaultAddress}
                          onChange={(e) => setIsDefaultAddress(e.target.checked)}
                          className="mr-2 rounded border-gray-300 dark:border-gray-600 text-primary focus:ring-primary" 
                        />
                        Set as Default Address
                      </label>
                      
                      <div className="flex gap-2">
                        <button 
                          type="button"
                          onClick={() => setShowAddAddress(false)}
                          className="px-3.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-600 dark:text-gray-400 cursor-pointer hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit"
                          className="px-3.5 py-1.5 rounded-lg bg-primary text-white text-xs font-extrabold shadow cursor-pointer hover:bg-primary/95"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Saved Addresses list */}
              {addressLoading ? (
                <div className="text-gray-500 text-sm py-2">Loading addresses...</div>
              ) : addresses.length === 0 ? (
                <div className="text-gray-500 text-sm font-medium py-2">No saved addresses. Please add a new address above to complete checkout.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <button
                      key={addr.id}
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`text-left p-4.5 rounded-xl border-2 transition-all flex flex-col justify-between h-28 cursor-pointer ${
                        selectedAddressId === addr.id
                          ? 'border-primary bg-rose-50/10 dark:bg-rose-950/5'
                          : 'border-gray-150 dark:border-gray-800/80 hover:border-gray-300 dark:hover:border-gray-700'
                      }`}
                    >
                      <div className="flex items-start justify-between w-full">
                        <span className="text-xs font-black uppercase tracking-wider text-rose-500 bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 rounded">
                          {addr.is_default ? 'Home (Default)' : 'Saved Address'}
                        </span>
                        {selectedAddressId === addr.id && (
                          <CheckCircle className="w-4 h-4 text-primary fill-rose-50 dark:fill-dark-card shrink-0" />
                        )}
                      </div>
                      <p className="text-sm font-bold text-gray-800 dark:text-gray-300 mt-2 line-clamp-2 leading-snug">
                        {addr.street_address}, {addr.city} - {addr.pincode}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
          </div>
          
          {/* Right Column - Bill Details & Coupons */}
          <div className="w-full lg:w-96 shrink-0">
            <div className="space-y-6 sticky top-24">
              
              {/* Premium Coupons Section */}
              <div className="bg-white dark:bg-dark-card border border-gray-150 dark:border-gray-800/80 rounded-2xl p-5 shadow-sm">
                <h3 className="text-base font-serif font-black text-gray-900 dark:text-dark-text mb-4 flex items-center gap-2">
                  <Tag className="w-4.5 h-4.5 text-primary" /> Bengaluru Dining Offers
                </h3>

                {/* Direct Coupons list */}
                {coupons.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {coupons.map((cp) => (
                      <button
                        key={cp.id}
                        onClick={() => handleApplyCoupon(cp.code)}
                        className={`text-xs font-black px-3 py-1.5 rounded-xl border flex items-center transition cursor-pointer ${
                          appliedCoupon?.code === cp.code 
                            ? 'bg-rose-600 border-rose-600 text-white shadow-sm'
                            : 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/50 text-primary hover:bg-rose-100/50'
                        }`}
                      >
                        <Tag className="w-3 h-3 mr-1" />
                        {cp.code} ({Math.round(cp.discount_percentage)}% OFF)
                      </button>
                    ))}
                  </div>
                )}
                
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={couponCodeInput}
                    onChange={(e) => setCouponCodeInput(e.target.value)}
                    placeholder="Enter Coupon code" 
                    className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-900 dark:text-dark-text focus:outline-none focus:border-primary placeholder-gray-400 uppercase font-bold shrink-0"
                  />
                  {appliedCoupon ? (
                    <button 
                      onClick={handleRemoveCoupon}
                      className="px-4 py-2.5 rounded-xl bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-bold text-xs cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleApplyCoupon()}
                      className="px-4 py-2.5 rounded-xl bg-primary text-white hover:bg-primary/95 font-extrabold text-xs cursor-pointer shadow"
                    >
                      Apply
                    </button>
                  )}
                </div>

                <AnimatePresence>
                  {couponError && (
                    <motion.div 
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center text-xs text-red-500 font-bold mt-2.5 gap-1.5"
                    >
                      <AlertCircle className="w-3.5 h-3.5" /> {couponError}
                    </motion.div>
                  )}
                  {couponSuccess && (
                    <motion.div 
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center text-xs text-emerald-600 font-extrabold mt-2.5 gap-1.5"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> {couponSuccess}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bill Details */}
              <div className="bg-white dark:bg-dark-card border border-gray-150 dark:border-gray-800/80 rounded-2xl p-6 shadow-sm">
                <h2 className="text-lg font-serif font-black text-gray-900 dark:text-dark-text mb-5">Billing Summary</h2>
                
                <div className="space-y-3.5 text-sm font-semibold text-gray-600 dark:text-gray-400 mb-6">
                  <div className="flex justify-between">
                    <span>Item Total</span>
                    <span className="text-gray-900 dark:text-dark-text font-bold">₹{Math.round(cartTotal)}</span>
                  </div>
                  
                  {appliedCoupon && (
                    <div className="flex justify-between text-emerald-600 font-extrabold">
                      <span>Discount ({appliedCoupon.code})</span>
                      <span>-₹{Math.round(discountAmount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Delivery Partner Fee</span>
                    <span className="text-gray-900 dark:text-dark-text font-bold">
                      {deliveryFee === 0 ? <span className="text-emerald-600 font-black">FREE</span> : `₹${Math.round(deliveryFee)}`}
                    </span>
                  </div>
                  
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>GST & Kitchen Packaging Charges (5%)</span>
                    <span>₹{Math.round(gst)}</span>
                  </div>
                  
                  <div className="pt-4 border-t border-gray-100 dark:border-gray-800 mt-4 flex justify-between font-black text-gray-900 dark:text-dark-text text-xl font-serif">
                    <span>Total Amount</span>
                    <span>₹{Math.round(grandTotal)}</span>
                  </div>
                </div>
                
                {error && (
                  <div className="bg-red-50 dark:bg-red-950/20 text-red-500 text-xs font-bold p-3.5 rounded-xl border border-red-100 dark:border-red-950 flex items-start gap-2 mb-4">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button 
                  onClick={handleCheckout}
                  disabled={isPlacingOrder}
                  className={`w-full bg-primary hover:bg-primary/95 text-white font-extrabold py-4 px-4 rounded-xl transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer text-base ${isPlacingOrder ? 'opacity-70 cursor-not-allowed' : ''}`}
                >
                  {isPlacingOrder ? 'Confirming with Kitchen...' : `Proceed to Pay · ₹${Math.round(grandTotal)}`}
                </button>
                
                <p className="text-center text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase mt-4.5 tracking-wider">
                  🔒 Secure transaction via Namma Pay
                </p>
                
              </div>
            </div>
          </div>
          
        </div>
        
      </div>
    </div>
  );
};

export default Cart;
