import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const Home = () => {
  const { user, loading } = useAuth();

  // Authentication State အား စစ်ဆေးနေစဉ် ခေတ္တ Blank ပြသထားခြင်း
  if (loading) {
    return <div className="min-h-screen bg-slate-50" />;
  }

  // Smart Routing Layer: User က Login ဝင်ထားပြီးသားဖြစ်လျှင် Landing Page တွင် မရပ်တန့်စေဘဲ
  // ၎င်း၏ Role အလိုက် သက်ဆိုင်ရာ Dashboard ဆီသို့ Auto-Redirect တွန်းပို့ပေးခြင်း
  if (user) {
    switch (user.role) {
      case 'ADMIN':
        return <Navigate to="/admin/dashboard" replace />;
      case 'DRIVER':
        return <Navigate to="/driver/dashboard" replace />;
      case 'CUSTOMER':
      default:
        return <Navigate to="/customer/dashboard" replace />;
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Navigation Bar အပိုင်း */}
      <nav className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-brand-default flex items-center justify-center text-white font-bold text-lg shadow-sm">
              P
            </div>
            <span className="text-lg font-bold text-slate-900 tracking-tight">ParcelFlow</span>
          </div>
          <div className="flex items-center gap-4">
            <Link 
              to="/login" 
              className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors duration-200"
            >
              Sign In
            </Link>
            <Link 
              to="/register" 
              className="text-sm font-semibold text-white bg-brand-default hover:bg-brand-dark px-4 py-2 rounded-lg shadow-sm transition-all duration-200"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Body Content Section */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-16 flex flex-col items-center justify-center text-center">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-brand-light text-brand-default mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-default animate-pulse" />
            Next-Gen Logistics Platform
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Real-Time Intelligence for <br />
            <span className="text-brand-default">Modern Parcel Delivery</span>
          </h1>
          <p className="mt-6 text-base md:text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Optimize your supply chain with dynamic route mapping, live driver tracking, 
            and automated dispatching architecture. Streamlined for modern hyper-local distribution networks.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="w-full sm:w-auto text-white bg-brand-default hover:bg-brand-dark font-semibold rounded-xl text-sm px-6 py-3.5 text-center shadow-md transition-all duration-200">
              Create Free Account
            </Link>
            <Link to="/login" className="w-full sm:w-auto text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 font-semibold rounded-xl text-sm px-6 py-3.5 text-center shadow-sm transition-all duration-200">
              Track As Guest
            </Link>
          </div>
        </div>

        {/* System Core Features Ecosystem Breakdown Grid */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 w-full text-left">
          <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="h-10 w-10 bg-brand-light text-brand-default rounded-xl flex items-center justify-center mb-4">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-slate-900">Live GIS Mapping</h3>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              Experience zero-latency parcel updates with exact geographical coordinates and active routing lines.
            </p>
          </div>

          <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="h-10 w-10 bg-brand-light text-brand-default rounded-xl flex items-center justify-center mb-4">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-slate-900">Fleet Optimization</h3>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              Automated resource pooling algorithms assign the best driver available for optimal dispatching turnaround times.
            </p>
          </div>

          <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="h-10 w-10 bg-brand-light text-brand-default rounded-xl flex items-center justify-center mb-4">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-slate-900">Enterprise Security</h3>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              Secured with Spring Security JWT tokens, ensuring strict role-based encapsulation across endpoints.
            </p>
          </div>
        </div>
      </main>

      {/* Footer အပိုင်း */}
      <footer className="bg-white border-t border-slate-200 py-6 px-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 ParcelFlow Logistics Network. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-600 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-600 cursor-pointer">Privacy Framework</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;