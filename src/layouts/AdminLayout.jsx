import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// 🎯 Production-Grade Lucide Icons Integration
import { 
  LayoutDashboard, 
  Bike, 
  Radio, 
  Users, 
  LogOut, 
  Menu, 
  ChevronLeft, 
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

const AdminLayout = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const triggerLogoutConfirm = (e) => {
    e.preventDefault();
    setShowLogoutModal(true);
  };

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

  return (
    <div className="flex h-screen w-screen bg-gray-50 font-sans antialiased text-left overflow-hidden relative">
      
      {/* 🎯 CUSTOM LOGOUT CONFIRMATION MODAL */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-gray-100 text-center space-y-5 animate-[scaleUp_0.2s_ease-out]">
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
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors cursor-pointer focus:outline-none"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmLogout}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors shadow-md shadow-red-600/20 cursor-pointer focus:outline-none"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* LEFT SIDEBAR NAVIGATION                                         */}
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
                SmartCourier
              </span>
              <span className="bg-amber-500 text-slate-950 text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase shrink-0">
                Admin
              </span>
            </div>
            <span className="text-[10px] text-slate-500 font-medium block -mt-0.5">
              Ecosystem Management
            </span>
          </div>

          {/* LINK NAVIGATION */}
          <nav className="p-4 space-y-1.5 text-xs font-semibold flex-1 overflow-y-auto">
            <NavLink 
              to="/admin/dashboard"
              className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer select-none relative z-30 ${
                isActive ? 'bg-amber-600 text-white font-bold shadow-md' : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" /> Overview Dashboard
            </NavLink>

            <NavLink 
              to="/admin/drivers"
              className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer select-none relative z-30 ${
                isActive ? 'bg-amber-600 text-white font-bold shadow-md' : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <Bike className="w-4 h-4 shrink-0" /> Deliver Management 
            </NavLink>

            <NavLink 
              to="/admin/dispatch" 
              className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer select-none relative z-30 ${
                isActive ? 'bg-amber-600 text-white font-bold shadow-md' : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <Radio className="w-4 h-4 shrink-0" /> Order Management
            </NavLink>

            <NavLink 
              to="/admin/users"
              className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer select-none relative z-30 ${
                isActive ? 'bg-amber-600 text-white font-bold shadow-md' : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" /> User Management
            </NavLink>
          </nav>
        </div>

        {/* System Logout */}
        <div className="p-4 border-t border-slate-800/60 bg-slate-950/20 w-64 shrink-0">
          <button 
            onClick={triggerLogoutConfirm}
            className="w-full flex items-center gap-2 text-left text-slate-400 hover:text-red-400 px-4 py-2 text-[11px] font-bold transition-colors cursor-pointer relative z-30"
          >
            <LogOut className="w-3.5 h-3.5" /> Admin Logout
          </button>
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* RIGHT MAIN CONTENT CONTAINER                                     */}
      {/* ---------------------------------------------------------------- */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative z-10">
        
        {/* TOP NAVBAR COMPONENT */}
        <div className="bg-white p-4 border-b border-gray-200 flex items-center gap-4 shadow-sm shrink-0 relative z-10">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-200 transition-all cursor-pointer flex items-center gap-1"
          >
            {isSidebarOpen ? (
              <>
                <ChevronLeft className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                <Menu className="w-3.5 h-3.5" />
              </>
            )}
          </button>
          
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Admin Control Panel</span>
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

export default AdminLayout;