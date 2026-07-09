/* src/pages/driver/DriverDashboard.jsx */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

const DriverDashboard = () => {
  const navigate = useNavigate();
  const [manifests, setManifests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  // 1. Fetch assigned parcels targeting the logged-in driver context
  const fetchDriverManifests = async () => {
    try {
      setIsLoading(true);
      setError('');
      // Backend Endpoint: GET /api/parcels/driver/me
      const response = await api.get('/parcels/driver/me');
      setManifests(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'လုပ်ငန်းတာဝန်မှတ်တမ်းများအား ဆွဲယူရာတွင် အမှားအယွင်းရှိနေပါသည်။');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDriverManifests();
  }, []);

  // 2. Handler to update lifecycle status using Spring Boot RequestParam setup
  const handleStatusUpdate = async (parcelId, nextStatus) => {
    try {
      setActionLoading(parcelId);
      // Backend Endpoint: PUT /api/parcels/{parcelId}/status?status=XYZ
      await api.put(`/parcels/${parcelId}/status`, null, {
        params: { status: nextStatus }
      });
      
      // Refresh list upon successful database mutation
      await fetchDriverManifests();
    } catch (err) {
      alert(err.response?.data?.message || 'ပါဆယ်၏ အခြေအနေအား ပြောင်းလဲရန် ကြိုးပမ်းမှု မအောင်မြင်ပါ။');
    } finally {
      setActionLoading(null);
    }
  };

  // Helper logic to render explicit buttons matching next valid logical flows
  const renderActionButtons = (parcel) => {
    const isAnyActionRunning = actionLoading !== null;
    const isCurrentAction = actionLoading === parcel.id;

    switch (parcel.status) {
      case 'ASSIGNED':
        return (
          <button
            onClick={() => handleStatusUpdate(parcel.id, 'PICKED_UP')}
            disabled={isAnyActionRunning}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-md shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isCurrentAction ? 'Processing...' : '📦 Confirm Pickup'}
          </button>
        );
      case 'PICKED_UP':
        return (
          <button
            onClick={() => handleStatusUpdate(parcel.id, 'IN_TRANSIT')}
            disabled={isAnyActionRunning}
            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs rounded-md shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isCurrentAction ? 'Processing...' : '🚀 Start Transit'}
          </button>
        );
      case 'IN_TRANSIT':
        return (
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => navigate(`/driver/delivery/${parcel.id}`)}
              disabled={isAnyActionRunning}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs rounded-md shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
            >
              🗺️ Open GPS Map
            </button>
            <button
              onClick={() => handleStatusUpdate(parcel.id, 'DELIVERED')}
              disabled={isAnyActionRunning}
              className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white font-semibold text-xs rounded-md shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isCurrentAction ? 'Finishing...' : '🏁 Set Delivered'}
            </button>
          </div>
        );
      case 'DELIVERED':
        return <span className="text-xs font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-md">✓ Completed</span>;
      case 'CANCELLED':
        return <span className="text-xs font-semibold text-red-600 bg-red-50 px-2.5 py-1 rounded-md">✕ Cancelled</span>;
      default:
        return <span className="text-xs text-gray-400 italic">No actions required</span>;
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Dashboard Top Banner */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="text-left">
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">Driver Task Manifest</h2>
          <p className="text-sm text-gray-500 mt-0.5">တာဝန်ပေးအပ်ထားသော ပါဆယ်ပို့ဆောင်မှု လုပ်ငန်းစဉ်များကို စီမံခန့်ခွဲရန် နေရာ ဖြစ်သည်။</p>
        </div>
        <button
          onClick={fetchDriverManifests}
          disabled={isLoading}
          className="inline-flex items-center justify-center font-semibold rounded-lg text-sm px-4 py-2 border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
        >
          🔄 Refresh Manifests
        </button>
      </div>

      {/* Error Alert Display */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg font-medium text-left">
          ⚠️ {error}
        </div>
      )}

      {/* Main Container Viewport */}
      {isLoading ? (
        <div className="p-12 flex justify-center items-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
        </div>
      ) : manifests.length === 0 ? (
        <div className="p-16 bg-white rounded-xl border border-gray-200 shadow-sm text-center">
          <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
            🚚
          </div>
          <h3 className="text-md font-bold text-gray-900">ပို့ဆောင်ရန် ပါဆယ်များ မရှိသေးပါ</h3>
          <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">လက်ရှိတွင် သင့်ထံသို့ Admin များမှ မည်သည့်ပါဆယ်မှ လွှဲပြောင်းပေးအပ်ထားခြင်း မရှိသေးပါ။</p>
        </div>
      ) : (
        /* Manifest List Layout */
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-700 text-xs uppercase font-bold tracking-wider border-b border-gray-200">
                  <th className="px-6 py-3.5">Tracking Number</th>
                  <th className="px-6 py-3.5">Parcel Name</th>
                  <th className="px-6 py-3.5">Pickup Address</th>
                  <th className="px-6 py-3.5">Receiver / Destination</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Lifecycle Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm text-gray-900">
                {manifests.map((parcel) => (
                  <tr key={parcel.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-amber-600">
                      #{parcel.trackingNumber}
                    </td>
                    <td className="px-6 py-4 text-left">
                      <div className="font-semibold text-gray-900">{parcel.title}</div>
                      {parcel.description && (
                        <div className="text-xs text-gray-400 truncate max-w-[150px]" title={parcel.description}>
                          {parcel.description}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-left text-xs text-gray-600 max-w-[200px] truncate" title={parcel.pickupAddress}>
                      {parcel.pickupAddress}
                    </td>
                    <td className="px-6 py-4 text-left">
                      <div className="font-semibold text-gray-900">{parcel.receiverName}</div>
                      <div className="text-xs text-gray-500 max-w-[180px] truncate" title={parcel.deliveryAddress}>
                        📍 {parcel.deliveryAddress}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-left">
                      <StatusBadge status={parcel.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      {renderActionButtons(parcel)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DriverDashboard;