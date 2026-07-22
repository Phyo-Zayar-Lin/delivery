// src/components/PriceCalculator.jsx
import React, { useState } from 'react';

// Production-grade mock matrix matching backend schema
const CITIES = ['Yangon', 'Mandalay', 'Naypyitaw', 'Taunggyi'];
const SERVICES = [
  { id: 'STANDARD', name: '', multiplier: 1.0 },
  { id: 'EXPRESS', name: 'Express Delivery', multiplier: 1.5 }
];

const PRICING_MATRIX = {
  'Yangon': {
    'Mandalay': { basePrice: 3500, perKgRate: 700 },
    'Naypyitaw': { basePrice: 3000, perKgRate: 500 },
    'Taunggyi': { basePrice: 4500, perKgRate: 900 },
  },
  'Mandalay': {
    'Yangon': { basePrice: 3500, perKgRate: 700 },
    'Naypyitaw': { basePrice: 2800, perKgRate: 500 },
    'Taunggyi': { basePrice: 4000, perKgRate: 800 },
  }
};

export const PriceCalculator = () => {
  // Main form states
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [serviceType, setServiceType] = useState('STANDARD');
  const [actualWeight, setActualWeight] = useState('1');

  // Volumetric state options
  const [isVolumetric, setIsVolumetric] = useState(false);
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');

  // Result state
  const [result, setResult] = useState(null);

  const handleCalculate = (e) => {
    e.preventDefault();

    if (!fromCity || !toCity || fromCity === toCity) {
      alert('Please select two different cities.');
      return;
    }

    const weightInput = parseFloat(actualWeight) || 0;
    if (weightInput > 100) {
      alert('Maximum weight allowed is 100 kg.');
      return;
    }

    const route = PRICING_MATRIX[fromCity]?.[toCity];
    if (!route) {
      alert('Service is not available for this route yet.');
      return;
    }

    // 1. Calculate Volumetric Weight if enabled
    let calculatedVolumetricWeight = 0;
    if (isVolumetric && length && width && height) {
      calculatedVolumetricWeight = (parseFloat(length) * parseFloat(width) * parseFloat(height)) / 5000;
    }

    // 2. Chargeable Weight Rule = Max(Actual, Volumetric)
    const chargeableWeight = Math.max(weightInput, calculatedVolumetricWeight);

    // 3. Apply Base Rate + Weight Surcharges * Service Multiplier
    const selectedService = SERVICES.find(s => s.id === serviceType);
    const baseCost = route.basePrice + (Math.ceil(chargeableWeight - 1) * route.perKgRate);
    const finalTotal = baseCost * (selectedService?.multiplier || 1.0);

    setResult({
      finalTotal,
      chargeableWeight: chargeableWeight.toFixed(2),
      isVolumetricUsed: calculatedVolumetricWeight > weightInput
    });
  };

  return (
    <div className="w-full max-w-6xl mx-auto bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden font-sans text-left">
      <form onSubmit={handleCalculate} className="p-8 grid grid-cols-1 md:grid-cols-5 gap-4 items-end bg-slate-50/50">
        
        {/* From City */}
        <div className="md:col-span-1">
          <label className="block text-xs font-bold text-slate-700 mb-1.5">From City</label>
          <select 
            value={fromCity} 
            onChange={(e) => { setFromCity(e.target.value); setResult(null); }}
            className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:border-orange-500"
            required
          >
            <option value="">Select City</option>
            {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* To City */}
        <div className="md:col-span-1">
          <label className="block text-xs font-bold text-slate-700 mb-1.5">To City</label>
          <select 
            value={toCity} 
            onChange={(e) => { setToCity(e.target.value); setResult(null); }}
            className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:border-orange-500"
            required
          >
            <option value="">Select City</option>
            {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Service Type */}
        <div className="md:col-span-1">
          <label className="block text-xs font-bold text-slate-700 mb-1.5">Service Type</label>
          <select 
            value={serviceType} 
            onChange={(e) => setServiceType(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:border-orange-500"
          >
            {SERVICES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        {/* Weight */}
        <div className="md:col-span-1">
          <label className="block text-xs font-bold text-slate-700 mb-1.5">Weight (kg)</label>
          <input 
            type="number" 
            min="1" 
            max="100"
            step="1"
            value={actualWeight}
            onChange={(e) => setActualWeight(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:border-orange-500"
            required
          />
        </div>

        {/* 🎯 FIXED: Button configured to Deep Rich Orange Theme */}
        <div className="md:col-span-1">
          <button 
            type="submit" 
            className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm py-2.5 px-4 rounded-lg tracking-wide transition-all shadow-sm"
          >
            Calculate
          </button>
        </div>
      </form>

      {/* Volumetric Calculation Switcher Layout */}
      <div className="p-8 border-t border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <input 
            type="checkbox" 
            id="volumetricToggle" 
            checked={isVolumetric} 
            onChange={(e) => setIsVolumetric(e.target.checked)}
            className="w-4 h-4 text-orange-600 focus:ring-orange-500 border-slate-300 rounded"
          />
          <label htmlFor="volumetricToggle" className="text-sm font-bold text-slate-800 cursor-pointer select-none">
            Calculate for large and light packages (Volumetric Weight Engine)
          </label>
        </div>

        {isVolumetric && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl max-w-2xl animate-fadeIn">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Length (cm)</label>
              <input type="number" placeholder="cm" value={length} onChange={(e) => setLength(e.target.value)} className="w-full bg-white border border-slate-300 rounded-md p-2 text-xs focus:outline-none focus:border-orange-500" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Width (cm)</label>
              <input type="number" placeholder="cm" value={width} onChange={(e) => setWidth(e.target.value)} className="w-full bg-white border border-slate-300 rounded-md p-2 text-xs focus:outline-none focus:border-orange-500" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Height (cm)</label>
              <input type="number" placeholder="cm" value={height} onChange={(e) => setHeight(e.target.value)} className="w-full bg-white border border-slate-300 rounded-md p-2 text-xs focus:outline-none focus:border-orange-500" required />
            </div>
          </div>
        )}

        {/* 🎯 FIXED: Result Frame matching Deep Orange Accents */}
        {result && (
          <div className="mt-8 p-6 bg-orange-50/50 border border-orange-100 rounded-xl flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h4 className="text-sm font-bold text-slate-700">Estimated Delivery Charges</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Calculated via Chargeable Weight: <span className="font-bold text-slate-800">{result.chargeableWeight} KG</span>
                {result.isVolumetricUsed && <span className="text-orange-600 ml-1.5 font-medium">(Volumetric Matrix Applied)</span>}
              </p>
            </div>
            <div className="text-3xl font-black text-orange-600">
              {result.finalTotal.toLocaleString()} <span className="text-sm font-bold text-slate-800">MMK</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PriceCalculator;