import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext'; // သင့် AuthContext လမ်းကြောင်းအတိုင်း ချိန်ညှိပါ

const Navbar = () => {
  const { user, logout } = useContext(AuthContext); // Context မှ လက်ရှိ user နှင့် logout function အား ယူခြင်း
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm('စနစ်အတွင်းမှ ထွက်ရန် သေချာပါသလား။')) {
      logout(); // LocalStorage နှင့် App State အား စနစ်တကျ ရှင်းလင်းခြင်း
      navigate('/login');
    }
  };

  // ✨ Role အလိုက် ကွဲပြားမည့် UI စာသားများကို သတ်မှတ်ခြင်း
  const getNavbarDetails = () => {
    switch (user?.role) {
      case 'ADMIN':
        return {
          badge: '🛡️ Global Fleet Control Mode',
          badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
          title: user?.username || 'Admin Account',
          subtitle: 'System Administrator'
        };
      case 'DRIVER':
        return {
          badge: '🚚 Active Transit Mode',
          badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
          title: user?.username || 'Driver Account',
          subtitle: 'Courier Pilot'
        };
      case 'CUSTOMER':
        return {
          badge: '🛒 Personal Portal Mode',
          badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          title: user?.username || 'Customer Account',
          subtitle: 'Verified Customer'
        };
      default:
        return {
          badge: '🌐 Guest Mode',
          badgeClass: 'bg-gray-50 text-gray-800 border-gray-200',
          title: 'Guest Account',
          subtitle: 'Visitor'
        };
    }
  };

  const info = getNavbarDetails();

  return (
    <nav className="h-16 bg-white border-b border-gray-200 fixed top-0 right-0 left-0 xl:left-64 z-30 px-6 flex justify-between items-center font-sans text-left">
      {/* Left Segment: Dynamic Badge based on Role */}
      <div className="hidden sm:block">
        <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${info.badgeClass}`}>
          {info.badge}
        </span>
      </div>

      {/* Right Segment: Dynamic User Profile Menu */}
      <div className="flex items-center gap-4 ml-auto">
        <div className="text-right">
          {/* ✨ ဒိုင်နမစ် အသုံးပြုသူ အမည် */}
          <div className="text-xs font-extrabold text-gray-900">{info.title}</div>
          {/* ✨ ဒိုင်နမစ် အဆင့်/တာဝန် */}
          <div className="text-[10px] text-emerald-600 font-bold flex items-center justify-end gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            {info.subtitle}
          </div>
        </div>

        {/* Divider line */}
        <div className="h-6 w-px bg-gray-200"></div>

        {/* Action Button */}
        <button
          onClick={handleLogout}
          className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold text-xs rounded-lg transition-colors flex items-center gap-1"
        >
          👋 Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;