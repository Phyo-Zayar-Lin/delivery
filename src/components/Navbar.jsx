import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext'; 

const Navbar = ({ onMenuToggle }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const confirmLogout = () => {
    setShowLogoutModal(false);
    logout(); 
    navigate('/login');
  };

  const getNavbarDetails = () => {
    switch (user?.role) {
      case 'ADMIN':
        return {
          badge: '🛡️ Global Fleet Control Mode',
          badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
          title: user?.fullName || user?.user?.fullName || user?.name || user?.username || 'Admin User',
          subtitle: 'System Administrator',
          roleType: 'ADMIN'
        };
      case 'DRIVER':
        return {
          badge: '🚚 Active Transit Mode',
          badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
          title: user?.fullName || user?.user?.fullName || user?.name || user?.driverName || user?.username || 'Driver Account',
          subtitle: 'Courier Pilot',
          roleType: 'DRIVER'
        };
      case 'CUSTOMER':
        return {
          badge: 'Personal Mode',
          badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          title: user?.fullName || user?.user?.fullName || user?.name || user?.customerName || user?.username || 'Customer User',
          subtitle: 'Customer',
          roleType: 'CUSTOMER'
        };
      default:
        return {
          badge: 'Guest Mode',
          badgeClass: 'bg-gray-50 text-gray-800 border-gray-200',
          title: 'Guest Account',
          subtitle: 'Visitor',
          roleType: 'GUEST'
        };
    }
  };

  const info = getNavbarDetails();
  const initial = info.title !== 'Guest Account' ? info.title.charAt(0).toUpperCase() : 'G';
  const username = user?.username || user?.user?.username || info.roleType.toLowerCase();

  return (
    <>
      <nav className="h-16 bg-white border-b border-gray-200 fixed top-0 right-0 left-0 z-30 px-6 flex justify-between items-center font-sans text-left">
        {/* Left Segment: Sidebar Hide/Show Toggle Button & Badge */}
        <div className="flex items-center gap-3">
          <button 
            onClick={onMenuToggle}
            className="px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-200 transition-all cursor-pointer flex items-center gap-1 shadow-xs"
          >
            ☰
          </button>
          
          <div className="hidden sm:block">
            <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${info.badgeClass}`}>
              {info.badge}
            </span>
          </div>
        </div>

        {/* Right Segment: User Profile & Username */}
        <div className="flex items-center gap-3 ml-auto">
          <div className="flex flex-col text-right">
            <span className="text-xs font-black text-gray-900">{info.title}</span>
            <span className="text-[10px] text-slate-500 font-mono font-bold">@{username}</span>
          </div>

          <div className="w-9 h-9 rounded-full bg-slate-900 text-amber-400 font-black text-xs flex items-center justify-center shadow-inner border border-slate-700">
            {initial}
          </div>
        </div>
      </nav>

      {/* Logout Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={() => setShowLogoutModal(false)}
          ></div>

          <div className="relative transform overflow-hidden rounded-xl bg-white p-6 text-left shadow-xl transition-all w-full max-w-sm border border-slate-100">
            <div className="flex flex-col items-center text-center space-y-3">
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