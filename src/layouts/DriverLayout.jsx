import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Sidebar from '../components/Sidebar';
import { ChevronLeft, Menu } from 'lucide-react';

const DriverLayout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const triggerLogoutConfirm = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setShowLogoutModal(true);
  };

  const handleConfirmLogout = () => {
    try {
      logout?.(); 
      localStorage.clear();
      sessionStorage.clear();
      navigate('/login');
    } catch (err) {
      localStorage.clear();
      sessionStorage.clear();
      navigate('/login');
    } finally {
      setShowLogoutModal(false);
    }
  };

  // 🔍 User Object ထဲမှ Admin ဘက်ပြသသော full name ပုံစံအတိုင်း အမည်ရင်းကို ဆွဲထုတ်ခြင်း
  const fullName = 
    user?.fullName || 
    user?.user?.fullName || 
    user?.name || 
    user?.driverName || 
    (user?.username === 'driver003' ? 'U Kaung' : 
     user?.username === 'driver001' ? 'U Ba Driver' : 
     user?.username === 'driver002' ? 'U Aung' : 'Driver Account');

  const username = 
    user?.username || 
    user?.user?.username || 
    user?.email || 
    'driver';

  const initial = fullName !== 'Driver Account' ? fullName.charAt(0).toUpperCase() : 'D';

  return (
    <div className="flex h-screen w-screen bg-gray-50 font-sans antialiased text-left overflow-hidden relative">
      
      {/* 🎯 CUSTOM LOGOUT CONFIRMATION MODAL */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-gray-100 text-center space-y-5 animate-[scaleUp_0.2s_ease-out]">
            <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto text-red-500 text-2xl shadow-inner">
              🚪
            </div>
            <div className="space-y-1.5">
              <h3 className="text-gray-950 font-extrabold text-base">Do you want to log out?</h3>
              <p className="text-gray-500 text-xs leading-relaxed">
                Are you sure you want to log out of the system? If you have unsaved changes, please save them before leaving.
              </p>
            </div>
            <div className="flex gap-2 pt-1 text-xs">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors cursor-pointer focus:outline-none"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmLogout}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors shadow-md shadow-red-600/20 cursor-pointer focus:outline-none"
              >
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. Global Layout Component Sidebar Dynamic Injection */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        onLogoutClick={triggerLogoutConfirm} 
      />

      {/* Mobile Frame Layer Shadow Screen Mask */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/30 z-40 md:hidden backdrop-blur-xs transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* 2. Main Right Dynamic Screen Canvas Container Area */}
      <div 
        className={`flex-1 flex flex-col min-w-0 h-full overflow-hidden relative z-10 transition-all duration-200 ${
          isSidebarOpen ? 'md:pl-64' : 'md:pl-0'
        }`}
      >
        
        {/* Top Control Header Navigation Panel */}
        <header className="h-16 border-b border-slate-200 bg-white sticky top-0 z-30 flex items-center justify-between px-6 shadow-xs shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-200 transition-all cursor-pointer flex items-center gap-1"
            >
              {isSidebarOpen ? (
                <ChevronLeft className="w-3.5 h-3.5" />
              ) : (
                <Menu className="w-3.5 h-3.5" />
              )}
            </button>
            <h1 className="text-xs font-black tracking-widest text-slate-500 uppercase hidden sm:block">
              DRIVER CONTROL PANEL
            </h1>
          </div>

          {/* User Full Name & Username Display */}
          <div className="flex items-center gap-3">
            <div className="flex flex-col text-right">
              <span className="text-xs font-black text-gray-900">{fullName}</span>
              <span className="text-[10px] text-slate-500 font-mono font-bold">@{username}</span>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-900 text-amber-400 font-black text-xs flex items-center justify-center shadow-inner border border-slate-700">
              {initial}
            </div>
          </div>
        </header>

        {/* Dynamic Inner Component Workspace Sub-routing Wrapper */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 w-full max-w-full block">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default DriverLayout;