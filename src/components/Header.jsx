// src/components/Header.jsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export const Header = () => {
  // 🎯 CURRENT URL PATH ကို ဖတ်ရန် Interceptor ဆောက်ခြင်း
  const location = useLocation();
  const currentPath = location.pathname;

  const getNavLinkClass = (path) => {
    const baseClass = "pb-1 transition-all duration-200 hover:text-slate-900";
    
    // URL တည့်တည့် တူနေရင်သော်လည်းကောင်း သို့မဟုတ် URL လမ်းကြောင်းထဲမှာ အဲဒီ Keyword ပါဝင်နေရင်သော်လည်းကောင်း Active ပေးမည်
    // ဥပမာ- path က '/about' ဖြစ်ပြီး currentPath က '/about' သို့မဟုတ် '/about-page' ဖြစ်နေရင် အလုပ်လုပ်မည်။
    const cleanPath = path.replace('/', '');
    const isActive = currentPath === path || (cleanPath !== '' && currentPath.includes(cleanPath));

    return isActive
      ? `${baseClass} text-brand-default border-b-2 border-brand-default`
      : `${baseClass} text-slate-600`;
  };

  return (
    <nav className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-50 w-full font-sans text-left">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        
        {/* Logo / Brand Identity Section */}
        <Link to="/" className="flex items-center gap-2 cursor-pointer">
          <div className="h-8 w-8 rounded-lg bg-brand-default flex items-center justify-center text-white font-bold text-lg shadow-sm">
            S
          </div>
          <span className="text-lg font-bold text-slate-900 tracking-tight">Smart Courier Ecosystem</span>
        </Link>

        {/* Public Navigation Menu Matrix (Dynamic Active States Fitted) */}
        <div className="hidden md:flex items-center gap-6 text-sm font-semibold">
          <Link to="/about" className={getNavLinkClass('/about')}>
            About
          </Link>
          
          <div className="group relative cursor-pointer text-slate-600 hover:text-slate-900 flex items-center gap-0.5">
            <span>Services</span>
          </div>
          
          <div className="group relative cursor-pointer text-slate-600 hover:text-slate-900 flex items-center gap-0.5">
            <span>News & Activities</span>
          </div>
          
          <Link to="/tracking" className={getNavLinkClass('/tracking')}>
            Tracking
          </Link>
          
          <Link to="/calculator-page" className={getNavLinkClass('/calculator')}>
            Price Calculator
          </Link>
          
          <Link to="/contact" className={getNavLinkClass('/contact')}>
            Contact Us
          </Link>
        </div>

        {/* Authentication Gateway Links */}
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
  );
};

export default Header;