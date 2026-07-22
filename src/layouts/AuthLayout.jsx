import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const AuthLayout = () => {
  const { isAuthenticated, user, loading } = useAuth();

  // Loading Buffer
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-brand-light border-t-brand-default rounded-full animate-spin"></div>
      </div>
    );
  }

  // Role-based Guards
  if (isAuthenticated && user) {
    if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (user.role === 'DRIVER') return <Navigate to="/driver" replace />;
    return <Navigate to="/customer" replace />;
  }

  return (
    // min-h-screen နဲ့ flex ကိုသုံးပြီး တစ်မျက်နှာတည်းမှာ အလယ်ကွက်တိ ဖြစ်အောင် ထိန်းထားသည်
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 sm:p-6">
      {/* max-w-[560px] သို့ တိုးမြှင့်လိုက်သဖြင့် 2-Column input များ ဘေးချင်းယှဉ်လျှင် ကွက်တိ လှပသွားမည် */}
      <div className="bg-white w-full max-w-[560px] rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-200/50 p-6 sm:p-8 flex flex-col">
        
        {/* 🎯 ပြဿနာဖြစ်စေသော Logo နှင့် Smart Courier Ecosystem စာသားများကို လုံးဝ (လုံးဝ) ဖျက်ထုတ်လိုက်ပါပြီ */}
        
        {/* Form View Content Segment (Login / Register Route Views) */}
        <div className="w-full">
          <Outlet />
        </div>
        
      </div>
    </div>
  );
};

export default AuthLayout;