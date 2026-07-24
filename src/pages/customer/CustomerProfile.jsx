import React, { useState, useEffect, useContext } from 'react';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext'; 

// 🎯 Enterprise Compliance State Icons & Loader
import { 
  CheckCircle2, 
  AlertTriangle, 
  User, 
  Edit3, 
  ShieldCheck,
  Loader2
} from 'lucide-react';

export const CustomerProfile = () => {
  const { user, setUser } = useContext(AuthContext); 
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  
  const [profileData, setProfileData] = useState({
    fullName: '',
    username: '',
    email: '',
    phoneNumber: '',
    role: ''
  });

  const [errors, setErrors] = useState({});
  const [notification, setNotification] = useState({ show: false, title: '', desc: '', type: 'success' });

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get('/users/me'); 
      const data = response.data;
      
      setProfileData({
        fullName: data.fullName || data.name || '', 
        username: data.username || '',
        email: data.email || '',
        phoneNumber: data.phoneNumber || data.phone || '', 
        role: data.role || 'CUSTOMER'
      });
    } catch (err) {
      console.error('Fetch profile error:', err);
      if (user) {
        setProfileData({
          fullName: user.fullName || user.name || '',
          username: user.username || '',
          email: user.email || '',
          phoneNumber: user.phoneNumber || user.phone || '',
          role: user.role || 'CUSTOMER'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!profileData.fullName.trim()) {
      newErrors.fullName = 'Full Name is required.';
    }
    
    if (!profileData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!/\S+@\S+\.\S+/.test(profileData.email)) {
      newErrors.email = 'Please enter a valid email address.';
    }
    
    const phoneTrimmed = profileData.phoneNumber.trim().replace(/\+/g, '');
    const phoneRegex = /^\d{9,12}$/;
    if (!profileData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required.';
    } else if (!phoneRegex.test(phoneTrimmed)) {
      newErrors.phoneNumber = 'Phone number must be between 9 to 12 digits.';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const response = await api.put(`/users/me`, {
        fullName: profileData.fullName,
        email: profileData.email,
        phoneNumber: profileData.phoneNumber
      });

      if (setUser) {
        setUser(response.data); 
      }

      setProfileData({
        fullName: response.data.fullName || '',
        username: response.data.username || '',
        email: response.data.email || '',
        phoneNumber: response.data.phoneNumber || '',
        role: response.data.role || 'CUSTOMER'
      });

      setNotification({
        show: true,
        title: 'ပြင်ဆင်မှု အောင်မြင်ပါသည်',
        desc: 'သင်၏ ကိုယ်ရေးအချက်အလက်ပြောင်းလဲမှုများကို စနစ်တွင်းသို့ အောင်မြင်စွာ သိမ်းဆည်းပြီးပါပြီ။',
        type: 'success'
      });
      setIsEditMode(false);
    } catch (err) {
      setNotification({
        show: true,
        title: 'ပြင်ဆင်မှု မအောင်မြင်ပါ',
        desc: err.response?.data?.message || 'အချက်အလက်များ ပြင်ဆင်ရာတွင် အမှားအယွင်းရှိခဲ့ပါသည်။',
        type: 'error'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full p-4 md:p-6 mx-auto max-w-3xl text-left font-sans relative">
      
      {/* 🔔 CUSTOM NOTIFICATION ALERT */}
      {notification.show && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm transition-all">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-gray-100 text-center space-y-4">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto shadow-inner
              ${notification.type === 'success' ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-50 text-rose-500'}`}
            >
              {notification.type === 'success' ? (
                <CheckCircle2 className="w-7 h-7" />
              ) : (
                <AlertTriangle className="w-7 h-7" />
              )}
            </div>
            <div className="space-y-1">
              <h3 className="text-slate-900 font-extrabold text-base">{notification.title}</h3>
              <p className="text-slate-600 text-xs leading-relaxed px-1">{notification.desc}</p>
            </div>
            <button
              onClick={() => setNotification({ ...notification, show: false })}
              className="w-full py-2.5 bg-slate-950 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer focus:outline-none"
            >
              အိုကေ
            </button>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="mb-6 border-b border-slate-100 pb-5">
        <h1 className="text-xl font-bold text-slate-900 md:text-2xl flex items-center gap-2">
          <User className="w-6 h-6 text-amber-500 shrink-0" />
          My Profile
        </h1>
        <p className="text-sm text-slate-500 mt-1">Manage your account information and preferences</p>
      </div>

      {loading ? (
        <div className="p-12 flex flex-col justify-center items-center gap-3 bg-white border border-slate-200 rounded-xl">
          <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
          <span className="text-sm text-slate-500">အချက်အလက်များ ဆွဲယူနေပါသည်...</span>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          
          {/* Cover / Profile Banner */}
          <div className="h-28 bg-gradient-to-r from-amber-600 to-slate-950 relative">
            <div className="absolute -bottom-8 left-6">
              <div className="w-16 h-16 rounded-2xl bg-amber-500 text-slate-950 font-black text-2xl flex items-center justify-center shadow-md border-4 border-white">
                {profileData.fullName.charAt(0).toUpperCase() || 'U'}
              </div>
            </div>
          </div>

          {/* Form and Content Section */}
          <form onSubmit={handleUpdateProfile} className="p-6 pt-12 space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-base font-bold text-slate-900">{profileData.fullName}</h2>
                <p className="text-xs text-slate-500 font-mono">@{profileData.username}</p>
              </div>
              
              {!isEditMode ? (
                <button
                  type="button"
                  onClick={() => setIsEditMode(true)}
                  className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-lg text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Profile
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditMode(false);
                      setErrors({});
                      fetchUserProfile(); 
                    }}
                    className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            <hr className="border-slate-100" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
              
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={profileData.fullName}
                  onChange={handleChange}
                  disabled={!isEditMode || submitting}
                  className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-amber-500/20
                    ${!isEditMode ? 'bg-slate-50 text-slate-600 border-slate-100 cursor-not-allowed' : 'bg-white text-slate-900 border-slate-300'}`}
                />
                {errors.fullName && <p className="text-xs text-red-600 font-medium">{errors.fullName}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Username</label>
                <input
                  type="text"
                  value={profileData.username}
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-slate-50 text-slate-500 border-slate-100 cursor-not-allowed font-mono"
                />
                <p className="text-[10px] text-slate-400">Username cannot be changed.</p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={profileData.email}
                  onChange={handleChange}
                  disabled={!isEditMode || submitting}
                  className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-amber-500/20
                    ${!isEditMode ? 'bg-slate-50 text-slate-600 border-slate-100 cursor-not-allowed' : 'bg-white text-slate-900 border-slate-300'}`}
                />
                {errors.email && <p className="text-xs text-red-600 font-medium">{errors.email}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Phone Number</label>
                <input
                  type="text"
                  name="phoneNumber"
                  value={profileData.phoneNumber}
                  onChange={handleChange}
                  disabled={!isEditMode || submitting}
                  className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-amber-500/20
                    ${!isEditMode ? 'bg-slate-50 text-slate-600 border-slate-100 cursor-not-allowed font-mono' : 'bg-white text-slate-900 border-slate-300 font-mono'}`}
                />
                {errors.phoneNumber && <p className="text-xs text-red-600 font-medium">{errors.phoneNumber}</p>}
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="block text-xs font-bold text-slate-600">Account Role</label>
                <div className="flex items-center">
                  <span className="px-3 py-1.5 rounded-lg text-xs font-black tracking-wider uppercase bg-amber-50 elegance-badge text-amber-700 border border-amber-200 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                    {profileData.role}
                  </span>
                </div>
              </div>
            </div>

            {isEditMode && (
              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditMode(false);
                    setErrors({});
                    fetchUserProfile();
                  }}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-700 font-bold hover:bg-slate-50 text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-xs transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {submitting ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  );
};

export default CustomerProfile;