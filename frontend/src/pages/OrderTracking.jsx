import React, { useState, useEffect, useContext, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, MapPin, CheckCircle2, ChevronRight, ShoppingBag, 
  HelpCircle, Sparkles, Navigation, ShieldCheck, Flame, Compass, Package, Award, Map, X
} from 'lucide-react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const STATUS_FLOW = [
  { key: 'Order Confirmed', label: 'Order Placed', desc: 'We have received your order successfully.', icon: CheckCircle2 },
  { key: 'Accepted', label: 'Accepted by Kitchen', desc: 'The kitchen is preparing to cook your food.', icon: Award },
  { key: 'Preparing', label: 'Chef Cooking', desc: 'Your meal is being prepared with premium local ingredients.', icon: Flame },
  { key: 'Picked Up', label: 'Dispatched & Picked Up', desc: 'Our delivery agent has picked up your fresh hot parcel.', icon: Package },
  { key: 'Out for Delivery', label: 'Out for Delivery', desc: 'Agent is navigating through Bengaluru traffic to you.', icon: Navigation },
  { key: 'Delivered', label: 'Arrived & Delivered', desc: 'Enjoy your delicious Bengaluru meal! Thank you!', icon: Compass }
];

const OrderTracking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [simulatorLoading, setSimulatorLoading] = useState(false);

  // Live Map Setup Refs & States
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const agentMarkerRef = useRef(null);
  const routePolylineRef = useRef(null);

  const [trackingData, setTrackingData] = useState(null);
  const [showMobileMapDrawer, setShowMobileMapDrawer] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    fetchOrder();
    
    // Polling order details every 4 seconds just in case of backend updates
    const interval = setInterval(() => {
      fetchOrder(true);
    }, 4000);

    return () => clearInterval(interval);
  }, [id, user]);

  // Auto Advance Simulator Effect
  useEffect(() => {
    if (!autoAdvance || !order || order.status === 'Delivered' || order.status === 'Cancelled') return;

    const timeout = setTimeout(async () => {
      const currentIndex = STATUS_FLOW.findIndex(s => s.key === order.status);
      if (currentIndex !== -1 && currentIndex < STATUS_FLOW.length - 1) {
        const nextStatus = STATUS_FLOW[currentIndex + 1].key;
        await simulateStatusChange(nextStatus);
      }
    }, 8000); // Advance status every 8 seconds

    return () => clearTimeout(timeout);
  }, [autoAdvance, order]);

  // Polling tracking coordinates when status is Out for Delivery
  useEffect(() => {
    if (!user || !order) return;

    if (order.status === 'Out for Delivery') {
      fetchTracking();
      const interval = setInterval(() => {
        fetchTracking(true);
      }, 10000); // Poll tracking every 10 seconds
      return () => clearInterval(interval);
    } else {
      fetchTracking(true);
    }
  }, [id, user, order?.status]);

  // Initialize/Update Leaflet Map
  useEffect(() => {
    if (!trackingData || !mapContainerRef.current) return;

    const { restaurant_lat, restaurant_lng, customer_lat, customer_lng, agent_lat, agent_lng } = trackingData;

    // Check if map is not initialized yet
    if (!mapInstanceRef.current) {
      // Define custom glowing markers using Tailwind inside divIcon
      const restaurantIcon = L.divIcon({
        className: 'custom-restaurant-icon-wrapper',
        html: `<div class="w-10 h-10 bg-emerald-500 rounded-full border-4 border-white dark:border-[#27272a] flex items-center justify-center text-white shadow-lg animate-bounce">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 0 0 3.75-.615A2.993 2.993 0 0 0 9.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 0 0 2.25 1.016c.896 0 1.7-.393 2.25-1.015a3.001 3.001 0 0 0 3.75.614m-16.5 0a3.004 3.004 0 0 1-.621-4.72l1.189-1.19A1.5 1.5 0 0 1 5.378 3h13.243a1.5 1.5 0 0 1 1.06.44l1.19 1.189a3 3 0 0 1-.621 4.72M6.75 18h3.75a.75.75 0 0 0 .75-.75V13.5a.75.75 0 0 0-.75-.75H6.75a.75.75 0 0 0-.75.75v3.75c0 .414.336.75.75.75Z"/></svg>
              </div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 40]
      });

      const customerIcon = L.divIcon({
        className: 'custom-customer-icon-wrapper',
        html: `<div class="w-10 h-10 bg-rose-600 rounded-full border-4 border-white dark:border-[#27272a] flex items-center justify-center text-white shadow-lg animate-pulse">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
              </div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 40]
      });

      const agentIcon = L.divIcon({
        className: 'custom-agent-icon-wrapper',
        html: `<div class="w-11 h-11 bg-rose-500 rounded-full border-4 border-white dark:border-[#27272a] flex items-center justify-center text-white shadow-[0_0_15px_rgba(244,63,94,0.6)] animate-pulse">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.59 14.37a6 6 0 0 1-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 0 0 6.16-12.12A14.98 14.98 0 0 0 9.64 8.38m5.95 5.99a12.04 12.04 0 0 1-5.95-5.99m5.95 5.99a14.97 14.97 0 0 1-5.95-8.38m0 0a14.97 14.97 0 0 0-6.16 12.12c0 3.32 1.08 6.38 2.91 8.86m3.25-20.98a12.04 12.04 0 0 0-3.25 12.12m0 0h5.95"/></svg>
              </div>`,
        iconSize: [44, 44],
        iconAnchor: [22, 22]
      });

      const map = L.map(mapContainerRef.current, {
        zoomControl: false
      }).setView([agent_lat, agent_lng], 14);

      L.control.zoom({ position: 'topleft' }).addTo(map);

      // CartoDB Dark Matter tiles (Stunning premium black maps)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
      }).addTo(map);

      // Add markers with popup
      L.marker([restaurant_lat, restaurant_lng], { icon: restaurantIcon }).addTo(map)
        .bindPopup("<b class='font-serif font-black text-rose-600'>Restaurant Kitchen</b>");

      L.marker([customer_lat, customer_lng], { icon: customerIcon }).addTo(map)
        .bindPopup("<b class='font-serif font-black text-rose-600'>Your Residence</b>");

      const agentMarker = L.marker([agent_lat, agent_lng], { icon: agentIcon }).addTo(map)
        .bindPopup("<b class='font-serif font-black text-rose-600'>Agent En Route</b>");

      agentMarkerRef.current = agentMarker;

      // Draw Polyline route
      const routePolyline = L.polyline([
        [restaurant_lat, restaurant_lng],
        [customer_lat, customer_lng]
      ], {
        color: '#f43f5e',
        weight: 4,
        opacity: 0.8,
        dashArray: '10, 10'
      }).addTo(map);

      routePolylineRef.current = routePolyline;
      mapInstanceRef.current = map;
      map.fitBounds(routePolyline.getBounds(), { padding: [50, 50] });
    } else {
      // Interpolate agent marker location smoothly
      if (agentMarkerRef.current) {
        const startLatLng = agentMarkerRef.current.getLatLng();
        const endLatLng = L.latLng(agent_lat, agent_lng);
        
        let startTime = null;
        const duration = 1000; // 1s linear slide

        function animateMarker(timestamp) {
          if (!startTime) startTime = timestamp;
          const progress = Math.min((timestamp - startTime) / duration, 1);
          
          const lat = startLatLng.lat + (endLatLng.lat - startLatLng.lat) * progress;
          const lng = startLatLng.lng + (endLatLng.lng - startLatLng.lng) * progress;
          
          agentMarkerRef.current.setLatLng([lat, lng]);
          
          if (progress < 1) {
            requestAnimationFrame(animateMarker);
          }
        }
        
        requestAnimationFrame(animateMarker);
      }
    }
  }, [trackingData, order?.status]);

  const fetchOrder = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const response = await axios.get(`http://127.0.0.1:8000/api/orders/${id}/`);
      setOrder(response.data);
    } catch (error) {
      console.error('Failed to fetch order tracking:', error);
      if (!isSilent) navigate('/');
    } finally {
      if (!isSilent) setLoading(false);
    }
  };

  const fetchTracking = async (isSilent = false) => {
    try {
      const response = await axios.get(`http://127.0.0.1:8000/api/orders/${id}/tracking/`);
      setTrackingData(response.data);
    } catch (error) {
      console.error('Failed to fetch order coordinates:', error);
    }
  };

  const simulateStatusChange = async (newStatus) => {
    setSimulatorLoading(true);
    try {
      const response = await axios.post(`http://127.0.0.1:8000/api/orders/${id}/update_status/`, {
        status: newStatus
      });
      setOrder(response.data);
    } catch (err) {
      console.error('Failed to simulate status change:', err);
    } finally {
      setSimulatorLoading(false);
    }
  };

  if (loading || !order) {
    return (
      <div className="min-h-screen pt-32 flex flex-col justify-center items-center space-y-4 bg-beige-100 dark:bg-dark-bg">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
        <span className="font-semibold text-gray-500 dark:text-gray-400">Loading delivery logistics...</span>
      </div>
    );
  }

  const activeIndex = STATUS_FLOW.findIndex(s => s.key === order.status);
  const isCancelled = order.status === 'Cancelled';
  const isOutForDelivery = order.status === 'Out for Delivery';

  return (
    <div className="min-h-screen pt-20 pb-24 bg-transparent selection:bg-rose-500 selection:text-white">
      {/* Inject Leaflet CSS override styles directly for custom wrappers */}
      <style>{`
        .custom-restaurant-icon-wrapper, .custom-customer-icon-wrapper, .custom-agent-icon-wrapper {
          background: transparent !important;
          border: none !important;
        }
        .leaflet-container {
          font-family: inherit;
        }
        .leaflet-bar {
          border: none !important;
          box-shadow: 0 4px 15px rgba(0,0,0,0.15) !important;
        }
        .leaflet-bar a {
          background-color: #27272a !important;
          color: #f4f4f5 !important;
          border-bottom: 1px solid #3f3f46 !important;
        }
        .leaflet-bar a:hover {
          background-color: #3f3f46 !important;
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-150 dark:border-gray-800 pb-6 mb-8 gap-4">
          <div>
            <span className="text-[10px] font-black uppercase text-primary tracking-widest bg-rose-50 dark:bg-rose-950/45 px-3 py-1 rounded-full">Bengaluru Express</span>
            <h1 className="text-3xl md:text-4xl font-serif font-black text-gray-900 dark:text-dark-text mt-3">Order Live Tracking</h1>
            <p className="text-gray-500 dark:text-gray-400 font-bold text-xs mt-1">
              Order ID: #{order.id} | Paid ₹{Math.round(order.total_amount)}
            </p>
          </div>
          
          <div className="shrink-0 flex items-center gap-3">
            {isCancelled ? (
              <span className="bg-red-500 text-white font-extrabold px-4.5 py-1.5 rounded-full text-xs uppercase tracking-wider shadow">
                Cancelled
              </span>
            ) : order.status === 'Delivered' ? (
              <span className="bg-emerald-600 text-white font-extrabold px-4.5 py-1.5 rounded-full text-xs uppercase tracking-wider shadow-md">
                Delivered
              </span>
            ) : isOutForDelivery ? (
              <div className="flex items-center space-x-2 bg-rose-50/50 dark:bg-rose-950/20 px-4 py-2 border border-rose-100 dark:border-rose-900/40 rounded-2xl">
                <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping shrink-0" />
                <span className="text-primary font-black text-xs uppercase tracking-wide">
                  En Route Live
                </span>
              </div>
            ) : (
              <div className="flex items-center space-x-2 bg-rose-50/50 dark:bg-rose-950/20 px-4 py-2 border border-rose-100 dark:border-rose-900/40 rounded-2xl">
                <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping shrink-0" />
                <span className="text-primary font-black text-xs uppercase tracking-wide">
                  Kitchen Dispatching
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Responsive Grid Layout based on Out for Delivery State */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Timeline Column */}
          <div className={`${
            isOutForDelivery ? 'lg:col-span-4' : 'lg:col-span-8'
          } bg-white dark:bg-dark-card border border-gray-150 dark:border-gray-800/80 rounded-3xl p-6 md:p-8 shadow-sm flex flex-col justify-between transition-all duration-300`}>
            
            <div>
              <h3 className="text-lg font-serif font-black text-gray-900 dark:text-dark-text mb-8 border-b border-gray-100 dark:border-gray-800 pb-3">
                Delivery Progress
              </h3>

              {isCancelled ? (
                <div className="p-6 bg-red-50 dark:bg-red-950/20 border border-red-150 rounded-2xl text-center">
                  <p className="font-extrabold text-red-500 text-base">This order has been cancelled.</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">If this was a mistake, please reach out to customer support.</p>
                </div>
              ) : (
                <div className="relative pl-8">
                  {/* Timeline vertical bar */}
                  <div className="absolute left-[1.125rem] top-3.5 bottom-3.5 w-0.5 bg-gray-100 dark:bg-gray-800">
                    {/* Dynamic filled progress */}
                    {activeIndex !== -1 && (
                      <motion.div 
                        initial={{ height: 0 }}
                        animate={{ height: `${(activeIndex / (STATUS_FLOW.length - 1)) * 100}%` }}
                        transition={{ duration: 0.8 }}
                        className="w-full bg-primary"
                      />
                    )}
                  </div>
                  
                  <div className="space-y-8">
                    {STATUS_FLOW.map((status, index) => {
                      const isCompleted = index <= activeIndex;
                      const isActive = index === activeIndex;
                      const Icon = status.icon;

                      return (
                        <div key={status.key} className="relative flex items-start">
                          {/* Timeline Ring Icon */}
                          <motion.div 
                            initial={{ scale: 0.8 }}
                            animate={{ 
                              scale: isActive ? 1.15 : 1,
                              backgroundColor: isCompleted ? 'var(--color-primary)' : 'rgba(156, 163, 175, 0.2)'
                            }}
                            className={`absolute -left-[2.15rem] w-7 h-7 rounded-full border-4 border-white dark:border-dark-card flex items-center justify-center text-white shadow-sm z-10`}
                          >
                            <Icon className="w-3 h-3 text-white" />
                          </motion.div>
                          
                          <div className="pl-6">
                            <h4 className={`text-base font-black ${
                              isCompleted ? 'text-gray-900 dark:text-dark-text' : 'text-gray-400'
                            } ${isActive ? 'text-primary' : ''}`}>
                              {status.label}
                            </h4>
                            <p className={`text-xs md:text-sm font-medium mt-1 leading-relaxed ${
                              isCompleted ? 'text-gray-500 dark:text-gray-400 font-semibold' : 'text-gray-400'
                            }`}>
                              {status.desc}
                            </p>
                            
                            {isActive && (
                              <motion.div
                                layoutId="active-indicator"
                                className="mt-3 inline-flex items-center text-[10px] font-black text-rose-500 bg-rose-50 dark:bg-rose-950/45 px-2.5 py-1 rounded-full uppercase tracking-wider gap-1"
                              >
                                <Sparkles className="w-3.5 h-3.5 animate-spin" /> Active Stage
                              </motion.div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom button triggers map on mobile, or provides quick scroll anchor */}
            {isOutForDelivery && (
              <div className="mt-8 border-t border-gray-100 dark:border-gray-800 pt-6">
                <button
                  onClick={() => setShowMobileMapDrawer(true)}
                  className="w-full lg:hidden bg-primary text-white font-extrabold py-3.5 px-4 rounded-2xl transition shadow-lg flex justify-center items-center gap-1.5 cursor-pointer text-sm"
                >
                  <Map className="w-4 h-4 shrink-0" />
                  View Live Map
                </button>
                <div className="hidden lg:block text-xs text-gray-400 font-semibold text-center uppercase tracking-wider">
                  📍 Map visualization actively rendered on screen
                </div>
              </div>
            )}
          </div>

          {/* Interactive Map Column (Middle Panel) */}
          {isOutForDelivery && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="lg:col-span-5 flex flex-col bg-white dark:bg-dark-card border border-gray-150 dark:border-gray-800/80 rounded-3xl p-6 shadow-sm overflow-hidden"
            >
              <div className="flex items-center justify-between mb-4 border-b border-gray-100 dark:border-gray-800 pb-3">
                <div>
                  <h3 className="text-lg font-serif font-black text-gray-900 dark:text-dark-text">
                    Live Delivery Tracking
                  </h3>
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mt-0.5">
                    On the way to you
                  </p>
                </div>
                {trackingData && (
                  <div className="text-right">
                    <span className="inline-block text-xs font-black text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-xl">
                      ETA: {trackingData.eta} mins
                    </span>
                    <span className="inline-block text-xs font-black text-rose-500 bg-rose-500/10 border border-rose-500/20 px-2.5 py-1 rounded-xl ml-2">
                      {trackingData.distance} km
                    </span>
                  </div>
                )}
              </div>

              {/* Leaflet Map Frame Container */}
              <div className="relative flex-grow min-h-[300px] lg:min-h-[380px] bg-[#121214] rounded-2xl overflow-hidden border border-gray-150 dark:border-gray-800">
                <div ref={mapContainerRef} className="absolute inset-0 w-full h-full z-10" />
              </div>

              {/* Map Footer Information */}
              <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-wide">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping shrink-0" />
                  <span>Live Location Updates every 10s</span>
                </div>
                <span>OSM via Leaflet</span>
              </div>
            </motion.div>
          )}

          {/* Right Column: Order Details & Simulator */}
          <div className={`${
            isOutForDelivery ? 'lg:col-span-3' : 'lg:col-span-4'
          } shrink-0 space-y-6`}>
            
            {/* 1. Live Simulator Console Panel (Hackathon Ready feature!) */}
            <div className="bg-gradient-to-br from-gray-900 to-rose-950 text-white rounded-3xl p-6 shadow-xl border border-gray-800 relative overflow-hidden">
              <div className="absolute inset-0 bg-radial from-rose-500/10 to-transparent pointer-events-none" />
              
              <h3 className="text-lg font-serif font-black text-rose-200 mb-4 border-b border-white/10 pb-3 flex items-center gap-2 relative z-10">
                <Sparkles className="w-5 h-5 text-primary animate-pulse" /> Dispatch Terminal
              </h3>
              
              <div className="space-y-4 relative z-10">
                <div className="flex justify-between items-center bg-white/5 border border-white/10 px-3.5 py-2.5 rounded-2xl">
                  <span className="text-xs text-rose-300 font-bold uppercase tracking-wider">Auto-Pilot</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={autoAdvance} 
                      onChange={(e) => setAutoAdvance(e.target.checked)} 
                      className="sr-only peer" 
                    />
                    <div className="w-9 h-5 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4">
                  {STATUS_FLOW.map((s) => {
                    const isPassedOrCurrent = STATUS_FLOW.findIndex(flow => flow.key === s.key) <= activeIndex;
                    return (
                      <button
                        key={s.key}
                        onClick={() => simulateStatusChange(s.key)}
                        disabled={simulatorLoading || isCancelled}
                        className={`py-2 px-2.5 rounded-xl border text-[10px] font-black transition text-center shrink-0 cursor-pointer ${
                          order.status === s.key
                            ? 'bg-primary border-primary text-white shadow-md'
                            : isPassedOrCurrent
                            ? 'border-white/20 bg-white/10 text-white hover:bg-white/15'
                            : 'border-white/10 bg-transparent text-gray-400 hover:bg-white/5'
                        }`}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                  
                  <button
                    onClick={() => simulateStatusChange('Cancelled')}
                    disabled={simulatorLoading || isCancelled || order.status === 'Delivered'}
                    className="col-span-2 py-2 px-2.5 rounded-xl border border-red-500/30 bg-red-950/20 text-red-400 hover:bg-red-950/40 text-[10px] font-black cursor-pointer shrink-0"
                  >
                    Force Order Cancellation
                  </button>
                </div>
                
                <p className="text-[9px] text-rose-300/80 font-bold uppercase text-center mt-3 tracking-wide">
                  🚀 Interactive console synced to SQLite Database
                </p>
              </div>
            </div>

            {/* 2. Order Ticket Details summary */}
            <div className="bg-white dark:bg-dark-card border border-gray-150 dark:border-gray-800/80 rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-serif font-black text-gray-900 dark:text-dark-text mb-4 border-b border-gray-100 dark:border-gray-800 pb-3">
                Order Ticket
              </h3>

              <div className="space-y-4 text-xs font-semibold text-gray-700 dark:text-gray-300">
                <div>
                  <p className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Deliver to</p>
                  <p className="mt-1 font-bold leading-relaxed">{order.delivery_address_details?.street_address}, {order.delivery_address_details?.city}</p>
                </div>

                {order.delivery_agent && (
                  <div>
                    <p className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Assigned Delivery Executive</p>
                    <p className="mt-1 font-bold flex items-center gap-1">
                       🛵 {order.delivery_agent.first_name || 'Ravi'} {order.delivery_agent.last_name || 'Kumar'}
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Restaurant contact</p>
                  <p className="mt-1 font-bold">{order.restaurant_details?.address}</p>
                </div>

                <div>
                  <p className="text-gray-400 font-bold uppercase tracking-wider text-[9px] mb-2">Itemized Invoice</p>
                  <div className="space-y-2.5 max-h-40 overflow-y-auto pr-1">
                    {order.items && order.items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center text-sm font-bold text-gray-800 dark:text-gray-300">
                        <span className="line-clamp-1">{item.menu_item_details?.name} (x{item.quantity})</span>
                        <span className="shrink-0 ml-4">₹{Math.round(item.price_at_time_of_order * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 dark:border-gray-800 mt-4 flex items-center justify-between text-base text-gray-900 dark:text-dark-text font-black font-serif">
                  <span>Grand Total</span>
                  <span>₹{Math.round(order.total_amount)}</span>
                </div>
              </div>
            </div>

            {/* Help desk button */}
            <div className="text-center py-2">
              <Link 
                to="/profile" 
                className="text-xs font-black text-primary hover:text-rose-600 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <HelpCircle className="w-4 h-4 shrink-0" />
                Go to Order History
              </Link>
            </div>
            
          </div>
          
        </div>
      </div>

      {/* MOBILE MAP DRAWER (Stunning Bottom Sheet Layout!) */}
      <AnimatePresence>
        {showMobileMapDrawer && isOutForDelivery && (
          <div className="fixed inset-0 z-50 flex items-end justify-center lg:hidden">
            {/* Dark backgound overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileMapDrawer(false)}
              className="absolute inset-0 bg-black cursor-pointer"
            />

            {/* Bottom Sheet wrapper */}
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="bg-white dark:bg-[#121214] w-full max-h-[85vh] rounded-t-[32px] shadow-2xl relative z-10 flex flex-col p-6 overflow-hidden border-t border-gray-100 dark:border-gray-800"
            >
              {/* Drag Handle indicator */}
              <div className="w-12 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mb-4 shrink-0" />

              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-serif font-black text-gray-900 dark:text-dark-text">Live Delivery Map</h3>
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mt-0.5">En route to your Indiranagar location</p>
                </div>
                
                <button
                  onClick={() => setShowMobileMapDrawer(false)}
                  className="bg-gray-100 dark:bg-gray-800 p-2.5 rounded-full text-gray-500 hover:text-gray-900 shrink-0 cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Inline dynamic metrics */}
              {trackingData && (
                <div className="flex gap-3 mb-4 shrink-0">
                  <span className="text-xs font-black text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl">
                    ⏱️ ETA: {trackingData.eta} mins
                  </span>
                  <span className="text-xs font-black text-rose-500 bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-xl">
                    🛵 {trackingData.distance} km remaining
                  </span>
                </div>
              )}

              {/* Mobile map target */}
              <div className="flex-grow min-h-[350px] relative bg-[#121214] rounded-2xl overflow-hidden border border-gray-150 dark:border-gray-800 mb-4 shadow-inner">
                {/* Clone the ref target to display map inside bottom sheet */}
                <div ref={(el) => {
                  if (el) {
                    mapContainerRef.current = el;
                    // Trigger map re-render trigger hook
                    if (trackingData) {
                      setTrackingData({ ...trackingData });
                    }
                  }
                }} className="absolute inset-0 w-full h-full z-10" />
              </div>

              <div className="text-center text-[10px] text-gray-400 uppercase tracking-widest font-black py-2">
                ⚡ updates live every 10 seconds
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default OrderTracking;
