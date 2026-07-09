import React, { useState, useEffect, useMemo, useCallback } from 'react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

// Sub-component optimized with Memoization to eliminate table grid row rendering overhead
const ParcelRow = React.memo(({ parcel, drivers, selectedDriverId, onDriverChange, onAssign, isSubmitting }) => {
  return (
    <tr className="hover:bg-gray-50/50 transition-colors">
      <td className="px-6 py-4 font-mono font-bold text-amber-600">
        #{parcel.trackingNumber}
      </td>
      <td className="px-6 py-4">
        <div className="font-semibold text-gray-900">{parcel.title}</div>
        <div className="text-xs text-gray-400">Receiver: {parcel.receiverName}</div>
      </td>
      <td className="px-6 py-4 max-w-xs">
        <div className="text-xs font-medium text-slate-500 truncate" title={parcel.pickupAddress}>
          🟢 From: {parcel.pickupAddress}
        </div>
        <div className="text-xs font-medium text-slate-700 truncate mt-1" title={parcel.deliveryAddress}>
          📍 To: {parcel.deliveryAddress}
        </div>
      </td>
      <td className="px-6 py-4">
        <StatusBadge status={parcel.status} />
      </td>
      <td className="px-6 py-4">
        <select
          value={selectedDriverId || ''}
          onChange={(e) => onDriverChange(parcel.id, e.target.value)}
          disabled={isSubmitting}
          className="w-full text-xs bg-gray-50 border border-gray-300 rounded-md p-2 focus:ring-1 focus:ring-amber-500 focus:border-amber-500 font-medium cursor-pointer"
        >
          <option value="">-- Choose Courier Pilot --</option>
          {drivers.map(driver => (
            <option key={driver.id} value={driver.id}>
              {driver.user?.fullName || 'Fleet Agent'} ({driver.vehicleNumber || 'No Plate'}) - {driver.vehicleType}
            </option>
          ))}
        </select>
      </td>
      <td className="px-6 py-4 text-right">
        <button
          onClick={() => onAssign(parcel.id)}
          disabled={isSubmitting || !selectedDriverId}
          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-500 font-bold text-xs rounded-md shadow-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Deploying...' : '⚡ Dispatch'}
        </button>
      </td>
    </tr>
  );
});

const OrderAssignment = () => {
  const [pendingParcels, setPendingParcels] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  const [selectedDrivers, setSelectedDrivers] = useState({});
  const [submittingId, setSubmittingId] = useState(null);

  // 1. Fetch All Unassigned PENDING Parcels & Active Fleet Drivers
  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      // Fixed: Backend Route များကို /api ဖြင့် စနစ်တကျ ပြောင်းလဲပြင်ဆင်ခြင်း
      // Fixed: အွန်လိုင်းတက်နေသော DriverProfile စာရင်းကို တိုက်ရိုက်ရယူခြင်း
      const [parcelsRes, driversRes] = await Promise.all([
        api.get('/api/parcels'), 
        api.get('/api/drivers/available')    
      ]);

      const unassigned = (parcelsRes.data || []).filter(p => p.status === 'PENDING');
      
      setPendingParcels(unassigned);
      setDrivers(driversRes.data || []);
    } catch (err) {
      setError('Failed to fetch required database structures for dispatching.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 2. Map local state selection change using useCallback for reference caching
  const handleDriverSelectChange = useCallback((parcelId, driverId) => {
    setSelectedDrivers(prev => ({
      ...prev,
      [parcelId]: driverId
    }));
  }, []);
  
  // 3. Dispatch Core Engine (Fixed to match Backend Endpoint Specification)
  const handleAssignDriver = async (parcelId) => {
    const driverProfileId = selectedDrivers[parcelId];
    if (!driverProfileId) {
      alert('Please select a valid courier pilot before triggering dispatch.');
      return;
    }

    const targetParcel = pendingParcels.find(p => p.id === parcelId);
    const trackingNum = targetParcel ? targetParcel.trackingNumber : parcelId;
    const previousParcelsBackup = [...pendingParcels];

    try {
      setSubmittingId(parcelId);
      setError('');
      setSuccessMessage('');

      // Optimistic UI Update (မျက်စိရှေ့တွင် ချက်ချင်း ပျောက်သွားစေရန်)
      setPendingParcels(prev => prev.filter(p => p.id !== parcelId));

      // Fixed: Backend Specification အတိုင်း PUT /api/parcels/{parcelId}/assign/{driverProfileId} သို့ ပြောင်းလဲခြင်း
      await api.put(`/api/parcels/${parcelId}/assign/${driverProfileId}`);

      setSuccessMessage(`Parcel #${trackingNum} successfully delegated to courier dispatch.`);
      
      setTimeout(() => setSuccessMessage(''), 4000);
      
      setSelectedDrivers(prev => {
        const updated = { ...prev };
        delete updated[parcelId];
        return updated;
      });

    } catch (err) {
      // ကျရှုံးပါက မူလဒေတာကို Rollback ပြန်လုပ်ပေးခြင်း
      setPendingParcels(previousParcelsBackup);
      setError(err.response?.data?.message || 'Assignment transaction failed. Rollback initialized.');
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="space-y-6 font-sans text-left max-w-7xl mx-auto p-4">
      {/* Upper Information Board */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Order Dispatch Control</h1>
        <p className="text-sm text-gray-500 mt-0.5">စနစ်ထဲသို့ အသစ်ဝင်ရောက်လာသော ပါဆယ်လ်များကို လမ်းကြောင်းပေါ်ရှိ ယာဉ်မောင်းများနှင့် စင့်ခ်လုပ်ပေးခြင်း</p>
      </div>

      {/* Alert Notifications */}
      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl animate-fade-in">
          ✅ {successMessage}
        </div>
      )}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold rounded-xl">
          ❌ {error}
        </div>
      )}

      {/* Main Table Grid */}
      {isLoading ? (
        <div className="p-12 flex justify-center items-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 text-[11px] uppercase tracking-wider font-bold">
                  <th className="px-6 py-4">Tracking ID</th>
                  <th className="px-6 py-4">Parcel Info</th>
                  <th className="px-6 py-4">Route Info</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Assign Pilot</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                {pendingParcels.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-400 font-medium">
                      🎉 ယာဉ်မောင်းမခွဲရသေးသော ပါဆယ်လ်အမှာစာသစ်များ လက်ရှိတွင် မရှိသေးပါ။
                    </td>
                  </tr>
                ) : (
                  pendingParcels.map(parcel => (
                    <ParcelRow
                      key={parcel.id}
                      parcel={parcel}
                      drivers={drivers}
                      selectedDriverId={selectedDrivers[parcel.id]}
                      onDriverChange={handleDriverSelectChange}
                      onAssign={handleAssignDriver}
                      isSubmitting={submittingId === parcel.id}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderAssignment;