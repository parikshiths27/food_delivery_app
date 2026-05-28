import React, { useState, useEffect, useContext, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Star, Clock, ShoppingBag, ArrowRight, Sparkles, Heart } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const RestaurantDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  // Filters
  const [vegOnly, setVegOnly] = useState(false);
  const [nonVegOnly, setNonVegOnly] = useState(false);
  const [searchMenuQuery, setSearchMenuQuery] = useState('');

  // Active Category Scrolling
  const [activeCategory, setActiveCategory] = useState(null);
  const categoryRefs = useRef({});

  const { addToCart, updateQuantity, getItemQuantity, cartItems, cartTotal } = useContext(CartContext);

  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
        const response = await axios.get(`http://127.0.0.1:8000/api/restaurants/${id}/`);
        setRestaurant(response.data);
        if (response.data.categories && response.data.categories.length > 0) {
          setActiveCategory(response.data.categories[0].id);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching restaurant details:', error);
        setLoading(false);
      }
    };

    const checkFavoriteStatus = async () => {
      if (!user) return;
      try {
        const response = await axios.get('http://127.0.0.1:8000/api/favorites/');
        const favorites = response.data;
        const exists = favorites.some(fav => fav.restaurant === parseInt(id));
        setIsFavorite(exists);
      } catch (err) {
        console.error('Failed to fetch favorites:', err);
      }
    };

    fetchRestaurant();
    checkFavoriteStatus();
  }, [id, user]);

  const toggleFavorite = async () => {
    if (!user) {
      alert("Please login to add favorites.");
      return;
    }
    setFavoriteLoading(true);
    try {
      if (isFavorite) {
        // Find favorite ID
        const response = await axios.get('http://127.0.0.1:8000/api/favorites/');
        const favObj = response.data.find(fav => fav.restaurant === parseInt(id));
        if (favObj) {
          await axios.delete(`http://127.0.0.1:8000/api/favorites/${favObj.id}/`);
          setIsFavorite(false);
        }
      } else {
        await axios.post('http://127.0.0.1:8000/api/favorites/', { restaurant_id: id });
        setIsFavorite(true);
      }
    } catch (err) {
      console.error('Error updating favorite:', err);
    } finally {
      setFavoriteLoading(false);
    }
  };

  const scrollToCategory = (catId) => {
    setActiveCategory(catId);
    const element = document.getElementById(`category-${catId}`);
    if (element) {
      const headerOffset = 160;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-32 flex flex-col items-center justify-center text-gray-500 space-y-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="font-semibold text-lg">Setting up your dining table...</span>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-bold font-serif text-gray-900 dark:text-dark-text mb-4">Kitchen is Closed</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8">This restaurant could not be found or is inactive.</p>
          <Link to="/" className="px-6 py-3 bg-primary text-white font-bold rounded-full shadow-lg">Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-transparent min-h-screen pb-32 pt-20">
      
      {/* Restaurant Header Section */}
      <div className="relative overflow-hidden bg-white dark:bg-dark-card border-b border-gray-150 dark:border-gray-800/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
          <div className="flex flex-col md:flex-row gap-8 items-start relative z-10">
            <div className="relative w-full md:w-80 h-52 md:h-56 shrink-0 rounded-2xl overflow-hidden shadow-md">
              <img 
                src={restaurant.banner_image || restaurant.logo} 
                alt={restaurant.name} 
                className="w-full h-full object-cover"
              />
              <button 
                onClick={toggleFavorite}
                disabled={favoriteLoading}
                className="absolute top-4 right-4 bg-white/90 dark:bg-dark-bg/90 p-2.5 rounded-full hover:scale-105 transition shadow-lg shrink-0 cursor-pointer"
              >
                <Heart className={`w-5 h-5 ${isFavorite ? 'text-primary fill-primary' : 'text-gray-600 dark:text-gray-300'}`} />
              </button>
            </div>
            
            <div className="flex-1 space-y-4 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl md:text-5xl font-serif font-black text-gray-900 dark:text-dark-text leading-tight">{restaurant.name}</h1>
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-base md:text-lg font-medium">{restaurant.cuisine_type} • {restaurant.location_area}</p>
              
              <div className="flex gap-8 mt-6 pt-6 border-t border-gray-100/80 dark:border-gray-800/60">
                <div className="flex flex-col">
                  <span className="font-black text-gray-900 dark:text-dark-text text-xl flex items-center">
                    <Star className="w-5 h-5 text-primary fill-primary mr-1" /> {parseFloat(restaurant.rating).toFixed(1)}
                  </span>
                  <span className="text-xs text-gray-400 dark:text-gray-500 mt-1 font-semibold">1,000+ ratings</span>
                </div>
                
                <div className="border-l border-gray-150 dark:border-gray-800 pl-8 flex flex-col">
                  <span className="font-black text-gray-900 dark:text-dark-text text-xl flex items-center">
                     <Clock className="w-5 h-5 text-primary mr-2" /> {restaurant.delivery_time_mins} mins
                  </span>
                  <span className="text-xs text-gray-400 dark:text-gray-500 mt-1 font-semibold">Fast delivery</span>
                </div>

                <div className="border-l border-gray-150 dark:border-gray-800 pl-8 flex flex-col">
                  <span className="font-black text-gray-900 dark:text-dark-text text-xl">₹{Math.round(restaurant.cost_for_two)}</span>
                  <span className="text-xs text-gray-400 dark:text-gray-500 mt-1 font-semibold">For two</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Menu Filters and Quick Category Scroll */}
      <div className="sticky top-16 z-30 bg-white/95 dark:bg-dark-bg/95 backdrop-blur-md border-b border-gray-150 dark:border-gray-800 py-3 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Quick Scroll Categories */}
          <div className="flex items-center space-x-3 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {restaurant.categories && restaurant.categories.map((category) => (
              <button
                key={category.id}
                onClick={() => scrollToCategory(category.id)}
                className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs md:text-sm font-bold transition shrink-0 cursor-pointer ${
                  activeCategory === category.id
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-gray-50 dark:bg-gray-800/80 text-gray-700 dark:text-gray-300 hover:bg-gray-100'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          {/* Filters (Veg / Non-Veg / Search) */}
          <div className="flex items-center space-x-3 shrink-0">
            <button
              onClick={() => {
                setVegOnly(!vegOnly);
                if (nonVegOnly) setNonVegOnly(false);
              }}
              className={`px-3.5 py-1.5 rounded-full border text-xs font-bold transition flex items-center cursor-pointer ${
                vegOnly 
                  ? 'bg-emerald-600 border-emerald-600 text-white' 
                  : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              <span className={`w-2.5 h-2.5 rounded-full mr-1.5 ${vegOnly ? 'bg-white' : 'bg-emerald-600'}`} />
              Veg
            </button>

            <button
              onClick={() => {
                setNonVegOnly(!nonVegOnly);
                if (vegOnly) setVegOnly(false);
              }}
              className={`px-3.5 py-1.5 rounded-full border text-xs font-bold transition flex items-center cursor-pointer ${
                nonVegOnly 
                  ? 'bg-rose-600 border-rose-600 text-white' 
                  : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              <span className={`w-2.5 h-2.5 rounded-full mr-1.5 ${nonVegOnly ? 'bg-white' : 'bg-rose-600'}`} />
              Non-Veg
            </button>

            {/* Menu Search */}
            <div className="relative">
              <input
                type="text"
                value={searchMenuQuery}
                onChange={(e) => setSearchMenuQuery(e.target.value)}
                placeholder="Search menu..."
                className="px-4 py-1.5 rounded-full bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700 text-xs text-gray-900 dark:text-dark-text focus:outline-none w-36 focus:w-48 transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Menu List */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {restaurant.categories && restaurant.categories.map((category) => {
          // Filter items based on filters
          const filteredItems = category.menu_items?.filter((item) => {
            const matchesVeg = !vegOnly || item.is_veg;
            const matchesNonVeg = !nonVegOnly || !item.is_veg;
            const matchesSearch = item.name.toLowerCase().includes(searchMenuQuery.toLowerCase()) || 
                                  item.description.toLowerCase().includes(searchMenuQuery.toLowerCase());
            return matchesVeg && matchesNonVeg && matchesSearch;
          }) || [];

          if (filteredItems.length === 0) return null;

          return (
            <div 
              key={category.id} 
              id={`category-${category.id}`} 
              className="mb-14 scroll-mt-36"
            >
              <h2 className="text-2xl md:text-3xl font-serif font-black text-gray-900 dark:text-dark-text mb-6">
                {category.name}
              </h2>
              
              <div className="space-y-6">
                {filteredItems.map((item) => {
                  const quantity = getItemQuantity(item.id);
                  return (
                    <motion.div 
                      key={item.id} 
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white dark:bg-dark-card p-5 md:p-6 rounded-2xl border border-gray-150/60 dark:border-gray-800/80 flex justify-between gap-5 md:gap-6 hover:shadow-lg transition-all duration-300"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2.5">
                          <span className={`w-3.5 h-3.5 border ${item.is_veg ? 'border-emerald-600' : 'border-rose-600'} rounded flex items-center justify-center p-0.5 shrink-0`}>
                            <span className={`w-1.5 h-1.5 ${item.is_veg ? 'bg-emerald-600' : 'bg-rose-600'} rounded-full`}></span>
                          </span>
                          {item.price > 250 && (
                            <span className="font-extrabold text-primary text-[9px] uppercase tracking-wider bg-rose-50 dark:bg-rose-950/45 px-2 py-0.5 rounded flex items-center">
                              <Sparkles className="w-2.5 h-2.5 mr-1" /> Premium Choice
                            </span>
                          )}
                        </div>
                        
                        <h3 className="text-lg md:text-xl font-bold text-gray-900 dark:text-dark-text font-serif leading-tight">{item.name}</h3>
                        <p className="font-extrabold text-gray-900 dark:text-dark-text mt-1.5 text-base">₹{Math.round(item.price)}</p>
                        
                        <p className="text-gray-500 dark:text-gray-400 text-sm mt-3 leading-relaxed font-medium max-w-xl">
                          {item.description}
                        </p>
                      </div>
                      
                      <div className="relative w-28 h-28 md:w-32 md:h-32 flex-shrink-0 bg-gray-50 dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm">
                        <img 
                          src={item.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=300"} 
                          alt={item.name} 
                          className="w-full h-full object-cover rounded-2xl hover:scale-105 transition duration-500"
                        />
                        
                        <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-24">
                          {quantity > 0 ? (
                            <div className="flex items-center justify-between bg-white dark:bg-dark-card border border-gray-150 dark:border-gray-700 shadow-md rounded-xl py-1 px-2.5">
                              <button 
                                onClick={() => updateQuantity(item.id, quantity - 1)}
                                className="text-gray-500 hover:text-primary font-black text-base w-5 cursor-pointer"
                              >
                                -
                              </button>
                              <span className="font-extrabold text-primary text-sm">{quantity}</span>
                              <button 
                                onClick={() => updateQuantity(item.id, quantity + 1)}
                                className="text-gray-500 hover:text-primary font-black text-base w-5 cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button 
                              onClick={() => addToCart(item, restaurant)}
                              className="w-full bg-white dark:bg-dark-card text-primary border border-gray-150 dark:border-gray-700 shadow-md font-extrabold text-xs py-2 px-4 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition cursor-pointer"
                            >
                              ADD
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {(!restaurant.categories || restaurant.categories.length === 0) && (
          <p className="text-gray-500 text-center py-12">No menu categories found.</p>
        )}
      </div>

      {/* Floating Sticky Cart Drawer */}
      <AnimatePresence>
        {cartItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl"
          >
            <div className="bg-gradient-to-r from-primary to-rose-600 text-white rounded-2xl shadow-2xl p-4.5 flex items-center justify-between border border-rose-500/30">
              <div className="flex items-center space-x-4">
                <div className="bg-white/10 p-2.5 rounded-xl">
                  <ShoppingBag className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-xs text-rose-100 font-semibold uppercase tracking-wider">{cartItems.reduce((acc, i) => acc + i.quantity, 0)} items selected</p>
                  <p className="font-serif font-black text-lg md:text-xl flex items-center">
                    ₹{Math.round(cartTotal)} <span className="text-xs text-rose-100 font-sans font-medium ml-2">(before taxes)</span>
                  </p>
                </div>
              </div>
              
              <Link 
                to="/cart" 
                className="bg-white text-primary font-black px-6 py-3 rounded-xl hover:bg-rose-50 transition shadow-lg text-sm flex items-center gap-1.5 cursor-pointer"
              >
                View Cart <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default RestaurantDetails;
