import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Search, Clock, Star, Sparkles, Filter, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const CATEGORIES = [
  { id: 'all', name: 'All Bites', img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=150' },
  { id: 'biryani', name: 'Biryani', img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=150' },
  { id: 'burger', name: 'Burgers', img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=150' },
  { id: 'south', name: 'South Indian', img: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=150' },
  { id: 'pizza', name: 'Pizzas & Pasta', img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=150' },
  { id: 'chinese', name: 'Indo-Chinese', img: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=150' },
  { id: 'mexican', name: 'Mexican & Bowls', img: 'https://images.unsplash.com/photo-1562059390-a761a084768e?q=80&w=150' }
];

const BENGALURU_AREAS = [
  'All Areas', 'Indiranagar', 'Koramangala', 'HSR Layout', 'MG Road', 'Jayanagar', 
  'Whitefield', 'Marathahalli', 'Rajajinagar', 'Electronic City', 'Malleshwaram'
];

const Home = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedArea, setSelectedArea] = useState('All Areas');
  const [showAreaDropdown, setShowAreaDropdown] = useState(false);
  
  // Filter Badges
  const [filterVeg, setFilterVeg] = useState(false);
  const [filterRating45, setFilterRating45] = useState(false);
  const [filterFastDelivery, setFilterFastDelivery] = useState(false);
  const [filterBudget, setFilterBudget] = useState(false);

  // Recommendations state
  const [recommendations, setRecommendations] = useState(null);
  const [recLoading, setRecLoading] = useState(true);

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const response = await axios.get('http://127.0.0.1:8000/api/restaurants/');
        setRestaurants(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching restaurants:', error);
        setLoading(false);
      }
    };

    const fetchRecommendations = async () => {
      try {
        const response = await axios.get('http://127.0.0.1:8000/api/analytics/recommendations/');
        setRecommendations(response.data);
        setRecLoading(false);
      } catch (error) {
        console.error('Error fetching recommendations:', error);
        setRecLoading(false);
      }
    };

    fetchRestaurants();
    fetchRecommendations();
  }, []);

  // Filter & Search logic
  const filteredRestaurants = restaurants.filter((res) => {
    // 1. Search Query Match
    const matchesSearch = 
      res.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.cuisine_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.location_area.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.description.toLowerCase().includes(searchQuery.toLowerCase());

    // 2. Area Match
    const matchesArea = selectedArea === 'All Areas' || res.location_area === selectedArea;

    // 3. Category Match (Cuisine checking)
    let matchesCategory = true;
    if (selectedCategory !== 'all') {
      const term = selectedCategory.toLowerCase();
      if (term === 'south') {
        matchesCategory = res.cuisine_type.toLowerCase().includes('south');
      } else if (term === 'burger') {
        matchesCategory = res.cuisine_type.toLowerCase().includes('burger') || res.cuisine_type.toLowerCase().includes('cafe');
      } else if (term === 'pizza') {
        matchesCategory = res.cuisine_type.toLowerCase().includes('pizza') || res.cuisine_type.toLowerCase().includes('italian');
      } else if (term === 'chinese') {
        matchesCategory = res.cuisine_type.toLowerCase().includes('chinese') || res.cuisine_type.toLowerCase().includes('asian');
      } else if (term === 'mexican') {
        matchesCategory = res.cuisine_type.toLowerCase().includes('mexican') || res.cuisine_type.toLowerCase().includes('healthy');
      } else {
        matchesCategory = res.cuisine_type.toLowerCase().includes(term);
      }
    }

    // 4. Veg Only Match
    const isPureVeg = 
      res.cuisine_type.toLowerCase().includes('pure veg') ||
      res.name === 'Rameshwaram Cafe' ||
      res.name === 'Vidyarthi Bhavan' ||
      res.name === 'A2B - Adyar Ananda Bhavan';
    const matchesVeg = !filterVeg || isPureVeg;

    // 5. Rating Match
    const matchesRating = !filterRating45 || parseFloat(res.rating) >= 4.5;

    // 6. Delivery Time Match
    const matchesDelivery = !filterFastDelivery || res.delivery_time_mins <= 25;

    // 7. Cost Match
    const matchesBudget = !filterBudget || parseFloat(res.cost_for_two) <= 400;

    return matchesSearch && matchesArea && matchesCategory && matchesVeg && matchesRating && matchesDelivery && matchesBudget;
  });

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedArea('All Areas');
    setFilterVeg(false);
    setFilterRating45(false);
    setFilterFastDelivery(false);
    setFilterBudget(false);
  };

  return (
    <div className="bg-transparent pb-24">
      {/* Dynamic Animated Hero Section */}
      <div className="relative pt-20 pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Soft Premium Mesh Gradients */}
        <div 
          className="absolute inset-0 z-0 pointer-events-none opacity-40 dark:opacity-20 transition-all duration-700"
          style={{
            background: 'radial-gradient(circle at 75% 20%, #f43f5e 0%, transparent 45%), radial-gradient(circle at 20% 80%, #fbbf24 0%, transparent 35%)',
          }}
        />
        
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col pt-12">
          {/* Badge */}
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center space-x-2 bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/50 rounded-full px-4.5 py-1.5 w-max mb-8 shadow-sm"
          >
            <MapPin className="w-4 h-4 text-primary animate-bounce" />
            <span className="text-sm font-semibold text-rose-700 dark:text-rose-300">Bengaluru's Elite Cuisines Only</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl lg:text-8xl font-serif font-black text-gray-900 dark:text-dark-text leading-tight mb-6"
          >
            Bengaluru's tastiest,<br />
            <span className="text-primary italic font-semibold relative">
              delivered in minutes.
              <span className="absolute left-0 bottom-1 w-full h-2 bg-rose-500/20 rounded-full -z-10" />
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mb-10 leading-relaxed"
          >
            From hot crispy Vidyarthi Bhavan dosas to spice-infused Meghana boneless biryanis — order direct from Bengaluru's most popular destinations.
          </motion.p>

          {/* Search and Area Selection Box */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="relative max-w-3xl flex flex-col md:flex-row items-stretch bg-white dark:bg-dark-card rounded-2xl md:rounded-full p-2 border border-gray-200 dark:border-gray-800 shadow-xl space-y-2 md:space-y-0"
          >
            <div className="pl-4 flex-grow flex items-center min-w-0">
              <Search className="w-5 h-5 text-gray-400 shrink-0" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Biryani, Burgers, Dosa, Indiranagar..." 
                className="w-full bg-transparent px-3 py-3 text-gray-900 dark:text-dark-text focus:outline-none text-base"
              />
            </div>
            
            {/* Area Filter */}
            <div className="relative shrink-0 flex items-center">
              <button 
                onClick={() => setShowAreaDropdown(!showAreaDropdown)}
                className="w-full md:w-auto bg-gray-50 dark:bg-gray-800/80 rounded-xl md:rounded-full flex items-center justify-between px-6 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700/80 transition"
              >
                <span className="font-semibold text-gray-800 dark:text-gray-300 text-sm whitespace-nowrap">{selectedArea}</span>
                <Clock className="w-4 h-4 ml-2.5 text-gray-500" />
              </button>
              
              <AnimatePresence>
                {showAreaDropdown && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-dark-card border border-gray-100 dark:border-gray-800 rounded-2xl shadow-2xl z-50 max-h-64 overflow-y-auto p-2"
                  >
                    {BENGALURU_AREAS.map((area) => (
                      <button
                        key={area}
                        onClick={() => {
                          setSelectedArea(area);
                          setShowAreaDropdown(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-sm rounded-xl font-medium transition ${
                          selectedArea === area 
                            ? 'bg-rose-50 dark:bg-rose-950/30 text-primary' 
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                        }`}
                      >
                        {area}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Categories Section (Real Horizontal Slide) */}
        <section className="relative">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl md:text-3xl font-serif font-black text-gray-900 dark:text-dark-text">What's on your mind?</h2>
            <span className="text-sm font-medium text-rose-500 dark:text-rose-400">Bengaluru favorites</span>
          </div>
          <div className="flex space-x-5 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-800">
            {CATEGORIES.map((cat) => (
              <button 
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className="flex flex-col items-center shrink-0 group focus:outline-none"
              >
                <div className={`w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden mb-2.5 transition p-1 ${
                  selectedCategory === cat.id 
                    ? 'ring-4 ring-primary shadow-lg scale-105' 
                    : 'ring-2 ring-gray-100 dark:ring-gray-800 group-hover:scale-105'
                }`}>
                  <img src={cat.img} alt={cat.name} className="w-full h-full object-cover rounded-full" />
                </div>
                <span className={`text-xs md:text-sm font-bold transition ${
                  selectedCategory === cat.id 
                    ? 'text-primary' 
                    : 'text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-dark-text'
                }`}>
                  {cat.name}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Dynamic Recommendations Carousel */}
        {recommendations && (
          <motion.section 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-rose-50/50 dark:bg-rose-950/10 rounded-3xl p-6 md:p-8 border border-rose-100/50 dark:border-rose-900/10"
          >
            <div className="flex items-center space-x-2.5 mb-6">
              <Sparkles className="w-6 h-6 text-primary fill-primary/20" />
              <h2 className="text-2xl md:text-3xl font-serif font-black text-gray-900 dark:text-dark-text">Special Picks For You</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Card 1: Trending */}
              <div className="bg-white dark:bg-dark-card border border-rose-100/50 dark:border-rose-950/50 p-5 rounded-2xl shadow-sm">
                <span className="text-[10px] uppercase font-bold text-rose-500 tracking-wider bg-rose-50 dark:bg-rose-950/50 px-2.5 py-1 rounded-full">🔥 Hot & Trending</span>
                {recommendations.trending_in_bengaluru?.length > 0 && (
                  <Link to={`/restaurant/${recommendations.trending_in_bengaluru[0].id}`} className="block mt-4 group">
                    <img src={recommendations.trending_in_bengaluru[0].banner_image} className="w-full h-32 object-cover rounded-xl mb-3 group-hover:opacity-90 transition" />
                    <h3 className="font-bold text-lg text-gray-900 dark:text-dark-text group-hover:text-primary transition">{recommendations.trending_in_bengaluru[0].name}</h3>
                    <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400 mt-1">
                      <Star className="w-4 h-4 text-primary fill-primary" />
                      <span className="font-bold text-gray-900 dark:text-dark-text">{recommendations.trending_in_bengaluru[0].rating}</span>
                      <span>·</span>
                      <span>{recommendations.trending_in_bengaluru[0].location_area}</span>
                    </div>
                  </Link>
                )}
              </div>

              {/* Card 2: Recommended */}
              <div className="bg-white dark:bg-dark-card border border-rose-100/50 dark:border-rose-950/50 p-5 rounded-2xl shadow-sm">
                <span className="text-[10px] uppercase font-bold text-rose-500 tracking-wider bg-rose-50 dark:bg-rose-950/50 px-2.5 py-1 rounded-full">🎯 Curated Just For You</span>
                {recommendations.popular_near_you?.length > 1 && (
                  <Link to={`/restaurant/${recommendations.popular_near_you[1].id}`} className="block mt-4 group">
                    <img src={recommendations.popular_near_you[1].banner_image} className="w-full h-32 object-cover rounded-xl mb-3 group-hover:opacity-90 transition" />
                    <h3 className="font-bold text-lg text-gray-900 dark:text-dark-text group-hover:text-primary transition">{recommendations.popular_near_you[1].name}</h3>
                    <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400 mt-1">
                      <Star className="w-4 h-4 text-primary fill-primary" />
                      <span className="font-bold text-gray-900 dark:text-dark-text">{recommendations.popular_near_you[1].rating}</span>
                      <span>·</span>
                      <span>{recommendations.popular_near_you[1].location_area}</span>
                    </div>
                  </Link>
                )}
              </div>

              {/* Card 3: Personalized past orders or fallbacks */}
              <div className="bg-white dark:bg-dark-card border border-rose-100/50 dark:border-rose-950/50 p-5 rounded-2xl shadow-sm">
                <span className="text-[10px] uppercase font-bold text-rose-500 tracking-wider bg-rose-50 dark:bg-rose-950/50 px-2.5 py-1 rounded-full">⚡ Fast & Pocket-friendly</span>
                {recommendations.popular_near_you?.length > 3 && (
                  <Link to={`/restaurant/${recommendations.popular_near_you[3].id}`} className="block mt-4 group">
                    <img src={recommendations.popular_near_you[3].banner_image} className="w-full h-32 object-cover rounded-xl mb-3 group-hover:opacity-90 transition" />
                    <h3 className="font-bold text-lg text-gray-900 dark:text-dark-text group-hover:text-primary transition">{recommendations.popular_near_you[3].name}</h3>
                    <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400 mt-1">
                      <Star className="w-4 h-4 text-primary fill-primary" />
                      <span className="font-bold text-gray-900 dark:text-dark-text">{recommendations.popular_near_you[3].rating}</span>
                      <span>·</span>
                      <span>{recommendations.popular_near_you[3].delivery_time_mins} mins</span>
                    </div>
                  </Link>
                )}
              </div>
            </div>
          </motion.section>
        )}

        {/* All Restaurants List with Controls */}
        <section id="restaurants-section">
          {/* Controls Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 space-y-4 md:space-y-0 border-b border-gray-100 dark:border-gray-800 pb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-serif font-black text-gray-900 dark:text-dark-text">
                {filteredRestaurants.length} restaurants
                <span className="text-gray-400 dark:text-gray-500 font-sans font-medium text-lg ml-2">in {selectedArea}</span>
              </h2>
            </div>
            
            {/* Advanced Filters */}
            <div className="flex items-center space-x-2.5 overflow-x-auto pb-2 md:pb-0">
              <button 
                onClick={() => setFilterVeg(!filterVeg)}
                className={`whitespace-nowrap px-4.5 py-2 rounded-full border text-xs md:text-sm font-semibold transition cursor-pointer flex items-center ${
                  filterVeg 
                    ? 'bg-emerald-500 border-emerald-500 text-white shadow-md' 
                    : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full mr-2 ${filterVeg ? 'bg-white' : 'bg-emerald-500'}`} />
                Pure Veg
              </button>

              <button 
                onClick={() => setFilterRating45(!filterRating45)}
                className={`whitespace-nowrap px-4.5 py-2 rounded-full border text-xs md:text-sm font-semibold transition cursor-pointer flex items-center ${
                  filterRating45 
                    ? 'bg-rose-500 border-rose-500 text-white shadow-md' 
                    : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                <Star className="w-3.5 h-3.5 mr-1.5 fill-current" />
                Rating 4.5+
              </button>

              <button 
                onClick={() => setFilterFastDelivery(!filterFastDelivery)}
                className={`whitespace-nowrap px-4.5 py-2 rounded-full border text-xs md:text-sm font-semibold transition cursor-pointer flex items-center ${
                  filterFastDelivery 
                    ? 'bg-amber-500 border-amber-500 text-white shadow-md' 
                    : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                <Clock className="w-3.5 h-3.5 mr-1.5" />
                Fast Delivery
              </button>

              <button 
                onClick={() => setFilterBudget(!filterBudget)}
                className={`whitespace-nowrap px-4.5 py-2 rounded-full border text-xs md:text-sm font-semibold transition cursor-pointer flex items-center ${
                  filterBudget 
                    ? 'bg-indigo-500 border-indigo-500 text-white shadow-md' 
                    : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                ₹ Budget (≤400)
              </button>

              {(filterVeg || filterRating45 || filterFastDelivery || filterBudget || searchQuery || selectedCategory !== 'all' || selectedArea !== 'All Areas') && (
                <button 
                  onClick={clearAllFilters}
                  className="whitespace-nowrap px-4.5 py-2 rounded-full border border-rose-200 text-rose-500 hover:bg-rose-50 font-bold text-xs md:text-sm flex items-center transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5 mr-1" />
                  Clear All
                </button>
              )}
            </div>
          </div>
          
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500 space-y-4">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              <span className="font-medium">Discovering Bengaluru's kitchens...</span>
            </div>
          ) : filteredRestaurants.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-24 text-center"
            >
              <div className="bg-rose-50 dark:bg-rose-950/20 p-6 rounded-full mb-6">
                <Filter className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-gray-900 dark:text-dark-text mb-2">No Restaurants Match Your Filters</h3>
              <p className="text-gray-500 dark:text-gray-400 max-w-md mb-8">Try clearing search keywords or removing selected filters to view Bengaluru's delicious cuisines.</p>
              <button 
                onClick={clearAllFilters}
                className="px-6 py-3 bg-primary text-white font-bold rounded-full shadow-lg hover:bg-primary/95 transition cursor-pointer"
              >
                Reset Search Filters
              </button>
            </motion.div>
          ) : (
            <motion.div 
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
            >
              <AnimatePresence>
                {filteredRestaurants.map((res) => {
                  const isVegRestaurant = 
                    res.cuisine_type.toLowerCase().includes('pure veg') ||
                    res.name === 'Rameshwaram Cafe' ||
                    res.name === 'Vidyarthi Bhavan' ||
                    res.name === 'A2B - Adyar Ananda Bhavan';

                  return (
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                      key={res.id}
                    >
                      <Link to={`/restaurant/${res.id}`} className="block group h-full">
                        <div className="bg-white dark:bg-dark-card rounded-3xl overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-150/60 dark:border-gray-800/80 h-full flex flex-col group-hover:-translate-y-1">
                          <div className="relative overflow-hidden aspect-[4/3]">
                            <img 
                              src={res.banner_image || res.logo} 
                              alt={res.name} 
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                            />
                            
                            {/* Veg indicator badge */}
                            {isVegRestaurant && (
                              <div className="absolute top-4 right-4 bg-emerald-600 text-white text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider shadow-md">
                                Pure Veg
                              </div>
                            )}

                            {/* Sticky rating */}
                            <div className="absolute bottom-4 left-4 bg-white/95 dark:bg-dark-bg/95 backdrop-blur-md px-2.5 py-1 rounded-xl flex items-center shadow-lg">
                              <Star className="w-3.5 h-3.5 text-primary fill-primary mr-1" />
                              <span className="font-extrabold text-sm text-gray-900 dark:text-dark-text">{parseFloat(res.rating).toFixed(1)}</span>
                            </div>
                          </div>
                          
                          <div className="p-5 flex flex-col flex-grow">
                            <h3 className="font-serif font-black text-xl text-gray-900 dark:text-dark-text mb-1 group-hover:text-primary transition">
                              {res.name}
                            </h3>
                            <p className="text-gray-500 dark:text-gray-400 text-xs md:text-sm font-medium line-clamp-1 mb-4">
                              {res.cuisine_type}
                            </p>
                            
                            <div className="flex items-center justify-between text-gray-700 dark:text-gray-300 text-xs font-bold mt-auto pt-3 border-t border-gray-100/50 dark:border-gray-800/50">
                              <div className="flex items-center">
                                <Clock className="w-3.5 h-3.5 mr-1 text-primary shrink-0" />
                                {res.delivery_time_mins} min
                              </div>
                              <div>
                                ₹{Math.round(res.cost_for_two)} for two
                              </div>
                            </div>
                            
                            <p className="text-gray-400 dark:text-gray-500 text-[11px] font-semibold mt-2">
                              📍 {res.location_area}
                            </p>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </section>

      </div>
    </div>
  );
};

export default Home;
