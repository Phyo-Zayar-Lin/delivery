// src/pages/Home.jsx
import React, { useMemo } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header'; 
import Footer from '../components/Footer';

// Extracted static configurations outside the component to prevent re-allocation on renders
const ECOSYSTEM_FEATURES = [
  {
    id: 'gis-mapping',
    title: 'Live GIS Mapping',
    description: 'Experience zero-latency parcel updates with exact geographical coordinates and active routing lines.',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    id: 'fleet-opt',
    title: 'Fleet Optimization',
    description: 'Automated resource pooling algorithms assign the best driver available for optimal dispatching turnaround times.',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    id: 'ent-security',
    title: 'Enterprise Security',
    description: 'Secured with Spring Security JWT tokens, ensuring strict role-based encapsulation across endpoints.',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
];

export const Home = () => {
  const { user, loading } = useAuth();

  // Memonize role-based redirection to prevent unnecessary re-calculation
  const redirectUrl = useMemo(() => {
    if (!user) return null;
    switch (user.role) {
      case 'ADMIN': return '/admin/dashboard';
      case 'DRIVER': return '/driver/dashboard';
      case 'CUSTOMER':
      default:
        return '/customer/dashboard';
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center" aria-busy="true">
        <div className="h-8 w-8 border-4 border-brand-default border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (redirectUrl) {
    return <Navigate to={redirectUrl} replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans antialiased selection:bg-brand-light selection:text-brand-default">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 flex flex-col items-center justify-center text-center">
        {/* Hero Copy Engine */}
        <section className="max-w-4xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-brand-light text-brand-default mb-6 border border-brand-default/10 tracking-wide uppercase">
            <span className="h-2 w-2 rounded-full bg-brand-default animate-pulse" />
            Next-Gen Logistics Architecture
          </span>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-900 tracking-tight leading-[1.1]">
            Smart Courier <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-brand-default to-brand-dark bg-clip-text text-transparent">
              Ecosystem
            </span>
          </h1>
          
          <p className="mt-6 text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed font-normal">
            Optimize supply chains with multi-tenant node tracking, localized routing intelligence, 
            and unified fleet management orchestration.
          </p>

          {/* Primary CTA Block - Patched target="_blank" UX degradation */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto sm:max-w-none">
            <Link 
              to="/register" 
              className="w-full sm:w-auto text-white bg-brand-default hover:bg-brand-dark font-medium rounded-xl text-base px-8 py-4 text-center shadow-lg shadow-brand-default/20 hover:shadow-xl hover:shadow-brand-default/30 transition-all duration-200 transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-brand-default focus:ring-offset-2"
            >
              Onboard Enterprise
            </Link>
            <Link 
              to="/login" 
              className="w-full sm:w-auto text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 font-medium rounded-xl text-base px-8 py-4 text-center shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-200"
            >
              Track Console As Guest
            </Link>
          </div>
        </section>

        {/* Enterprise Context Section - Mock Performance Metrics to provide instant B2B validation */}
        <section className="mt-16 w-full max-w-5xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-slate-100 text-left">
          <div className="p-6 sm:p-8">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">API Latency</p>
            <p className="mt-2 text-3xl font-bold text-slate-900 tracking-tight">&lt;14ms</p>
            <p className="mt-1 text-xs text-emerald-600 font-medium">99.99% Uptime Verified</p>
          </div>
          <div className="p-6 sm:p-8">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Route Optimization</p>
            <p className="mt-2 text-3xl font-bold text-slate-900 tracking-tight">22%</p>
            <p className="mt-1 text-xs text-emerald-600 font-medium">Fuel Overhead reduction</p>
          </div>
          <div className="p-6 sm:p-8">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Couriers</p>
            <p className="mt-2 text-3xl font-bold text-slate-900 tracking-tight">142K</p>
            <p className="mt-1 text-xs text-slate-500">Live operational nodes</p>
          </div>
          <div className="p-6 sm:p-8">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Security Layer</p>
            <p className="mt-2 text-3xl font-bold text-slate-900 tracking-tight">E2EE</p>
            <p className="mt-1 text-xs text-slate-500">JWT / TLS 1.3 Compliant</p>
          </div>
        </section>

        {/* System Core Features Ecosystem Breakdown Grid */}
        <section className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 w-full text-left" aria-label="Ecosystem Core Features">
          {ECOSYSTEM_FEATURES.map((feature) => (
            <div 
              key={feature.id} 
              className="p-8 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="h-12 w-12 bg-brand-light text-brand-default rounded-xl flex items-center justify-center mb-6 border border-brand-default/10">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">{feature.title}</h3>
                <p className="text-sm md:text-base text-slate-500 mt-3 leading-relaxed">
                  {feature.description}
                </p>
              </div>
              <div className="mt-6 pt-6 border-t border-slate-50">
                <span className="text-xs font-semibold text-brand-default hover:text-brand-dark inline-flex items-center gap-1 cursor-pointer">
                  Explore Architecture Specs &rarr;
                </span>
              </div>
            </div>
          ))}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Home;