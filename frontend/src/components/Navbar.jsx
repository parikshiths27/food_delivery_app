import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, MapPin, Moon, Sun, User } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { isDarkMode, toggleDarkMode } = useTheme();
  const { cartItems } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  
  const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <header className="fixed w-full top-0 bg-beige-100 dark:bg-dark-bg transition-colors duration-200 z-50 py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          
          <div className="flex items-center space-x-6">
            {/* Logo */}
            <Link to="/" className="text-3xl font-serif flex items-center">
              <span className="text-primary font-bold">Namma</span>
              <span className="text-gray-900 dark:text-dark-text ml-1.5 font-bold">Bites</span>
            </Link>

            {/* Location Pill */}
            <div className="hidden md:flex items-center bg-white dark:bg-dark-card border border-gray-200 dark:border-gray-700 rounded-full px-4 py-2 text-sm">
              <MapPin className="w-4 h-4 text-primary mr-2" />
              <span className="font-semibold text-gray-900 dark:text-dark-text">Bengaluru</span>
              <span className="text-gray-400 mx-1">·</span>
              <span className="text-gray-500 dark:text-gray-400">Karnataka</span>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            {/* Dark Mode Toggle */}
            <button 
              onClick={toggleDarkMode}
              className="text-gray-700 dark:text-gray-300 hover:text-primary transition-colors"
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
            </button>
            
            {/* Cart Icon */}
            <Link to="/cart" className="relative text-gray-700 dark:text-gray-300 hover:text-primary transition-colors">
              <ShoppingBag className="w-6 h-6" />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-primary text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* User Profile / Login */}
            {user ? (
              <Link to="/profile" className="flex items-center justify-center w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/30 text-primary font-bold text-sm border border-red-200 dark:border-red-800">
                {user.username ? user.username.charAt(0).toUpperCase() : 'U'}
              </Link>
            ) : (
              <Link to="/login" className="flex items-center text-gray-700 dark:text-gray-300 hover:text-primary transition-colors font-semibold">
                <User className="w-5 h-5 mr-1" />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            )}
          </div>
          
        </div>
      </div>
    </header>
  );
};

export default Navbar;
