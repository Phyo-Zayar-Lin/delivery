import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const DriverLayout = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
      {/* Top Header Bar */}
      <header className="bg-slate-900 text-white sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            
            {/* Logo Identity */}
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/driver/dashboard')}>
                <div className="p-2 bg-amber-500 rounded-lg text-slate-900">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                  </svg>
                </div>
                <span className="text-xl font-black tracking-tight">
                  Parcel<span className="text-amber-500">Flow</span> <span className="text-xs font-bold bg-slate-800 text-slate-400 px-2 py-0.5 rounded ml-1">DRIVER</span>
                </span>
              </div>

              {/* Desktop Navigation Link */}
              <nav className="hidden md:flex space-x-1">
                <NavLink
                  to="/driver/dashboard"
                  className={({ isActive }) => `px-4 py-2 rounded-lg text-sm font-semibold transition-colors
                    ${isActive ? 'bg-slate-800 text-amber-500' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}
                >
                  🚚 Active Manifests
                </NavLink>
              </nav>
            </div>

            {/* Profile & Action Control Session */}
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-sm font-semibold text-slate-100">{user?.name || 'Courier Pilot'}</span>
                <span className="text-xs text-slate-400">{user?.email || 'driver@mod.delivery.com'}</span>
              </div>
              
              <div className="w-9 h-9 rounded-full bg-amber-500 text-slate-900 flex items-center justify-center font-bold shadow-inner">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'D'}
              </div>

              <button
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-400 rounded-lg transition-colors border border-transparent hover:border-slate-800"
                title="Secure Sign Out"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                </svg>
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Main Viewport Content Context */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
};

export default DriverLayout;