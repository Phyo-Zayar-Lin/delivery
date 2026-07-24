import React, { useContext } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext'; 
import { 
  Zap, 
  Truck, 
  Users, 
  Package, 
  PlusCircle, 
  History, 
  Calculator, 
  Compass, 
  User, 
  Disc, 
  Layers, 
  X
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose, onLogoutClick }) => {
  const { user } = useContext(AuthContext); 
  const location = useLocation();

  const getMenuItems = () => {
    switch (user?.role) {
      case 'ADMIN':
        return [
          { path: '/admin/assignments', title: 'Live Dispatch Center', icon: Zap, desc: 'Assign orders' },
          { path: '/admin/drivers', title: 'Fleet & Delivers', icon: Truck, desc: 'Monitor drivers' },
          { path: '/admin/users', title: 'User Accounts', icon: Users, desc: 'Manage accounts' }
        ];
      case 'CUSTOMER':
        return [
          { path: '/customer/orders', title: 'Delivery Orders', icon: Package, desc: 'View current orders' },
          { path: '/customer/create-order', title: 'Create New Order', icon: PlusCircle, desc: 'Submit delivery' },
          { path: '/customer/order-history', title: 'Order History', icon: History, desc: 'Past records' },
          { path: '/customer/calculator', title: 'Price Calculator', icon: Calculator, desc: 'Calculate costs' },
          { path: '/customer/trackParcel', title: 'Track Parcel', icon: Compass, desc: 'Live tracking' },
          { path: '/customer/profile', title: 'Profile', icon: User, desc: 'Profile data' }
        ];
      case 'DRIVER':
  		return [
			{ path: '/driver/dashboard', title: 'Driver dashboard', icon: Disc, desc: 'Driver dashboard' },
    		{ path: '/driver/inner-city-order', title: 'Inner City Orders', icon: Disc, desc: 'Assigned inner city parcel tasks' },
   			{ path: '/driver/outer-city-order', title: 'Outer City Orders', icon: Disc, desc: 'Assigned outer city tasks' },
    		{ path: '/driver/history', title: 'Order Histories', icon: History, desc: 'Past delivery records' },
    		{ path: '/driver/profile', title: 'Profile', icon: User, desc: 'Driver profile settings' }
  		];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  return (
    <aside 
      className={`fixed top-0 bottom-0 left-0 w-64 bg-slate-900 border-r border-slate-800 z-50 flex flex-col font-sans text-left transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}`} 
    >
      {/* Brand & Logo Layout */}
      <div className="h-16 px-6 border-b border-slate-800 flex items-center justify-between bg-slate-950 shrink-0">
        <div className="flex items-center gap-3">
          <Layers className="h-5 w-5 text-amber-500" />
          <div>
            <div className="font-black text-white text-sm tracking-wider uppercase">SMART COURIER</div>
            <div className="text-[9px] text-amber-500 font-mono font-bold">
              ECOSYSTEM {user?.role || 'SYSTEM'} 
            </div>
          </div>
        </div>

        {/* 📱 Mobile Close Button */}
        <button 
          onClick={onClose}
          className="text-slate-400 hover:text-white md:hidden cursor-pointer p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Navigation Links */}
      <div className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
        <div className="text-[10px] uppercase font-bold tracking-widest text-slate-500 px-3 mb-2">
          Console Navigation
        </div>
        
        {menuItems.map((item, index) => {
          const IconComponent = item.icon;
          const isItemActive = item.path.includes('?view=history')
            ? location.pathname === '/driver/dashboard' && location.search.includes('view=history')
            : location.pathname === item.path && !location.search.includes('view=history');
          
          return (
            <NavLink
              key={index}
              to={item.path}
              onClick={() => { if (window.innerWidth < 768) onClose(); }}
              className={`flex items-start gap-3.5 px-4 py-3 rounded-xl transition-all ${
                isItemActive
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/10'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <IconComponent className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs leading-none">{item.title}</div>
                <div className="text-[10px] mt-1 font-medium opacity-75">{item.desc}</div>
              </div>
            </NavLink>
          );
        })}
      </div>

      {/* 🎯 LOGOUT BUTTON SECTION (စာသားကို အလယ်သို့ ရွှေ့ထားသည်) */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <button
          onClick={onLogoutClick}
          className="w-full flex items-center justify-center py-2.5 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all cursor-pointer border border-transparent hover:border-rose-500/20"
        >
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;