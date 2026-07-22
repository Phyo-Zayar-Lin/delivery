import React from 'react';
import PriceCalculator from '../../components/PriceCalculator'; 
import VolumetricChart from '../calculator/VolumetricChart';

// 🎯 Refactored Icons for clean layout
import { Calculator, Lightbulb } from 'lucide-react';

export const CustomerCalculator = () => {
  return (
    <div className="w-full p-4 md:p-6 mx-auto max-w-4xl text-left font-sans">
      {/* Page Header Area */}
      <div className="mb-6 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-2.5">
          <Calculator className="w-6 h-6 text-brand-default shrink-0" />
          <h1 className="text-xl font-bold text-slate-900 md:text-2xl">Delivery Price Calculator</h1>
        </div>
        <p className="text-xs md:text-sm text-slate-500 mt-1">
          Calculate your delivery fee and weight costs before sending your parcel.
        </p>
      </div>
	  
      {/* Pricing Calculation Engine Component */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-1 shadow-sm mb-6">
        <PriceCalculator />
      </div>
      
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm">
        <VolumetricChart />
      </div>

      {/* Helpful Tips for Customers */}
      <div className="mt-6 bg-amber-50/60 border border-amber-200/60 rounded-xl p-4 text-xs text-amber-800 space-y-1.5">
        <h4 className="font-bold flex items-center gap-1.5 text-amber-900 text-sm">
          <Lightbulb className="w-4 h-4 text-amber-600 fill-amber-100 shrink-0" />
          Helpful Information
        </h4>
        <ul className="list-disc list-inside space-y-1 pl-1 text-amber-950/80">
          <li>The prices shown above are estimated costs only.</li>
          <li>If the parcel size is very large, volumetric weight will be calculated.</li>
          <li>For more details, please contact our Customer Service.</li>
        </ul>
      </div>
    </div>
  );
};

export default CustomerCalculator;