import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const AuthLayout = () => {
  // AuthContext ထဲမှ loading state အား ထပ်မံရယူခြင်း
  const { isAuthenticated, user, loading } = useAuth();

  // Local Storage မှ authentication data အား ဖတ်ရှုစစ်ဆေးနေစဉ်အတွင်း ပြသပေးမည့် Loading Buffer
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-brand-light border-t-brand-default rounded-full animate-spin"></div>
      </div>
    );
  }

  // အကယ်၍ User က Login ဝင်ပြီးသားဖြစ်ပါက သက်ဆိုင်ရာ Dashboard သို့ အလိုအလျောက် ပို့ပေးခြင်း (Role-based Guards)
  if (isAuthenticated && user) {
    if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (user.role === 'DRIVER') return <Navigate to="/driver" replace />;
    return <Navigate to="/customer" replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="bg-white w-full max-w-[440px] rounded-xl border border-slate-200 shadow-sm p-10 flex flex-col">
        
        {/* Brand Header Navigation Section */}
        <div className="flex flex-col items-center mb-8 gap-2">
          {/* Index.css တွင် သတ်မှတ်ထားသော --color-brand-default utility အား အသုံးပြုထားသည် */}
          <div className="w-12 h-12 bg-brand-default rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-sm">
            PF
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            ParcelFlow
          </h1>
          <p className="text-sm text-slate-500">
            Real-time Delivery Tracking System
          </p>
        </div>
        
        {/* Form View Content Segment (Login / Register Route Views) */}
        <div className="w-full">
          <Outlet />
        </div>
        
      </div>
    </div>
  );
};

export default AuthLayout;