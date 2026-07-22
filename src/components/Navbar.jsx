import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext'; 

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // 🎯 Custom Modal ပြသရန် State
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Logout လုပ်ငန်းစဉ် အတည်ပြုချိန်တွင် လုပ်ဆောင်မည့် Function
  const confirmLogout = () => {
    setShowLogoutModal(false);
    logout(); 
    navigate('/login');
  };

  // ✨ Role အလိုက် ကွဲပြားမည့် UI စာသားများကို သတ်မှတ်ခြင်း
  const getNavbarDetails = () => {
    switch (user?.role) {
      case 'ADMIN':
        return {
          badge: '🛡️ Global Fleet Control Mode',
          badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
          title: user?.fullName || user?.username || 'Admin Account',
          subtitle: 'System Administrator'
        };
      case 'DRIVER':
        return {
          badge: '🚚 Active Transit Mode',
          badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
          title: user?.fullName || user?.name || user?.username || 'Driver Account', // 🎯 အမည်ရင်း ဦးစားပေးပေါ်ရန် ပြင်ဆင်မှု
          subtitle: 'Courier Pilot'
        };
      case 'CUSTOMER':
        return {
          badge: 'Personal Mode',
          badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          title: user?.fullName || user?.username || 'Customer Account',
          subtitle: 'Customer'
        };
      default:
        return {
          badge: 'Guest Mode',
          badgeClass: 'bg-gray-50 text-gray-800 border-gray-200',
          title: 'Guest Account',
          subtitle: 'Visitor'
        };
    }
  };

  const info = getNavbarDetails();

  return (
    <>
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
          {/*<button
            onClick={() => setShowLogoutModal(true)} 
            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold text-xs rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
          >
            Logout
          </button>*/}
        </div>
      </nav>

      {/* 🎯 CUSTOM LOGOUT CONFIRMATION MODAL */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Overlay */}
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={() => setShowLogoutModal(false)}
          ></div>

          {/* Modal Container */}
          <div className="relative transform overflow-hidden rounded-xl bg-white p-6 text-left shadow-xl transition-all w-full max-w-sm border border-slate-100">
            <div className="flex flex-col items-center text-center space-y-3">
              {/* Warning Icon */}
              <div className="mx-auto flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600 border border-rose-100">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900">Sign Out Confirmation</h3>
                <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                  Are you sure you want to log out? You will need to sign in again to use the system.
                </p>
              </div>
            </div>

            {/* Modal Action Buttons */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                className="inline-flex w-full justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 outline-none transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmLogout}
                className="inline-flex w-full justify-center rounded-lg border border-transparent bg-rose-600 px-3 py-2 text-xs font-semibold text-white shadow-xs hover:bg-rose-700 outline-none transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;