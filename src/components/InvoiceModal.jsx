import React from 'react';
import Button from './Button';
// 🎯 Lucide Icons များကို Import လုပ်ခြင်း
import { 
  X, 
  Receipt, 
  Bike, 
  Truck, 
  MapPin, 
  Phone, 
  Printer, 
  FileText,
  CheckCircle2
} from 'lucide-react';

export const InvoiceModal = ({ isOpen, onClose, invoiceData }) => {
  if (!isOpen || !invoiceData) return null;

  const handlePrint = () => {
    window.print();
  };

  const isIntraCity = invoiceData.deliveryType === 'intra-city';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-invoice, #printable-invoice * {
            visibility: visible;
          }
          #printable-invoice {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
          }
        }
      `}</style>

      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-2xl w-full my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Top Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-start gap-2.5">
            {/* 🎉 Success Icon */}
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-slate-900 text-base">Order Successfully Placed!</h3>
              <p className="text-xs text-slate-500 mt-0.5">Your delivery request has been recorded.</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all duration-150 cursor-pointer"
          >
            {/* ✖️ Close Icon */}
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Area */}
        <div className="p-8 text-left" id="printable-invoice">
          {/* Invoice Header */}
          <div className="flex justify-between items-start border-b border-slate-100 pb-6">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-brand-default flex items-center justify-center text-white font-black text-lg">S</div>
                <div>
                  <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">SMART COURIER</h1>
                  <p className="text-[10px] font-semibold text-brand-default tracking-wider uppercase">Ecosystem Customer Console</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-3 leading-relaxed max-w-xs">
                Premium delivery ecosystem.
              </p>
            </div>
            <div className="text-right flex flex-col items-end">
              {/* Delivery Scope Badges */}
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold border rounded-md uppercase tracking-wider mb-3 ${
                isIntraCity 
                  ? 'bg-blue-50 text-blue-600 border-blue-100' 
                  : 'bg-orange-50 text-orange-600 border-orange-100'
              }`}>
                {isIntraCity ? (
                  <>
                    <Bike className="w-3.5 h-3.5" />
                    <span>Inner-City Receipt</span>
                  </>
                ) : (
                  <>
                    <Truck className="w-3.5 h-3.5" />
                    <span>Outer-City Receipt</span>
                  </>
                )}
              </span>
              <p className="text-xs text-slate-500">Order Reference ID</p>
              <p className="text-sm font-bold text-slate-800">#{invoiceData.id || 'N/A'}</p>
              <p className="text-xs text-slate-400 mt-1">Date: {new Date().toLocaleDateString()}</p>
            </div>
          </div>

          {/* Logistics Tracking Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
            {/* Sender Station */}
            <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100">
              <h4 className="font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-2.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-brand-default" />
                Sender / Pickup Point
              </h4>
              <p className="font-semibold text-slate-800 text-sm">{invoiceData.title || 'General Consignment'}</p>
              <p className="text-slate-600 text-xs mt-1.5 leading-relaxed">{invoiceData.pickupAddress}</p>
              {isIntraCity && (
                <p className="text-[10px] font-mono text-slate-400 mt-2">Coordinates: {invoiceData.pickupLatitude}, {invoiceData.pickupLongitude}</p>
              )}
            </div>
            
            {/* Receiver Drop-off */}
            <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100">
              <h4 className="font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-2.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                Receiver / Drop-off
              </h4>
              <p className="font-semibold text-slate-800 text-sm">{invoiceData.receiverName}</p>
              <p className="text-slate-500 text-xs mt-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" /> 
                <span>{invoiceData.receiverPhone}</span>
              </p>
              <p className="text-slate-600 text-xs mt-1.5 leading-relaxed">{invoiceData.deliveryAddress}</p>
              {isIntraCity && (
                <p className="text-[10px] font-mono text-slate-400 mt-2">Coordinates: {invoiceData.deliveryLatitude}, {invoiceData.deliveryLongitude}</p>
              )}
            </div>
          </div>

          {/* Item Specs Table with Delivery Fee Details */}
          <div className="border border-slate-200 rounded-xl overflow-hidden mb-6">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/70 text-slate-600 border-b border-slate-200">
                  <th className="px-4 py-3 font-semibold uppercase tracking-wider">Parcel Specifications & Priority</th>
                  <th className="px-4 py-3 font-semibold uppercase tracking-wider text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-800 text-sm">{invoiceData.title}</p>
                    <p className="text-slate-500 text-xs mt-1">Weight Category: <span className="font-semibold uppercase text-slate-700">{invoiceData.weightCategory || 'Light'}</span></p>
                    <p className="text-slate-500 text-xs">
                      Delivery Scope:{' '}
                      <span className={`font-bold ${isIntraCity ? 'text-blue-600' : 'text-orange-600'}`}>
                        {isIntraCity ? '🚴 Inner-City' : `🚌 Outer-City (${invoiceData.targetCity})`}
                      </span>
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-slate-800">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200/50 mr-2">
                      {invoiceData.status || 'PENDING'}
                    </span>
                  </td>
                </tr>
                
                {/* Delivery Fee Breakdowns */}
                <tr className="bg-slate-50/30">
                  <td className="px-4 py-2.5 text-slate-500 text-right">
                    {isIntraCity 
                      ? `Calculated Distance (${invoiceData.distanceKM || 0} km) + Weight Surcharge:` 
                      : `Flat Logistics Fee (${invoiceData.targetCity}) + Weight Surcharge:`
                    }
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-600">Calculated</td>
                </tr>
                <tr className="bg-slate-50/50 font-bold text-slate-900 border-t border-slate-200">
                  <td className="px-4 py-3 text-right text-sm">Total Delivery Cost:</td>
                  <td className="px-4 py-3 text-right text-base text-brand-default">
                    {invoiceData.deliveryFee ? `${invoiceData.deliveryFee.toLocaleString()} MMK` : 'Calculating...'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Bottom Info Note Box */}
          <div className="text-[10px] text-slate-400 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100 flex gap-2 items-start">
            <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-600 mb-0.5">Note & System Agreement:</p>
              This document serves as an electronic proof of delivery transaction request generated on our Smart Courier Node. Track your package live using the interactive WebSocket Tracking system with the reference ID provided above.
            </div>
          </div>
        </div>

        {/* Action Panel Footer */}
        <div className="flex justify-end items-center gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
          <Button variant="secondary" onClick={onClose}>
            Go to My Orders List
          </Button>
          <Button variant="primary" onClick={handlePrint} className="gap-2 flex items-center">
            {/* 🖨️ Printer Icon */}
            <Printer className="w-4 h-4 shrink-0" />
            Print / Save Invoice PDF
          </Button>
        </div>

      </div>
    </div>
  );
};

export default InvoiceModal;