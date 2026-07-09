import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

const DriverManagement = () => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, AVAILABLE, OFFLINE
  const [typeFilter, setTypeFilter] = useState('ALL'); // ALL, MOTORCYCLE, VAN, TRUCK
  const [searchTerm, setSearchTerm] = useState('');

  // ၁။ Drivers စာရင်းအား Backend မှ ဆွဲယူခြင်း
  const fetchDrivers = async () => {
    try {
      setLoading(true);
      setError('');
      
      // ပထမဦးစွာ အွန်လိုင်းဖြစ်နေသော အဆင်သင့်ယာဉ်မောင်းများကို ရယူသည်
      const availableRes = await api.get('/api/drivers/available');
      let fetchedDrivers = [...availableRes.data];

      try {
        // စနစ်တစ်ခုလုံးစာရင်းအတွက် /api/drivers သို့မဟုတ် /api/admin/drivers ရှိပါက ထပ်မံရယူသည်
        const allDriversRes = await api.get('/api/drivers');
        if (allDriversRes.data && Array.isArray(allDriversRes.data)) {
          fetchedDrivers = allDriversRes.data;
        }
      } catch (e) {
        console.warn("All-drivers route not built yet, using active list fallback.");
      }

      setDrivers(fetchedDrivers);
    } catch (err) {
      console.error('Error fetching fleet metadata:', err);
      setError('ယာဉ်မောင်း အင်အားစု အချက်အလက်များ ဆွဲယူရန် ပျက်ကွက်ခဲ့ပါသည်။');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  // ၂။ Availability Status အား Admin မှ တိုက်ရိုက် ပြောင်းလဲပေးခြင်း
  const handleToggleAvailability = async (username, currentStatus) => {
    try {
      // DriverService.updateAvailability specification အတိုင်း PUT/POST စနစ်ဖြင့် တောင်းဆိုခြင်း
      await api.put(`/api/drivers/${username}/availability`, null, {
        params: { isAvailable: !currentStatus }
      });
      
      // UI အား Real-time state update ပြုလုပ်ခြင်း
      setDrivers(prev => prev.map(d => 
        d.user?.username === username ? { ...d, available: !currentStatus } : d
      ));
      
      alert(`@${username} ၏ တာဝန်ထမ်းဆောင်မှု အခြေအနေကို ပြောင်းလဲပြီးပါပြီ။`);
    } catch (err) {
      console.error('Failed to change status:', err);
      alert('အခြေအနေ ပြောင်းလဲရန် ကြိုးပမ်းမှု မအောင်မြင်ပါ။');
    }
  };

  // ၃။ ကိန်းဂဏန်း Metrics များ တွက်ချက်ခြင်း
  const totalCount = drivers.length;
  const availableCount = drivers.filter(d => d.available).length;
  const motorcycleCount = drivers.filter(d => d.vehicleType === 'MOTORCYCLE').length;
  const commercialCount = drivers.filter(d => d.vehicleType === 'VAN' || d.vehicleType === 'TRUCK').length;

  // ၄။ Client-side Filtering & Search Logic
  const filteredDrivers = drivers.filter(driver => {
    // Availability Filter
    const matchesStatus = 
      statusFilter === 'ALL' || 
      (statusFilter === 'AVAILABLE' && driver.available) || 
      (statusFilter === 'OFFLINE' && !driver.available);

    // Vehicle Type Filter
    const matchesType = typeFilter === 'ALL' || driver.vehicleType === typeFilter;

    // Search Query (အမည်၊ ယာဉ်အမှတ်၊ Username)
    const nameQuery = driver.user?.fullName || '';
    const usernameQuery = driver.user?.username || '';
    const plateQuery = driver.vehicleNumber || '';
    const matchesSearch = 
      nameQuery.toLowerCase().includes(searchTerm.toLowerCase()) ||
      usernameQuery.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plateQuery.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesStatus && matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6 font-sans text-left max-w-7xl mx-auto p-4">
      
      {/* Header Panel */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Fleet & Driver Management</h1>
        <p className="text-sm text-gray-500 mt-0.5">ပို့ဆောင်ရေး ယာဉ်မောင်းများ၏ အခြေအနေ၊ ယာဉ်အချက်အလက်များနှင့် GPS တည်နေရာများကို စောင့်ကြည့်ခြင်း</p>
      </div>

      {/* Fleet Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-gray-400 font-bold text-[10px] uppercase">Total Fleet Size</div>
          <div className="text-3xl font-extrabold text-gray-900 mt-1">{totalCount} <span className="text-xs font-normal text-gray-400">ဦး</span></div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm border-l-4 border-l-green-500">
          <div className="text-green-600 font-bold text-[10px] uppercase">Active / Available</div>
          <div className="text-3xl font-extrabold text-green-600 mt-1">{availableCount} <span className="text-xs font-normal text-gray-400">ဦး</span></div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm border-l-4 border-l-amber-500">
          <div className="text-amber-600 font-bold text-[10px] uppercase">Motorbikes</div>
          <div className="text-3xl font-extrabold text-amber-600 mt-1">{motorcycleCount} <span className="text-xs font-normal text-gray-400">စီး</span></div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm border-l-4 border-l-blue-500">
          <div className="text-blue-600 font-bold text-[10px] uppercase">Vans & Trucks</div>
          <div className="text-3xl font-extrabold text-blue-600 mt-1">{commercialCount} <span className="text-xs font-normal text-gray-400">စီး</span></div>
        </div>
      </div>

      {/* Filters & Control Grid */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col xl:flex-row gap-4 items-center justify-between">
        <div className="w-full xl:w-1/3">
          <input
            type="text"
            placeholder="ယာဉ်မောင်းအမည် သို့မဟုတ် ယာဉ်အမှတ်ဖြင့် ရှာဖွေရန်..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-200 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-gray-50/50"
          />
        </div>

        <div className="flex flex-wrap gap-4 w-full xl:w-auto">
          {/* Availability Filtering Block */}
          <div className="flex bg-gray-100 p-1 rounded-lg text-[11px] font-bold">
            <button onClick={() => setStatusFilter('ALL')} className={`px-3 py-1 rounded-md transition-all ${statusFilter === 'ALL' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}>All Status</button>
            <button onClick={() => setStatusFilter('AVAILABLE')} className={`px-3 py-1 rounded-md transition-all ${statusFilter === 'AVAILABLE' ? 'bg-white shadow-sm text-green-600' : 'text-gray-500'}`}>Available Only</button>
            <button onClick={() => setStatusFilter('OFFLINE')} className={`px-3 py-1 rounded-md transition-all ${statusFilter === 'OFFLINE' ? 'bg-white shadow-sm text-red-600' : 'text-gray-500'}`}>Offline</button>
          </div>

          {/* Vehicle Type Filtering Block */}
          <div className="flex bg-gray-100 p-1 rounded-lg text-[11px] font-bold">
            <button onClick={() => setTypeFilter('ALL')} className={`px-3 py-1 rounded-md transition-all ${typeFilter === 'ALL' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}>All Vehicles</button>
            <button onClick={() => setTypeFilter('MOTORCYCLE')} className={`px-3 py-1 rounded-md transition-all ${typeFilter === 'MOTORCYCLE' ? 'bg-white shadow-sm text-amber-600' : 'text-gray-500'}`}>Motorcycle</button>
            <button onClick={() => setTypeFilter('VAN')} className={`px-3 py-1 rounded-md transition-all ${typeFilter === 'VAN' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}>Van</button>
            <button onClick={() => setTypeFilter('TRUCK')} className={`px-3 py-1 rounded-md transition-all ${typeFilter === 'TRUCK' ? 'bg-white shadow-sm text-purple-600' : 'text-gray-500'}`}>Truck</button>
          </div>
        </div>
      </div>

      {/* Main Table Content */}
      {loading ? (
        <div className="p-12 flex justify-center items-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 text-xs font-semibold">{error}</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 text-[11px] uppercase tracking-wider font-bold">
                  <th className="p-4">Driver Details</th>
                  <th className="p-4">Vehicle Specs</th>
                  <th className="p-4">Live GPS Snapshot</th>
                  <th className="p-4">Availability</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                {filteredDrivers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-gray-400 font-medium">သတ်မှတ်ချက်များနှင့် ကိုက်ညီသော ယာဉ်မောင်းမရှိပါ။</td>
                  </tr>
                ) : (
                  filteredDrivers.map((driver) => (
                    <tr key={driver.id} className="hover:bg-gray-50/50 transition-colors">
                      {/* Driver Personal Metadata */}
                      <td className="p-4">
                        <div className="font-bold text-gray-900 text-sm">{driver.user?.fullName || 'Unknown Driver'}</div>
                        <div className="text-gray-400 font-mono text-[11px] mt-0.5">@{driver.user?.username || 'no_identity'}</div>
                      </td>
                      
                      {/* Fleet / Vehicle Specifications */}
                      <td className="p-4">
                        <div className="font-semibold text-gray-800">{driver.vehicleNumber || 'N/A'}</div>
                        <div className="mt-0.5">
                          <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                            driver.vehicleType === 'MOTORCYCLE' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                            driver.vehicleType === 'VAN' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                            'bg-purple-50 text-purple-700 border border-purple-100'
                          }`}>
                            {driver.vehicleType}
                          </span>
                        </div>
                      </td>

                      {/* Live Telemetry Coordinates */}
                      <td className="p-4 font-mono text-gray-500">
                        {driver.currentLatitude && driver.currentLongitude ? (
                          <div className="flex flex-col">
                            <span className="text-gray-700 font-semibold">Lat: {driver.currentLatitude.toFixed(5)}</span>
                            <span>Lng: {driver.currentLongitude.toFixed(5)}</span>
                          </div>
                        ) : (
                          <span className="text-gray-300 italic">No GPS Stream</span>
                        )}
                      </td>

                      {/* Fleet Ready Status Badge */}
                      <td className="p-4">
                        <StatusBadge status={driver.available ? 'AVAILABLE' : 'OFFLINE'} />
                      </td>

                      {/* Dispatch Controls */}
                      <td className="p-4 text-center">
                        {driver.user?.username ? (
                          <button
                            onClick={() => handleToggleAvailability(driver.user.username, driver.available)}
                            className={`px-3 py-1.5 font-bold text-[11px] rounded-lg border transition-all ${
                              driver.available
                                ? 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100'
                                : 'bg-green-50 border-green-200 text-green-600 hover:bg-green-100'
                            }`}
                          >
                            {driver.available ? '🛑 Step Offline' : '⚡ Go Online'}
                          </button>
                        ) : (
                          <span className="text-gray-300 italic">No Action</span>
                        )}
                      </td>
                    </tr>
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

export default DriverManagement;