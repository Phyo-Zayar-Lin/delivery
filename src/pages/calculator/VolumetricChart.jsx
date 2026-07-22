// src/pages/price-calculator/VolumetricChart.jsx
import React from 'react';

export const VolumetricChart = () => {
  // Enterprise Cargo Standard Volume Brackets Configuration
  const standardBoxes = [
    { size: 'Size S (Small Box)', dimensions: '20 x 20 x 20 cm', calculatedWeight: '1.60 kg', idealFor: 'Documents, Small Electronics, Cosmetics' },
    { size: 'Size M (Medium Box)', dimensions: '30 x 30 x 30 cm', calculatedWeight: '5.40 kg', idealFor: 'Shoes, Clothes, Medium Parcels' },
    { size: 'Size L (Large Box)', dimensions: '40 x 40 x 40 cm', calculatedWeight: '12.80 kg', idealFor: 'Home Appliances, Desktop Monitors, Large Toys' },
    { size: 'Size XL (Extra Large)', dimensions: '50 x 50 x 50 cm', calculatedWeight: '25.00 kg', idealFor: 'Heavy Machinery Parts, Bulky Cargo Items' }
  ];

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 p-6 text-left font-sans mt-8">
      <div className="border-b border-slate-100 pb-3 mb-4">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
          📦 Standard Volumetric Weight Reference
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Standard weight rates for packages that are large in size but light in weight.
        </p>
      </div>

      {/* Responsive Table Data Grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left text-slate-600 border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
              <th className="py-3 px-4">Box Size Tier</th>
              <th className="py-3 px-4">Dimensions (L x W x H)</th>
              <th className="py-3 px-4 text-red-600">Chargeable Volumetric Weight</th>
              <th className="py-3 px-4">Suggested Content Type</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {standardBoxes.map((box, idx) => (
              <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3 px-4 font-bold text-slate-900">{box.size}</td>
                <td className="py-3 px-4 text-slate-500 font-mono">{box.dimensions}</td>
                <td className="py-3 px-4 text-red-600 font-bold font-mono">{box.calculatedWeight}</td>
                <td className="py-3 px-4 text-slate-500">{box.idealFor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Backend Formula Note Interceptor */}
      <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-100 text-[13px] text-slate-400 leading-relaxed">
        <strong>* System Audit Rule:</strong> Price will be dynamically calculated using the 
        <span className="text-red-500 font-semibold ml-1">higher weight (Chargeable Weight)</span> between the Actual Weight and the Volumetric Weight.
      </div>
    </div>
  );
};

export default VolumetricChart;