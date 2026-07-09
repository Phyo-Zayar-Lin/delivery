import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

export const CustomerLayout = () => {
  const { user, loading } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Auth Context က ဒေတာ ဆွဲယူမပြည့်စုံသေးမီ ခေတ္တစောင့်ဆိုင်းခြင်း (Loading Buffer Frame)
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <svg className="animate-spin h-8 w-8 text-brand-default" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    );
  }

  // Security Role Guard Matrix: CUSTOMER မဟုတ်ပါက ဝင်ခွင့်မပြုဘဲ Login Gate သို့ နှင်ထုတ်ခြင်း
  if (!user || user.role !== 'CUSTOMER') {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans antialiased relative">
      
      {/* Top Utility Header Navigation - Sidebar Status ကို Trigger ပေးရန် callback တွဲထားသည် */}
      <Navbar onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)} />

      {/* Role-Based Sidebar Navigation Drawer */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Mobile Screen Backdrop Overlay Mask - Sidebar ပွင့်ချိန်တွင် ကျန်သောနေရာ နှိပ်ပါက ပြန်ပိတ်ရန် */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 z-40 md:hidden transition-opacity duration-200"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Dynamic Workspace Area Slot */}
      {/* index.css ပါ --spacing-navbar နှင့် --spacing-sidebar tokens များအတိုင်း layout dynamic ရွေ့လျားမည် */}
      <main 
        className="min-h-screen transition-all duration-200"
        style={{
          paddingTop: 'var(--spacing-navbar)',
          paddingLeft: window.innerWidth >= 768 ? 'var(--spacing-sidebar)' : '0px'
        }}
      >
        <div className="w-full min-h-[calc(100vh-var(--spacing-navbar))] p-4 sm:p-6 lg:p-8">
          {/* Sub-routing Customer views များကို ဤနေရာတွင် အလိုအလျောက် ထည့်သွင်းပေးမည် */}
          <Outlet />
        </div>
      </main>
      
    </div>
  );
};

export default CustomerLayout;