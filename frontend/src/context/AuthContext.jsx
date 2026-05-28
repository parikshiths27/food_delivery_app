import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for token on load
    const token = localStorage.getItem('nammabites_token');
    const userData = localStorage.getItem('nammabites_user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/auth/login/', {
        username: username,
        password: password
      });
      
      const { access, refresh } = response.data;
      
      localStorage.setItem('nammabites_token', access);
      localStorage.setItem('nammabites_refresh', refresh);
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${access}`;
      
      // Fetch user profile
      const profileResponse = await axios.get('http://127.0.0.1:8000/api/auth/profile/');
      setUser(profileResponse.data);
      localStorage.setItem('nammabites_user', JSON.stringify(profileResponse.data));
      
      return { success: true };
    } catch (error) {
      console.error("Login failed:", error.response?.data || error.message);
      return { 
        success: false, 
        error: error.response?.data?.detail || "Invalid credentials" 
      };
    }
  };

  const register = async (userData) => {
    try {
      await axios.post('http://127.0.0.1:8000/api/auth/register/', userData);
      // Auto login after register
      return await login(userData.username, userData.password);
    } catch (error) {
      console.error("Registration failed:", error.response?.data || error.message);
      // Format DRF validation errors
      let errorMsg = "Registration failed";
      if (error.response?.data) {
        const errors = Object.values(error.response.data).flat();
        if (errors.length > 0) errorMsg = errors[0];
      }
      return { success: false, error: errorMsg };
    }
  };

  const logout = () => {
    localStorage.removeItem('nammabites_token');
    localStorage.removeItem('nammabites_refresh');
    localStorage.removeItem('nammabites_user');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
