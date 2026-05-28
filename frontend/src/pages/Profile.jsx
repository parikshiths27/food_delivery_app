import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingBag, Heart, MapPin, LogOut, ChevronRight, Star, Clock, 
  Trash2, Plus, ShieldCheck, CheckCircle2, Navigation, AlertCircle 
} from 'lucide-react';
import axios from 'axios';

const Profile = () => {
  const { user, logout } = useContext(AuthContext);
  const { clearCart, refreshCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reorderLoading, setReorderLoading] = useState(false);

  // Address creation form in profile
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newStreet, setNewStreet] = useState('');
  const [newPincode, setNewPincode] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchData();
  }, [user, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'orders') {
        const response = await axios.get('http://127.0.0.1:8000/api/orders/');
        setOrders(response.data);
      } else if (activeTab === 'favorites') {
        const response = await axios.get('http://127.0.0.1:8000/api/favorites/');
        // Load details for each favorite restaurant
        const detailPromises = response.data.map(async (fav) => {
          try {
            const res = await axios.get(`http://127.0.0.1:8000/api/restaurants/${fav.restaurant}/`);
            return { ...fav, details: res.data };
          } catch {
            return { ...fav, details: null };
          }
        });
        const favoritesWithDetails = await Promise.all(detailPromises);
        setFavorites(favoritesWithDetails.filter(f => f.details !== null));
      } else if (activeTab === 'addresses') {
        const response = await axios.get('http://127.0.0.1:8000/api/auth/addresses/');
        setAddresses(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch profile data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newStreet || !newPincode) {
      setError('Please fill in both fields.');
      return;
    }
    try {
      await axios.post('http://127.0.0.1:8000/api/auth/addresses/', {
        street_address: newStreet,
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: newPincode,
        is_default: addresses.length === 0
      });
      setShowAddAddress(false);
      setNewStreet('');
      setNewPincode('');
      setError('');
      fetchData();
    } catch (err) {
      console.error('Failed to add address:', err);
      setError('Could not save address.');
    }
  };

  const handleDeleteAddress = async (addrId) => {
    if (!window.confirm("Delete this saved address?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/api/auth/addresses/${addrId}/`);
      fetchData();
    } catch (err) {
      console.error('Failed to delete address:', err);
    }
  };

  const handleDeleteFavorite = async (favId) => {
    try {
      await axios.delete(`http://127.0.0.1:8000/api/favorites/${favId}/`);
      fetchData();
    } catch (err) {
      console.error('Failed to remove favorite:', err);
    }
  };

  const handleReorder = async (orderItemsList) => {
    setReorderLoading(true);
    try {
      // 1. Clear current backend cart
      await axios.post('http://127.0.0.1:8000/api/cart/clear/');
      // 2. Add each item back to the cart
      for (const item of orderItemsList) {
        await axios.post('http://127.0.0.1:8000/api/cart/add/', {
          menu_item_id: item.menu_item,
          quantity: item.quantity
        });
      }
      // 3. Sync cart context
      await refreshCart();
      // 4. Redirect to Cart for checkout
      navigate('/cart');
    } catch (err) {
      console.error('Reorder failed:', err);
      alert('Failed to reorder items. Some menu items might be sold out.');
    } finally {
      setReorderLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="bg-transparent min-h-screen pt-24 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-10">
          
          {/* Sidebar Nav */}
          <div className="w-full lg:w-72 shrink-0 bg-white dark:bg-dark-card p-6 rounded-3xl border border-gray-150 dark:border-gray-800/80 shadow-sm h-fit">
            <div className="flex items-center gap-4.5 mb-8 border-b border-gray-100 dark:border-gray-800 pb-6">
              <div className="w-14 h-14 bg-rose-100 dark:bg-rose-950/40 rounded-full flex items-center justify-center font-serif font-black text-2xl text-primary border border-rose-250">
                {user.username ? user.username.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="min-w-0">
                <h2 className="font-serif font-black text-xl text-gray-900 dark:text-dark-text leading-tight truncate">{user.first_name || user.username}</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-bold truncate">{user.email}</p>
                <span className="inline-block mt-2 text-[9px] font-black uppercase tracking-wider text-rose-500 bg-rose-50 dark:bg-rose-950/45 px-2.5 py-0.5 rounded-full">
                  {user.role || 'Elite Diner'}
                </span>
              </div>
            </div>
            
            <nav className="space-y-1.5">
              <button 
                onClick={() => setActiveTab('orders')}
                className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-extrabold flex items-center justify-between transition cursor-pointer ${
                  activeTab === 'orders'
                    ? 'bg-rose-500 text-white shadow-md'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <ShoppingBag className="w-4 h-4" /> Past Orders
                </span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button 
                onClick={() => setActiveTab('favorites')}
                className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-extrabold flex items-center justify-between transition cursor-pointer ${
                  activeTab === 'favorites'
                    ? 'bg-rose-500 text-white shadow-md'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Heart className="w-4 h-4" /> Bookmarks & Favorites
                </span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button 
                onClick={() => setActiveTab('addresses')}
                className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-extrabold flex items-center justify-between transition cursor-pointer ${
                  activeTab === 'addresses'
                    ? 'bg-rose-500 text-white shadow-md'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4" /> Address Book
                </span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              {user.role === 'Admin' && (
                <Link
                  to="/admin"
                  className="w-full text-left px-4 py-3 rounded-2xl text-sm font-extrabold flex items-center justify-between text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 transition cursor-pointer mt-4"
                >
                  <span className="flex items-center gap-2.5">
                    📊 Live Analytics Admin
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              )}

              <button 
                onClick={handleLogout} 
                className="w-full text-left px-4 py-3 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/10 transition rounded-2xl text-sm font-extrabold flex items-center gap-2.5 mt-8 cursor-pointer border border-dashed border-rose-100 dark:border-rose-950/40"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </nav>
          </div>

          {/* Right Main Panel Content */}
          <div className="flex-1 bg-white dark:bg-dark-card p-6 sm:p-8 rounded-3xl border border-gray-150 dark:border-gray-800/80 shadow-sm relative min-h-[450px]">
            
            {loading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center space-y-3 bg-white/50 dark:bg-dark-card/50 backdrop-blur-sm rounded-3xl z-10">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Syncing dashboard...</span>
              </div>
            ) : null}

            {/* TAB CONTENT: ORDERS */}
            {activeTab === 'orders' && (
              <div>
                <h2 className="text-2xl md:text-3xl font-serif font-black text-gray-900 dark:text-dark-text mb-6">Order History</h2>
                
                {orders.length === 0 ? (
                  <div className="text-center py-16 text-gray-500 dark:text-gray-400 font-medium">
                    <p className="text-lg">No orders placed yet.</p>
                    <p className="text-sm mt-1">Visit our homepage to experience Bengaluru's premium kitchens!</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {orders.map((order) => {
                      const isDelivered = order.status === 'Delivered';
                      const isCancelled = order.status === 'Cancelled';
                      
                      return (
                        <div key={order.id} className="border border-gray-150 dark:border-gray-800/80 rounded-2xl p-5 md:p-6 hover:shadow-lg transition-all duration-300">
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5 pb-5 border-b border-gray-100 dark:border-gray-800">
                            <div className="flex gap-4">
                              <img 
                                src={order.restaurant_details?.logo || "https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=150"} 
                                alt={order.restaurant_details?.name} 
                                className="w-14 h-14 object-cover rounded-xl shadow-sm bg-gray-50 shrink-0" 
                              />
                              <div>
                                <h3 className="font-serif font-black text-lg text-gray-900 dark:text-dark-text leading-tight">
                                  {order.restaurant_details?.name || 'Bengaluru Diner'}
                                </h3>
                                <p className="text-gray-500 dark:text-gray-400 text-xs font-bold mt-1">{order.restaurant_details?.location_area}</p>
                                <p className="text-gray-400 dark:text-gray-500 text-[10px] mt-1.5 font-bold uppercase tracking-wider">
                                  ID: #{order.id} • {new Date(order.created_at).toLocaleString()}
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex items-center md:flex-col items-end gap-3 w-full md:w-auto justify-between md:justify-end shrink-0">
                              <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full ${
                                isDelivered 
                                  ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 border border-emerald-100 dark:border-emerald-900/50' 
                                  : isCancelled
                                  ? 'bg-red-50 dark:bg-red-950/30 text-red-500 border border-red-100 dark:border-red-900/50'
                                  : 'bg-rose-50 dark:bg-rose-950/30 text-primary border border-rose-100 dark:border-rose-900/50 animate-pulse'
                              }`}>
                                {order.status}
                              </span>
                              
                              <div className="flex gap-2">
                                {!isDelivered && !isCancelled && (
                                  <Link
                                    to={`/order/${order.id}`}
                                    className="text-xs bg-primary text-white font-extrabold px-4.5 py-2 rounded-xl shadow-sm hover:opacity-95 transition cursor-pointer flex items-center gap-1"
                                  >
                                    Track Live <Navigation className="w-3 h-3" />
                                  </Link>
                                )}
                                <button 
                                  onClick={() => handleReorder(order.items)}
                                  disabled={reorderLoading}
                                  className="text-xs bg-white dark:bg-dark-card text-gray-700 dark:text-gray-300 border border-gray-150 dark:border-gray-700 px-4.5 py-2 rounded-xl font-extrabold hover:bg-gray-50 dark:hover:bg-gray-800 transition cursor-pointer shadow-sm"
                                >
                                  Reorder
                                </button>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
                            <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold leading-relaxed max-w-xl">
                              {order.items && order.items.map(item => `${item.quantity} x ${item.menu_item_details?.name || 'Meal Item'}`).join(', ')}
                            </p>
                            <p className="font-serif font-black text-gray-900 dark:text-dark-text text-lg shrink-0">
                              Grand Total: ₹{Math.round(order.total_amount)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: FAVORITES */}
            {activeTab === 'favorites' && (
              <div>
                <h2 className="text-2xl md:text-3xl font-serif font-black text-gray-900 dark:text-dark-text mb-6">Bookmarked Kitchens</h2>
                
                {favorites.length === 0 ? (
                  <div className="text-center py-16 text-gray-500 dark:text-gray-400 font-medium">
                    <p className="text-lg">No bookmarked kitchens.</p>
                    <p className="text-sm mt-1">Click the heart button on restaurant details to bookmark your favorites.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {favorites.map((fav) => (
                      <div key={fav.id} className="bg-white dark:bg-dark-card border border-gray-150 dark:border-gray-800/80 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition">
                        <Link to={`/restaurant/${fav.details.id}`} className="group block">
                          <img src={fav.details.banner_image} className="w-full h-32 object-cover group-hover:scale-[1.01] transition" />
                          <div className="p-4">
                            <h3 className="font-serif font-black text-lg text-gray-900 dark:text-dark-text leading-tight group-hover:text-primary transition">{fav.details.name}</h3>
                            <p className="text-xs text-gray-500 mt-1 truncate">{fav.details.cuisine_type}</p>
                            <div className="flex items-center space-x-3 text-xs text-gray-500 mt-3 font-bold">
                              <span className="flex items-center text-primary"><Star className="w-3.5 h-3.5 fill-current mr-1" />{fav.details.rating}</span>
                              <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1" />{fav.details.delivery_time_mins} min</span>
                            </div>
                          </div>
                        </Link>
                        <div className="px-4 pb-4 border-t border-gray-100 dark:border-gray-800 pt-3 flex justify-end">
                          <button
                            onClick={() => handleDeleteFavorite(fav.id)}
                            className="text-xs text-gray-400 hover:text-red-500 font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Remove Bookmark
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: ADDRESSES */}
            {activeTab === 'addresses' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl md:text-3xl font-serif font-black text-gray-900 dark:text-dark-text">Saved Addresses</h2>
                  {!showAddAddress && (
                    <button
                      onClick={() => setShowAddAddress(true)}
                      className="px-4.5 py-2 rounded-xl bg-primary text-white font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow"
                    >
                      <Plus className="w-4 h-4" /> Add Address
                    </button>
                  )}
                </div>

                {/* Add Address Form inside profile */}
                <AnimatePresence>
                  {showAddAddress && (
                    <motion.form 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      onSubmit={handleAddAddress}
                      className="bg-rose-50/20 dark:bg-rose-950/10 p-5 rounded-2xl border border-rose-100 dark:border-rose-950/50 space-y-3.5 mb-8"
                    >
                      <h3 className="text-sm font-extrabold text-gray-950 dark:text-dark-text uppercase tracking-wider">Save New Address</h3>
                      <input 
                        type="text" 
                        value={newStreet}
                        onChange={(e) => setNewStreet(e.target.value)}
                        placeholder="House / Flat No, Street, Building Area" 
                        className="w-full bg-white dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-900 dark:text-dark-text focus:outline-none focus:border-primary placeholder-gray-400 font-medium"
                        required
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <input 
                          type="text" 
                          value="Bengaluru" 
                          disabled
                          className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-150 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-500 cursor-not-allowed font-medium"
                        />
                        <input 
                          type="text" 
                          value={newPincode}
                          onChange={(e) => setNewPincode(e.target.value)}
                          placeholder="Pincode (e.g. 560038)" 
                          className="w-full bg-white dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-900 dark:text-dark-text focus:outline-none focus:border-primary placeholder-gray-400 font-medium"
                          required
                        />
                      </div>
                      
                      {error && (
                        <div className="text-xs text-red-500 font-bold flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 animate-pulse" /> {error}
                        </div>
                      )}

                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setShowAddAddress(false)}
                          className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-600 dark:text-gray-400 cursor-pointer hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-extrabold shadow cursor-pointer hover:bg-primary/95"
                        >
                          Save Address
                        </button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>

                {addresses.length === 0 ? (
                  <div className="text-center py-16 text-gray-500 dark:text-gray-400 font-medium border border-dashed border-gray-150 dark:border-gray-800 rounded-3xl">
                    No saved addresses yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map((addr) => (
                      <div 
                        key={addr.id}
                        className="p-5 rounded-2xl border-2 border-gray-150 dark:border-gray-850 bg-white dark:bg-dark-card flex flex-col justify-between min-h-28 shadow-sm hover:border-gray-300"
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-black uppercase text-rose-500 bg-rose-50 dark:bg-rose-950/50 px-2.5 py-0.5 rounded-full">
                            {addr.is_default ? 'Home (Default)' : 'Saved Address'}
                          </span>
                          <button
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="text-gray-400 hover:text-red-500 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-sm font-bold text-gray-850 dark:text-gray-300 mt-4 leading-relaxed">
                          {addr.street_address}, {addr.city} - {addr.pincode}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
};

export default Profile;
