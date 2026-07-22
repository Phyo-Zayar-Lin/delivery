import React, { useState } from 'react';
import { Outlet, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

export const CustomerLayout = () => {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  
  // 🎯 Desktop မှာ မူလအတိုင်း ပွင့်နေစေရန် default ကို true ထားရှိပါသည်
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // 🎯 Logout Confirm Modal ပြသရန် State
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Auth Context က ဒေတာ ဆွဲယူမပြည့်စုံသေးမီ ခေတ္တစောင့်ဆိုင်းခြင်း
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

  // Security Role Guard Matrix: CUSTOMER မဟုတ်ပါက Gate သို့ နှင်ထုတ်ခြင်း
  if (!user || user.role !== 'CUSTOMER') {
    return <Navigate to="/login" replace />;
  }

  // Logout ခလုတ်နှိပ်သောအခါ အတည်ပြုချက်ရယူပြီး Logout ပေးမည့် Function
  const handleExecuteLogout = () => {
    setShowLogoutModal(false);
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans antialiased relative flex">
      
      {/* 🎯 Sidebar - isOpen, onClose နှင့် onLogoutClick တို့ကို ထည့်သွင်းချိတ်ဆက်ထားသည် */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        onLogoutClick={() => setShowLogoutModal(true)}
      />

      {/* Mobile Screen Backdrop Overlay Mask */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 z-40 md:hidden transition-opacity duration-200"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Container Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        
        {/* Top Utility Header Navigation - Sidebar Toggle အတွက် Callback ပေးထားသည် */}
        <Navbar onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)} />

        {/* Main Dynamic Workspace Area Slot */}
        {/* 🎯 FIXED: Sidebar ပွင့်/ပိတ်ပေါ်မူတည်ပြီး Padding Space အား Responsive တွက်ချက်ထားပါသည် */}
        <main 
          className={`flex-1 transition-all duration-200 pt-16 ${
            isSidebarOpen ? 'md:pl-64' : 'md:pl-0'
          }`}
        >
          <div className="w-full p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>

      {/* 🎯 CUSTOM LOGOUT CONFIRMATION MODAL */}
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
                onClick={handleExecuteLogout}
                className="inline-flex w-full justify-center rounded-lg border border-transparent bg-rose-600 px-3 py-2 text-xs font-semibold text-white shadow-xs hover:bg-rose-700 outline-none transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
      
    </div>
  );
};

export default CustomerLayout;