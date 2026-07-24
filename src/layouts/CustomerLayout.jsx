import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// 🎯 Lucide Icons Integration
import { 
  Package, 
  PlusCircle, 
  History, 
  Calculator, 
  MapPin, 
  User, 
  LogOut, 
  Menu, 
  ChevronLeft, 
  ShieldAlert 
} from 'lucide-react';

export const CustomerLayout = () => {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  
  // 🎯 Sidebar ကို ဖွင့်/ပိတ် လုပ်ဆောင်ချက်အတွက် State (Default: True)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <svg className="animate-spin h-8 w-8 text-amber-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    );
  }

  if (!user || user.role !== 'CUSTOMER') {
    return <Navigate to="/login" replace />;
  }

  const handleConfirmLogout = () => {
    try {
      logout(); 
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

  // 🔍 Customer အချက်အလက်များကို ဆွဲထုတ်ခြင်း
  // 🔍 Database မှ ထွက်လာသော Field နာမည်အမျိုးမျိုးအပေါ်မူတည်၍ အမည်ရင်းကို အတိအကျ ဆွဲထုတ်ခြင်း
  const fullName = 
    user?.fullName || 
    user?.name || 
    user?.user?.fullName || 
    user?.user?.name || 
    user?.customerName || 
    user?.customer_name || 
    'Customer User';

  const username = 
    user?.username || 
    user?.user?.username || 
    user?.email || 
    'customer';

  const initial = fullName !== 'Customer User' ? fullName.charAt(0).toUpperCase() : 'C';

  return (
    <div className="flex h-screen w-screen bg-gray-50 font-sans antialiased text-left overflow-hidden relative">
      
      {/* 🎯 CUSTOM LOGOUT CONFIRMATION MODAL */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-gray-100 text-center space-y-5">
            <div className="w-14 h-14 bg-rose-50 rounded-full flex items-center justify-center mx-auto text-rose-500 shadow-inner">
              <ShieldAlert className="w-7 h-7" />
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
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmLogout}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors shadow-md shadow-red-600/20 cursor-pointer"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* LEFT SIDEBAR NAVIGATION (Hide / Show Animation)                 */}
      {/* ---------------------------------------------------------------- */}
      <div 
        className={`transition-all duration-300 bg-slate-900 text-slate-300 flex flex-col justify-between shrink-0 shadow-xl border-r border-slate-800 h-full relative z-20 ${
          isSidebarOpen ? 'w-64' : 'w-0 overflow-hidden border-none'
        }`}
      >
        <div className="w-64 flex-1 flex flex-col min-h-0">
          
          <div className="p-4 border-b border-slate-800 flex flex-col gap-1 bg-slate-950/40 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-black text-white tracking-wider truncate block max-w-[170px]">
                SMART COURIER
              </span>
              <span className="bg-emerald-500 text-slate-950 text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase shrink-0">
                Customer
              </span>
            </div>
            <span className="text-[10px] text-slate-500 font-medium block -mt-0.5">
              ECOSYSTEM CUSTOMER
            </span>
          </div>

          {/* CUSTOMER NAVIGATION LINKS */}
          <nav className="p-4 space-y-1.5 text-xs font-semibold flex-1 overflow-y-auto">
            <NavLink 
              to="/customer/orders"
              className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer select-none relative z-30 ${
                isActive ? 'bg-amber-600 text-white font-bold shadow-md' : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <Package className="w-4 h-4 shrink-0" /> Delivery Orders
            </NavLink>

            <NavLink 
              to="/customer/create-order"
              className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer select-none relative z-30 ${
                isActive ? 'bg-amber-600 text-white font-bold shadow-md' : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <PlusCircle className="w-4 h-4 shrink-0" /> Create New Order
            </NavLink>
            
            <NavLink 
              to="/customer/order-history" 
              className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer select-none relative z-30 ${
                isActive ? 'bg-amber-600 text-white font-bold shadow-md' : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <History className="w-4 h-4 shrink-0" /> Order History
            </NavLink>
            
            <NavLink 
              to="/customer/calculator" 
              className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer select-none relative z-30 ${
                isActive ? 'bg-amber-600 text-white font-bold shadow-md' : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <Calculator className="w-4 h-4 shrink-0" /> Price Calculator
            </NavLink>

            <NavLink 
              to="/customer/trackParcel" 
              className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer select-none relative z-30 ${
                isActive ? 'bg-amber-600 text-white font-bold shadow-md' : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <MapPin className="w-4 h-4 shrink-0" /> Track Parcel
            </NavLink>
           
            <NavLink 
              to="/customer/profile"
              className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer select-none relative z-30 ${
                isActive ? 'bg-amber-600 text-white font-bold shadow-md' : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <User className="w-4 h-4 shrink-0" /> Profile
            </NavLink>
          </nav>
        </div>

        {/* System Logout */}
        <div className="p-4 border-t border-slate-800/60 bg-slate-950/20 w-64 shrink-0">
          <button 
            onClick={() => setShowLogoutModal(true)}
            className="w-full flex items-center gap-2 text-left text-slate-400 hover:text-red-400 px-4 py-2 text-[11px] font-bold transition-colors cursor-pointer relative z-30"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </div>

      {/* Mobile Screen Backdrop Overlay Mask */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/30 z-15 md:hidden backdrop-blur-xs transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* ---------------------------------------------------------------- */}
      {/* RIGHT MAIN CONTENT CONTAINER                                     */}
      {/* ---------------------------------------------------------------- */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative z-10">
        
        {/* TOP NAVBAR COMPONENT */}
        <div className="bg-white p-4 border-b border-gray-200 flex items-center justify-between shadow-sm shrink-0 relative z-10">
          <div className="flex items-center gap-4">
            {/* 🎯 Sidebar Hide / Show Toggle Button */}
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
            
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">CUSTOMER CONTROL PANEL</span>
            </div>
          </div>

          {/* Customer Real Name & Username Display (ညာဘက်ထောင့်) */}
          <div className="flex items-center gap-3">
            <div className="flex flex-col text-right">
              <span className="text-xs font-black text-gray-900">{fullName}</span>
              <span className="text-[10px] text-slate-500 font-mono font-bold">@{username}</span>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-900 text-amber-400 font-black text-xs flex items-center justify-center shadow-inner border border-slate-700">
              {initial}
            </div>
          </div>
        </div>

        {/* Dynamic Pages Area */}
        <div className="flex-1 overflow-y-auto p-8 relative z-10">
          <Outlet />
        </div>
      </div>

    </div>
  );
};

export default CustomerLayout;