import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, Users, Utensils, IndianRupee, Search, Filter, RefreshCw, 
  CheckCircle2, AlertCircle, ShoppingBag, Clock, ShieldCheck, ArrowRight,
  TrendingUp, MapPin, Truck, Award
} from 'lucide-react';
import axios from 'axios';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // State
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    if (!user || user.role !== 'Admin') {
      navigate('/');
      return;
    }
    fetchDashboardData();
  }, [user]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Analytics Stats
      const statsRes = await axios.get('http://127.0.0.1:8000/api/analytics/dashboard/');
      setStats(statsRes.data);

      // 2. Fetch All Orders
      const ordersRes = await axios.get('http://127.0.0.1:8000/api/orders/');
      setOrders(ordersRes.data);
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
      showToast('Error syncing command center data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    setStatusUpdatingId(orderId);
    try {
      await axios.post(`http://127.0.0.1:8000/api/orders/${orderId}/update_status/`, {
        status: newStatus
      });
      showToast(`Order #${orderId} updated to: ${newStatus}`);
      // Refresh analytics and orders list silently
      const statsRes = await axios.get('http://127.0.0.1:8000/api/analytics/dashboard/');
      setStats(statsRes.data);
      const ordersRes = await axios.get('http://127.0.0.1:8000/api/orders/');
      setOrders(ordersRes.data);
    } catch (err) {
      console.error('Failed to update order status:', err);
      showToast('Could not update order status.');
    } finally {
      setStatusUpdatingId(null);
    }
  };

  // Status mapping colors for badges
  const getStatusStyle = (status) => {
    switch (status) {
      case 'Order Confirmed':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'Accepted':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      case 'Preparing':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30 animate-pulse';
      case 'Picked Up':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'Out for Delivery':
        return 'bg-pink-500/10 text-pink-400 border-pink-500/30';
      case 'Delivered':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'Cancelled':
        return 'bg-red-500/10 text-red-400 border-red-500/30';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
    }
  };

  // Status transition choices
  const ALL_STATUSES = [
    'Order Confirmed',
    'Accepted',
    'Preparing',
    'Picked Up',
    'Out for Delivery',
    'Delivered',
    'Cancelled'
  ];

  // Filtering & Searching Logic
  const filteredOrders = orders.filter(order => {
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
    const matchesSearch = 
      order.id.toString().includes(searchQuery) ||
      (order.restaurant_details?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.user_details?.username || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.user_details?.first_name || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const totalRevenue = stats?.total_revenue_30d ? Math.round(stats.total_revenue_30d) : 0;
  const totalOrders = stats?.total_orders_30d || 0;
  const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
  
  // Get active restaurants count from unique orders
  const activeRestaurants = new Set(orders.map(o => o.restaurant)).size;

  if (!user || user.role !== 'Admin') return null;

  return (
    <div className="bg-[#0b0c10] min-h-screen pt-24 pb-20 text-gray-300 antialiased selection:bg-rose-500 selection:text-white">
      {/* Background visual accents */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-rose-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Toast Notification */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div 
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="fixed top-24 right-6 z-50 bg-[#1a1c23] border border-rose-500/30 text-white font-extrabold text-sm px-5 py-3 rounded-2xl shadow-[0_0_20px_rgba(244,63,94,0.15)] flex items-center gap-2.5 backdrop-blur-md"
            >
              <CheckCircle2 className="w-4 h-4 text-rose-500 animate-bounce" />
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10 pb-8 border-b border-gray-800/80">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black tracking-widest uppercase text-rose-500 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20">
                Bengaluru Hub Command
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            </div>
            <h1 className="text-3xl md:text-4xl font-serif font-black text-white mt-2 leading-tight">
              Namma Bites Intelligence
            </h1>
            <p className="text-xs text-gray-500 font-bold mt-1 uppercase tracking-wider">
              Live logistics routing, checkout statistics, and kitchen analytics
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={refreshing || loading}
            className="flex items-center gap-2 bg-[#161822] hover:bg-[#1f2231] border border-gray-800 text-sm font-extrabold text-white px-5 py-3 rounded-2xl shadow transition-all cursor-pointer select-none active:scale-[0.98]"
          >
            <RefreshCw className={`w-4 h-4 text-rose-400 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Syncing Server...' : 'Sync Live Metrics'}
          </button>
        </div>

        {loading && !refreshing ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <div className="w-12 h-12 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs text-gray-500 font-black uppercase tracking-widest">
              Connecting to secure node...
            </span>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-10"
          >
            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Stat Card 1 */}
              <div className="bg-[#10121a]/80 border border-gray-800/80 p-6 rounded-3xl backdrop-blur-md relative overflow-hidden group shadow-lg">
                <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-2xl group-hover:bg-rose-500/10 transition-all duration-500" />
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-black uppercase text-gray-500 tracking-wider">30d Total Orders</span>
                  <div className="p-2.5 bg-rose-500/10 text-rose-400 rounded-2xl border border-rose-500/10"><Utensils className="w-5 h-5" /></div>
                </div>
                <div className="font-serif font-black text-3xl md:text-4xl text-white tracking-tight">
                  {totalOrders}
                </div>
                <p className="text-[10px] text-gray-500 font-bold mt-2 uppercase tracking-wide flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-rose-500" /> +14.2% since yesterday
                </p>
              </div>

              {/* Stat Card 2 */}
              <div className="bg-[#10121a]/80 border border-gray-800/80 p-6 rounded-3xl backdrop-blur-md relative overflow-hidden group shadow-lg">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all duration-500" />
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-black uppercase text-gray-500 tracking-wider">30d Total Revenue</span>
                  <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/10"><IndianRupee className="w-5 h-5" /></div>
                </div>
                <div className="font-serif font-black text-3xl md:text-4xl text-white tracking-tight">
                  ₹{totalRevenue.toLocaleString('en-IN')}
                </div>
                <p className="text-[10px] text-gray-500 font-bold mt-2 uppercase tracking-wide flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> Live payout processing
                </p>
              </div>

              {/* Stat Card 3 */}
              <div className="bg-[#10121a]/80 border border-gray-800/80 p-6 rounded-3xl backdrop-blur-md relative overflow-hidden group shadow-lg">
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all duration-500" />
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Average Ticket Size</span>
                  <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-2xl border border-indigo-500/10"><Award className="w-5 h-5" /></div>
                </div>
                <div className="font-serif font-black text-3xl md:text-4xl text-white tracking-tight">
                  ₹{avgOrderValue}
                </div>
                <p className="text-[10px] text-gray-500 font-bold mt-2 uppercase tracking-wide">
                  High-yield customer baseline
                </p>
              </div>

              {/* Stat Card 4 */}
              <div className="bg-[#10121a]/80 border border-gray-800/80 p-6 rounded-3xl backdrop-blur-md relative overflow-hidden group shadow-lg">
                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all duration-500" />
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Active Bengaluru Kitchens</span>
                  <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-2xl border border-amber-500/10"><Users className="w-5 h-5" /></div>
                </div>
                <div className="font-serif font-black text-3xl md:text-4xl text-white tracking-tight">
                  {activeRestaurants || 17}
                </div>
                <p className="text-[10px] text-gray-500 font-bold mt-2 uppercase tracking-wide">
                  Fully operational kitchens
                </p>
              </div>

            </div>

            {/* Analytics Visualizers Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Top Restaurants chart list */}
              <div className="bg-[#10121a]/80 border border-gray-800/80 p-6 sm:p-8 rounded-3xl backdrop-blur-md shadow-lg">
                <div className="flex items-center gap-2 mb-6 border-b border-gray-800/60 pb-4">
                  <BarChart3 className="w-4 h-4 text-rose-500" />
                  <h2 className="font-serif font-black text-lg text-white">Elite Bengaluru Kitchens</h2>
                </div>
                
                {stats?.top_restaurants && stats.top_restaurants.length > 0 ? (
                  <div className="space-y-5">
                    {stats.top_restaurants.map((rest, index) => {
                      // Calculate width percentage relative to first item
                      const maxOrders = stats.top_restaurants[0].orders || 1;
                      const percent = Math.max(12, Math.round((rest.orders / maxOrders) * 100));
                      
                      return (
                        <div key={index} className="space-y-1.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-extrabold text-white flex items-center gap-1.5">
                              <span className="text-[9px] text-gray-500 w-4 font-mono">0{index + 1}</span>
                              {rest.name}
                            </span>
                            <span className="font-black text-rose-400 font-mono">{rest.orders} Orders</span>
                          </div>
                          <div className="h-3 w-full bg-gray-900 rounded-full overflow-hidden border border-gray-800/50">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${percent}%` }}
                              transition={{ duration: 0.8, delay: index * 0.1 }}
                              className="h-full bg-gradient-to-r from-rose-500 to-rose-400 rounded-full"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-center py-10 text-xs text-gray-500 font-bold uppercase tracking-wider">
                    Place orders to generate top kitchen analytics.
                  </p>
                )}
              </div>

              {/* Most ordered foods list */}
              <div className="bg-[#10121a]/80 border border-gray-800/80 p-6 sm:p-8 rounded-3xl backdrop-blur-md shadow-lg">
                <div className="flex items-center gap-2 mb-6 border-b border-gray-800/60 pb-4">
                  <Award className="w-4 h-4 text-indigo-400" />
                  <h2 className="font-serif font-black text-lg text-white">Most Ordered Delicacies</h2>
                </div>

                {stats?.most_ordered_foods && stats.most_ordered_foods.length > 0 ? (
                  <div className="space-y-3.5">
                    {stats.most_ordered_foods.map((food, index) => {
                      const maxQty = stats.most_ordered_foods[0].total_quantity || 1;
                      const percent = Math.max(15, Math.round((food.total_quantity / maxQty) * 100));

                      return (
                        <div key={index} className="flex items-center justify-between p-3 rounded-2xl bg-gray-900/40 border border-gray-850 hover:border-gray-800 transition">
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center font-mono text-[10px] text-indigo-400 font-black">
                              {index + 1}
                            </span>
                            <span className="text-xs font-extrabold text-white">{food.menu_item__name}</span>
                          </div>
                          
                          <div className="flex items-center gap-4 shrink-0">
                            <div className="w-16 h-1.5 bg-gray-900 rounded-full overflow-hidden hidden sm:block border border-gray-800/50">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${percent}%` }}
                                transition={{ duration: 0.8, delay: index * 0.1 }}
                                className="h-full bg-indigo-500 rounded-full"
                              />
                            </div>
                            <span className="font-mono text-xs text-indigo-400 font-black">
                              {food.total_quantity} Qty
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-center py-10 text-xs text-gray-500 font-bold uppercase tracking-wider">
                    Place orders to populate food order counts.
                  </p>
                )}
              </div>

            </div>

            {/* LIVE ORDERS CONTROL CENTER (TABLE) */}
            <div className="bg-[#10121a]/80 border border-gray-800/80 p-6 sm:p-8 rounded-3xl backdrop-blur-md shadow-lg">
              
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5 border-b border-gray-800/60 pb-6 mb-6">
                <div>
                  <h2 className="font-serif font-black text-xl text-white flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-rose-500 animate-pulse" />
                    Logistics Control Room
                  </h2>
                  <p className="text-[10px] text-gray-500 font-bold mt-1 uppercase tracking-wider">
                    Simulate real-time status transitions and watch updates broadcast instantly
                  </p>
                </div>

                {/* Filter and Search controls */}
                <div className="flex flex-col sm:flex-row gap-3">
                  {/* Search */}
                  <div className="relative min-w-[200px] sm:min-w-[240px]">
                    <Search className="w-4 h-4 text-gray-500 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input 
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search ID, kitchen, customer..."
                      className="w-full bg-gray-900 border border-gray-800 focus:outline-none focus:border-rose-500 rounded-2xl px-10 py-2.5 text-xs text-white placeholder-gray-500 font-bold transition-all"
                    />
                  </div>
                  
                  {/* Filter Dropdown */}
                  <div className="relative">
                    <Filter className="w-3.5 h-3.5 text-gray-500 absolute left-4 top-1/2 -translate-y-1/2" />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="bg-gray-900 border border-gray-800 focus:outline-none focus:border-rose-500 rounded-2xl pl-9 pr-8 py-2.5 text-xs text-white placeholder-gray-500 font-bold appearance-none cursor-pointer transition-all"
                    >
                      <option value="All">Filter Status (All)</option>
                      {ALL_STATUSES.map(stat => (
                        <option key={stat} value={stat}>{stat}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Table Wrapper */}
              <div className="overflow-x-auto rounded-2xl border border-gray-850 bg-gray-900/20">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-800 text-[10px] text-gray-500 font-black uppercase tracking-wider bg-gray-900/50">
                      <th className="py-4.5 px-5">Order ID</th>
                      <th className="py-4.5 px-5">Restaurant Kitchen</th>
                      <th className="py-4.5 px-5">Customer info</th>
                      <th className="py-4.5 px-5">Time Placed</th>
                      <th className="py-4.5 px-5">Menu Details</th>
                      <th className="py-4.5 px-5">Grand Total</th>
                      <th className="py-4.5 px-5">Current Status</th>
                      <th className="py-4.5 px-5 text-right">Simulate Live Update</th>
                    </tr>
                  </thead>
                  
                  <tbody className="divide-y divide-gray-800/80 text-xs">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="py-16 text-center text-xs text-gray-500 font-bold uppercase tracking-wider">
                          No matching orders inside secure database.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-900/40 transition-colors">
                          {/* Order ID */}
                          <td className="py-5 px-5 font-mono text-rose-400 font-black">
                            #{order.id}
                          </td>
                          
                          {/* Restaurant */}
                          <td className="py-5 px-5">
                            <div className="font-extrabold text-white">{order.restaurant_details?.name || 'Bengaluru Diner'}</div>
                            <div className="text-[10px] text-gray-500 font-bold mt-0.5">{order.restaurant_details?.location_area}</div>
                          </td>

                          {/* Customer */}
                          <td className="py-5 px-5">
                            <div className="font-extrabold text-white">{order.user_details?.first_name || order.user_details?.username}</div>
                            <div className="text-[10px] text-gray-500 font-mono mt-0.5">{order.user_details?.email}</div>
                          </td>

                          {/* Placed At */}
                          <td className="py-5 px-5 font-bold text-gray-400">
                            {new Date(order.created_at).toLocaleString([], {month: 'short', day: '2-digit', hour: '2-digit', minute:'2-digit'})}
                          </td>

                          {/* Menu Details */}
                          <td className="py-5 px-5 max-w-[220px]">
                            <p className="text-gray-400 font-semibold truncate leading-relaxed">
                              {order.items?.map(i => `${i.quantity}x ${i.menu_item_details?.name}`).join(', ')}
                            </p>
                          </td>

                          {/* Grand Total */}
                          <td className="py-5 px-5 font-serif font-black text-white text-sm">
                            ₹{Math.round(order.total_amount)}
                          </td>

                          {/* Badge Status */}
                          <td className="py-5 px-5">
                            <span className={`inline-block px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border ${getStatusStyle(order.status)}`}>
                              {order.status}
                            </span>
                          </td>

                          {/* Simulation dropdown */}
                          <td className="py-5 px-5 text-right">
                            <select
                              value={order.status}
                              disabled={statusUpdatingId === order.id}
                              onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                              className="bg-gray-900 border border-gray-800 focus:outline-none focus:border-rose-500 rounded-xl px-3 py-2 text-[10px] font-black uppercase tracking-wider text-rose-400 cursor-pointer disabled:opacity-50 appearance-none inline-block text-center hover:bg-gray-850"
                            >
                              {ALL_STATUSES.map(stat => (
                                <option key={stat} value={stat}>{stat}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

            </div>

          </motion.div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
