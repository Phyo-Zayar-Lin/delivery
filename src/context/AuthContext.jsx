import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user session exists on local storage upon app mounting
    const storedUser = localStorage.getItem('parcelflow_user');
    const storedToken = localStorage.getItem('parcelflow_token');

    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('parcelflow_user');
        localStorage.removeItem('parcelflow_token');
      }
    }
    setLoading(false);
  }, []);

  // Fix: Parameter အား email မှ username သို့ ပြောင်းလဲ၍ Backend ကိုက်ညီအောင် ပြင်ဆင်ခြင်း
  const login = async (username, password) => {
  setLoading(true);
  try {
    const response = await api.post('/auth/login', { username, password });
    const { token, username: resUsername, email: userEmail, role } = response.data; 

    // 💡 Spring Boot က "ROLE_ADMIN" လို့ ပေးရင် "ADMIN" ဖြစ်အောင် သန့်စင်ပေးခြင်း
    const cleanRole = role ? role.replace('ROLE_', '') : '';

    const userProfile = {
      username: resUsername,
      email: userEmail,
      role: cleanRole
    };

    localStorage.setItem('parcelflow_token', token);
    localStorage.setItem('parcelflow_user', JSON.stringify(userProfile));
    
    setUser(userProfile);
    return { success: true, role: userProfile.role };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || 'Login failed. Please verify credentials.',
    };
  } finally {
    setLoading(false);
  }
};
 
  // Fix: Register လုပ်ရာတွင် Backend DTO မှ လိုအပ်သော Parameter ၆ ခုလုံး အပြည့်အစုံ ပေးပို့ခြင်း
  const register = async (username, email, fullName, password, phoneNumber, role = 'CUSTOMER') => {
    setLoading(true);
    try {
      // Backend Sign-up API ဖြစ်သော @PostMapping("/register") သို့ လှမ်းခေါ်ခြင်း
      const response = await api.post('/auth/register', {
        username,
        email,
        fullName,
        password,
        phoneNumber,
        role
      });

      // Register လုပ်ပြီးသည်နှင့် အလိုအလျောက် Login ဝင်သွားစေရန် သို့မဟုတ် သက်ဆိုင်ရာ ဒေတာသိမ်းဆည်းရန်
      const { token, username: resUsername, email: userEmail, role: resRole } = response.data;

      const userProfile = {
        username: resUsername,
        email: userEmail,
        role: resRole
      };

      if (token) {
        localStorage.setItem('parcelflow_token', token);
        localStorage.setItem('parcelflow_user', JSON.stringify(userProfile));
        setUser(userProfile);
      }

      return { success: true, role: userProfile.role };
    } catch (error) {
      throw error; // Error အား Register.jsx Component ထံသို့ ပစ်ပေး၍ ၎င်းနေရာ၌ ပြသစေမည်
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('parcelflow_token');
    localStorage.removeItem('parcelflow_user');
    setUser(null);
  };

	const value = {
  user,
  loading,
  login,
  register,
  logout,
  isAuthenticated: !!user,
  // 💡 Backend က ROLE_ ပါသည်ဖြစ်စေ၊ မပါသည်ဖြစ်စေ နှစ်မျိုးလုံး အလုပ်လုပ်အောင် စစ်ခိုင်းထားပါတယ်
  isAdmin: user?.role === 'ADMIN' || user?.role === 'ROLE_ADMIN',
  isDriver: user?.role === 'DRIVER' || user?.role === 'ROLE_DRIVER',
  isCustomer: user?.role === 'CUSTOMER' || user?.role === 'ROLE_CUSTOMER'
};
  /*const value = {
    user,
    loading,
    login,
    register, // register အား တန်ဖိုးအဖြစ် ထည့်သွင်းပေးလိုက်ခြင်း
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
    isDriver: user?.role === 'DRIVER',
    isCustomer: user?.role === 'CUSTOMER'
  };*/

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};