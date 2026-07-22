// src/pages/calculator/PriceCalculatorPage.jsx
import React from 'react';

// 🎯 FIXED: Folder Architecture အသစ်ကြောင့် Path များကို အပေါ်သို့ နှစ်ဆင့် (../../) တက်ပြီး Absolute Context ဖြင့် ခေါ်ယူခြင်း
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import PriceCalculator from '../../components/PriceCalculator';
import VolumetricChart from './VolumetricChart';

export const PriceCalculatorPage = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col justify-between">
      {/* Global Public Header Navigation */}
      <Header />

      {/* Main Content Viewport */}
      <main className="flex-1 w-full py-12 px-6">
        {/* Breadcrumb Navigation Layer */}
        <div className="max-w-6xl mx-auto mb-8 text-center md:text-left font-sans">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Price Calculator</h1>
          <div className="flex items-center justify-center md:justify-start gap-2 text-xs text-slate-500 mt-2 font-medium">
            <span className="hover:text-slate-800 cursor-pointer transition-colors">Home</span>
            <span className="text-slate-400">›</span>
            <span className="text-red-600 font-semibold">Price Calculator</span>
          </div>
        </div>

        {/* Modular Pricing Calculation Engine UI */}
        <PriceCalculator />
        <VolumetricChart />
      </main>

      {/* Corporate Multi-Column Dark Footer */}
      <Footer />
    </div>
  );
};

export default PriceCalculatorPage;