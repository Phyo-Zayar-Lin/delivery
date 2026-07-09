import React from 'react';
import { NavLink } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext'; // သင့် AuthContext လမ်းကြောင်းအတိုင်း လိုအပ်ပါက ပြင်ပါ

const Sidebar = () => {
  const { user } = useContext(AuthContext); // လက်ရှိဝင်ထားသော user နှင့် ၎င်း၏ role အား ဖတ်ယူခြင်း

  // ✨ Role အလိုက် ပြသပေးမည့် Menu Data များကို Dynamic ဖွဲ့စည်းခြင်း
  const getMenuItems = () => {
    switch (user?.role) {
      case 'ADMIN':
        return [
          {
            path: '/admin/assignments',
            title: 'Live Dispatch Center',
            icon: '⚡',
            desc: 'အော်ဒါများအား ဒရိုင်ဘာ ခွဲဝေပေးရန်'
          },
          {
            path: '/admin/drivers',
            title: 'Fleet & Drivers',
            icon: '🚚',
            desc: 'ယာဉ်မောင်းများနှင့် GPS စောင့်ကြည့်ရန်'
          },
          {
            path: '/admin/users',
            title: 'User Accounts',
            icon: '👥',
            desc: 'စနစ်သုံး အကောင့်များ စီမံရန်'
          }
        ];
      case 'CUSTOMER':
        return [
          {
            path: '/customer/orders',
            title: 'My Delivery Orders',
            icon: '📦',
            desc: 'မိမိ၏ ပါဆယ်အော်ဒါများ ကြည့်ရန်'
          },
          {
            path: '/customer/create-order',
            title: 'Ship New Parcel',
            icon: '➕',
            desc: 'ပါဆယ်အော်ဒါအသစ် တင်သွင်းရန်'
          }
        ];
      case 'DRIVER':
        return [
          {
            path: '/driver/manifests',
            title: 'Active Manifests',
            icon: '🛞',
            desc: 'တာဝန်ကျသော ပါဆယ်ပို့ဆောင်မှုများ'
          }
        ];
      default:
        return []; // အကောင့်မရှိပါက မည်သည့်မီနူးမှ မပြပါ
    }
  };

  const menuItems = getMenuItems();

  return (
    <aside className="fixed top-0 bottom-0 left-0 w-64 bg-slate-900 border-r border-slate-800 z-40 flex flex-col font-sans text-left">
      {/* Brand & Logo Layout */}
      <div className="h-16 px-6 border-b border-slate-800 flex items-center gap-3 bg-slate-950">
        <span className="text-xl">📦</span>
        <div>
          <div className="font-black text-white text-sm tracking-wider uppercase">FLEET EXPRESS</div>
          {/* ✨ Dynamic Subtitle: Role အလိုက် Logo စာသားပြောင်းလဲခြင်း */}
          <div className="text-[9px] text-amber-500 font-mono font-bold">
            LOGISTICS {user?.role || 'SYSTEM'} v1.0
          </div>
        </div>
      </div>

      {/* Main Navigation Links section */}
      <div className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
        <div className="text-[10px] uppercase font-bold tracking-widest text-slate-500 px-3 mb-2">
          {user?.role === 'CUSTOMER' ? 'Customer Console' : 'Management Console'}
        </div>
        
        {menuItems.map((item, index) => (
          <NavLink
            key={index}
            to={item.path}
            className={({ isActive }) =>
              `flex items-start gap-3.5 px-4 py-3 rounded-xl transition-all ${
                isActive
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/10'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`
            }
          >
            <span className="text-base mt-0.5">{item.icon}</span>
            <div>
              <div className="text-xs leading-none">{item.title}</div>
              <div className={`text-[10px] mt-1 font-medium transition-colors text-inherit opacity-75`}>
                {item.desc}
              </div>
            </div>
          </NavLink>
        ))}
      </div>

      {/* Footer Branding section */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-center text-[10px] text-slate-500 font-mono">
        © 2026 Fleet Express Inc.
      </div>
    </aside>
  );
};

export default Sidebar;