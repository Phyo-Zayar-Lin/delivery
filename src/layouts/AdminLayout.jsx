import React from 'react';
import { Outlet, Link, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const AdminLayout = () => {
  const location = useLocation();
  const { user, loading, logout } = useAuth();

  // Auth Context မှ Session ဒေတာများ ဆွဲယူစစ်ဆေးနေစဉ် ခေတ္တစောင့်ဆိုင်းခြင်း
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-brand-light border-t-brand-default rounded-full animate-spin"></div>
      </div>
    );
  }

  // Security Role Guard Matrix: ADMIN မဟုတ်ပါက ဝင်ခွင့်မပြုဘဲ နှင်ထုတ်ခြင်း
  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/login" replace />;
  }

  const menuItems = [
    { path: '/admin/dashboard', label: '📊 Overview Dashboard' },
    { path: '/admin/parcels', label: '📦 Parcels Pipeline' },
    { path: '/admin/couriers', label: '🚴 Couriers Pool' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col md:flex-row">
      
      {/* Sidebar Controls - index.css တွင် သတ်မှတ်ထားသော Sidebar Sizing Standard အတိုင်း အကျယ်သတ်မှတ်ထားသည် */}
      <aside 
        className="w-full bg-slate-950 text-slate-300 flex flex-col border-r border-slate-900 shrink-0 md:fixed md:top-0 md:bottom-0 md:left-0 z-50"
        style={{ width: 'var(--spacing-sidebar)' }}
      >
        {/* Brand System Title Area */}
        <div className="p-6 border-b border-slate-900 flex items-center space-x-2 justify-between md:justify-start">
          <span className="text-xl font-black text-white tracking-wider">ParcelFlow</span>
          <span className="text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 bg-brand-default text-white rounded">
            Admin
          </span>
        </div>

        {/* Navigation Menu Links */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`block px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-brand-default text-white shadow-md font-bold'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* System Sign-Out Control */}
        <div className="p-4 border-t border-slate-900">
          <button
            onClick={logout}
            className="w-full inline-flex items-center justify-center font-bold rounded-lg text-xs px-4 py-2.5 border border-slate-800 bg-slate-900/50 text-red-400 hover:bg-red-950/40 hover:text-red-300 transition-colors cursor-pointer"
          >
            🔌 System Logout
          </button>
        </div>
      </aside>

      {/* Primary Content Screen Viewport */}
      {/* Desktop တွင် Sidebar width အတိုင်း ပတ်ပတ်လည် space ချန်ထားရန် စီမံထားသည် */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-full md:pl-[calc(var(--spacing-sidebar)+1.5rem)]">
        <div className="w-full max-w-[1400px] mx-auto">
          <Outlet />
        </div>
      </main>
      
    </div>
  );
};

export default AdminLayout;