import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import api from '../../services/api';
import SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs';
import StatusBadge from '../../components/StatusBadge';
import 'leaflet/dist/leaflet.css';

// ----------------------------------------------------------------------
// Leaflet Map Marker Configuration
// ----------------------------------------------------------------------
const createIcon = (color) => new L.Icon({
  iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const icons = {
  pickup: createIcon('blue'),
  delivery: createIcon('green'),
  driver: createIcon('red')
};

// Map View Recenter Controller
const ChangeMapView = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, 13);
    }
  }, [center, map]);
  return null;
};

// ----------------------------------------------------------------------
// Main Admin Dashboard Component
// ----------------------------------------------------------------------
const AdminDashboard = () => {
  const [parcels, setParcels] = useState([]);
  const [availableDrivers, setAvailableDrivers] = useState([]);
  const [selectedParcel, setSelectedParcel] = useState(null);
  const [activeDriverLocation, setActiveDriverLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [assigningId, setAssigningId] = useState(null);

  // WebSocket Subscription References
  const stompClientRef = React.useRef(null);
  const subscriptionRef = React.useRef(null);

  // ၁။ ကနဦး API Data များ (Parcels & Available Drivers) အား ဆွဲယူခြင်း
  const fetchData = async () => {
    try {
      setLoading(true);
      const [parcelsRes, driversRes] = await Promise.all([
        api.get('/api/parcels'),
        api.get('/api/drivers/available')
      ]);
      setParcels(parcelsRes.data);
      setAvailableDrivers(driversRes.data);
    } catch (err) {
      console.error('Admin Fetch Matrix Failure:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ၂။ ရွေးချယ်လိုက်သော ပါဆယ်လ် သို့မဟုတ် လမ်းကြောင်းအလိုက် WebSocket Live GPS နားထောင်ခြင်း Logic
  useEffect(() => {
    // သီးခြား ရွေးချယ်ထားသော ပါဆယ်လ်မရှိလျှင် သို့မဟုတ် IN_TRANSIT မဟုတ်လျှင် socket မဖွင့်ပါ
    if (!selectedParcel || selectedParcel.status !== 'IN_TRANSIT') {
      setActiveDriverLocation(null);
      return;
    }

    const socket = new SockJS('http://localhost:8080/ws');
    const stompClient = Stomp.over(socket);
    stompClientRef.current = stompClient;

    const token = localStorage.getItem('token');

    stompClient.connect(
      { Authorization: token ? `Bearer ${token}` : '' },
      () => {
        console.log(`🌐 Admin subscribed to live telemetry tracking topic: /topic/track/${selectedParcel.id}`);
        
        // Backend မှ လှမ်းပစ်ပေးမည့် Location Update သို့မဟုတ် Status Update အား ဖမ်းယူခြင်း
        subscriptionRef.current = stompClient.subscribe(`/topic/track/${selectedParcel.id}`, (message) => {
          const updatedPayload = JSON.parse(message.body);
          
          // အကယ်၍ Driver ဆီမှ GPS တက်လာခဲ့လျှင် မြေပုံပေါ်တွင် real-time အစားထိုးမည်
          if (updatedPayload.latitude && updatedPayload.longitude) {
            setActiveDriverLocation([updatedPayload.latitude, updatedPayload.longitude]);
          }
          
          // အကယ်၍ ပါဆယ်လ်အခြေအနေ ပြောင်းလဲသွားပါက Master List တွင်ပါ လိုက်ပြောင်းပေးမည်
          if (updatedPayload.status) {
            setParcels(prev => prev.map(p => p.id === selectedParcel.id ? { ...p, status: updatedPayload.status } : p));
            setSelectedParcel(prev => prev && prev.id === updatedPayload.id ? { ...prev, status: updatedPayload.status } : prev);
          }
        });
      },
      (error) => console.error('Admin STOMP broker context failure:', error)
    );

    // Component Resource Cleanup
    return () => {
      if (subscriptionRef.current) subscriptionRef.current.unsubscribe();
      if (stompClientRef.current && stompClientRef.current.connected) stompClientRef.current.disconnect();
    };
  }, [selectedParcel]);

  // ၃။ ဒရိုင်ဘာအား ပါဆယ်လ်သို့ တာဝန်ပေးအပ်ခြင်း (Assign Operation)
  const handleAssignDriver = async (parcelId, driverProfileId) => {
    try {
      setAssigningId(parcelId);
      // Backend: PUT /api/parcels/{parcelId}/assign/{driverProfileId}
      const response = await api.put(`/api/parcels/${parcelId}/assign/${driverProfileId}`);
      
      // Frontend UI State အား ချက်ချင်း Update ပြုလုပ်ပေးခြင်း
      setParcels(prev => prev.map(p => p.id === parcelId ? response.data : p));
      if (selectedParcel?.id === parcelId) setSelectedParcel(response.data);
      
      // ဒရိုင်ဘာစာရင်းအား ပြန်လည် Refresh လုပ်ခြင်း
      const driversRes = await api.get('/api/drivers/available');
      setAvailableDrivers(driversRes.data);
      
      alert('ဒရိုင်ဘာအား အောင်မြင်စွာ တာဝန်ပေးအပ်ပြီးပါပြီ။');
    } catch (err) {
      console.error('Driver allocation failure:', err);
      alert('ဒရိုင်ဘာ တာဝန်ပေးအပ်မှု မအောင်မြင်ပါ။');
    } finally {
      setAssigningId(null);
    }
  };

  // စာရင်းဇယား ကတ်ပြားများအတွက် ခွဲခြမ်းစစ်ဆေးခြင်း
  const totalOrders = parcels.length;
  const pendingOrders = parcels.filter(p => p.status === 'PENDING').length;
  const inTransitOrders = parcels.filter(p => p.status === 'IN_TRANSIT').length;
  const completedOrders = parcels.filter(p => p.status === 'DELIVERED').length;

  if (loading) {
    return (
      <div className="p-12 flex justify-center items-center font-sans">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
      </div>
    );
  }

  // မြေပုံ၏ Default View ကို သတ်မှတ်ခြင်း (ရွေးချယ်ထားသော ပါဆယ်လ်ရှိက ၎င်းဆီသို့၊ မရှိက ရန်ကုန်မြို့ဆီသို့)
  const mapCenter = selectedParcel 
    ? [selectedParcel.pickupLatitude, selectedParcel.pickupLongitude]
    : [16.8409, 96.1735];

  return (
    <div className="space-y-6 font-sans text-left max-w-7xl mx-auto p-4">
      {/* Dashboard Top Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Admin Control Center</h1>
          <p className="text-sm text-gray-500 mt-0.5">စနစ်တစ်ခုလုံး၏ ပါဆယ်လ်များနှင့် အွန်လိုင်းရှိ ဒရိုင်ဘာများအား ဗဟိုမှ ထိန်းချုပ်ရာနေရာ</p>
        </div>
        <button onClick={fetchData} className="px-4 py-2 text-xs font-bold bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-700 rounded-lg transition-all">
          🔄 Refresh System Matrix
        </button>
      </div>

      {/* Analytics Counter Dashboard Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold text-gray-400 uppercase">စုစုပေါင်း ပါဆယ်လ်</span>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">{totalOrders}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm border-l-4 border-l-amber-500">
          <span className="text-xs font-bold text-amber-600 uppercase">ဒရိုင်ဘာစောင့်ဆိုင်းဆဲ</span>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">{pendingOrders}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm border-l-4 border-l-blue-500">
          <span className="text-xs font-bold text-blue-600 uppercase">လမ်းခရီးရောက်နေဆဲ</span>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">{inTransitOrders}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm border-l-4 border-l-green-500">
          <span className="text-xs font-bold text-green-600 uppercase">ပို့ဆောင်အောင်မြင်</span>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">{completedOrders}</p>
        </div>
      </div>

      {/* Split Interactive Operational Windows */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Dynamic Parcel Control List */}
        <div className="lg:col-span-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col max-h-[600px] overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50/70">
            <h3 className="text-sm font-bold text-gray-900">Consignment Manifests ({parcels.length})</h3>
          </div>
          <div className="divide-y divide-gray-100 overflow-y-auto flex-1">
            {parcels.map((parcel) => (
              <div 
                key={parcel.id}
                onClick={() => { setSelectedParcel(parcel); setActiveDriverLocation(null); }}
                className={`p-4 cursor-pointer transition-all text-xs flex flex-col space-y-2 hover:bg-amber-50/30 ${
                  selectedParcel?.id === parcel.id ? 'bg-amber-50/60 border-l-4 border-l-amber-600' : ''
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="font-mono font-bold text-amber-700">#{parcel.trackingNumber}</span>
                  <StatusBadge status={parcel.status} />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">{parcel.title}</h4>
                  <p className="text-gray-500 mt-0.5 truncate">To: {parcel.deliveryAddress}</p>
                </div>
                <div className="text-[11px] text-gray-400 flex justify-between pt-1">
                  <span>Sender: {parcel.senderName}</span>
                  <span className="text-gray-600 font-medium">
                    {parcel.driverName ? `🚴 ${parcel.driverName}` : '❌ No Driver'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Leaflet Central Fleet Map Monitoring Console */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden h-[600px] flex flex-col">
          <div className="p-4 border-b border-gray-100 bg-gray-50/70 flex justify-between items-center text-xs">
            <h3 className="font-bold text-gray-900">
              {selectedParcel ? `Monitoring: #${selectedParcel.trackingNumber}` : 'Global Fleet Live Overview'}
            </h3>
            {selectedParcel?.status === 'IN_TRANSIT' && (
              <span className="inline-flex items-center gap-1 font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-200 animate-pulse">
                STOMP REAL-TIME STREAM ACTIVE
              </span>
            )}
          </div>
          
          <div className="flex-1 relative z-10">
            <MapContainer center={mapCenter} zoom={12} className="h-full w-full">
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <ChangeMapView center={mapCenter} />

              {selectedParcel && (
                <>
                  {/* Pickup Point Anchor */}
                  <Marker position={[selectedParcel.pickupLatitude, selectedParcel.pickupLongitude]} icon={icons.pickup}>
                    <Popup><div className="font-sans text-xs font-semibold">📦 Pickup Point: {selectedParcel.pickupAddress}</div></Popup>
                  </Marker>

                  {/* Drop-off Point Anchor */}
                  <Marker position={[selectedParcel.deliveryLatitude, selectedParcel.deliveryLongitude]} icon={icons.delivery}>
                    <Popup><div className="font-sans text-xs font-semibold">🏁 Destination Drop-off: {parcel.deliveryAddress}</div></Popup>
                  </Marker>

                  {/* Live WebSocket Driver Telemetry Overlays */}
                  {activeDriverLocation ? (
                    <Marker position={activeDriverLocation} icon={icons.driver}>
                      <Popup>
                        <div className="font-sans text-xs text-center">
                          <p className="font-bold text-red-600">🚴 Live Courier Stream</p>
                          <p className="text-[10px] text-gray-500 font-mono mt-0.5">{selectedParcel.driverName}</p>
                        </div>
                      </Popup>
                    </Marker>
                  ) : (
                    // အကယ်၍ websocket telemetry packet မတက်လာသေးပါက ယာယီအဖြစ် pickup နေရာမှာပဲ ဒရိုင်ဘာကို ပြထားမည်
                    selectedParcel.status === 'IN_TRANSIT' && (
                      <Marker position={[selectedParcel.pickupLatitude, selectedParcel.pickupLongitude]} icon={icons.driver}>
                        <Popup><div className="font-sans text-xs">🚴 Driver assigned (Awaiting live telemetry sensor data)</div></Popup>
                      </Marker>
                    )
                  )}
                </>
              )}
            </MapContainer>
          </div>
        </div>
      </div>

      {/* Selected Action Panel: Driver Allocation & Dispatch Board */}
      {selectedParcel && (
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
            <h3 className="text-md font-bold text-gray-900">
              ပါဆယ်လ် စီမံခန့်ခွဲမှုဘုတ် - <span className="font-mono text-amber-600">#{selectedParcel.trackingNumber}</span>
            </h3>
            <button onClick={() => setSelectedParcel(null)} className="text-xs font-bold text-gray-400 hover:text-gray-600">✕ Close Panel</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {/* Route & Delivery Details Spec Sheet */}
            <div className="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-200">
              <h4 className="font-bold text-gray-700 text-sm">ကုန်ပစ္စည်းအချက်အလက်</h4>
              <p><b>အမည်:</b> {selectedParcel.title}</p>
              <p><b>ဖော်ပြချက်:</b> {selectedParcel.description || 'မရှိပါ'}</p>
              <p><b>ပစ္စည်းထုတ်ယူရန်လိပ်စာ:</b> {selectedParcel.pickupAddress}</p>
              <p><b>ပို့ဆောင်ရမည့်လိပ်စာ:</b> {selectedParcel.deliveryAddress}</p>
              <p><b>လက်ခံသူ ဖုန်းနံပါတ်:</b> {selectedParcel.receiverName} ({selectedParcel.receiverPhone})</p>
            </div>

            {/* Dynamic Fleet Workforce Allocation Control */}
            <div className="space-y-3">
              <h4 className="font-bold text-gray-700 text-sm">အလုပ်အပ်နှံရန် ဒရိုင်ဘာရွေးချယ်ခြင်း</h4>
              
              {selectedParcel.status !== 'PENDING' ? (
                <div className="p-4 bg-blue-50 text-blue-700 font-medium rounded-xl border border-blue-100">
                  ℹ️ ယခုပါဆယ်လ်မှာ တာဝန်ပေးအပ်ပြီးသား ဖြစ်သောကြောင့် ထပ်မံပြောင်းလဲ၍ မရနိုင်ပါ။ 
                  <p className="mt-1 font-bold">Assigned Courier: {selectedParcel.driverName || 'Unknown Agent'} ({selectedParcel.driverPhone || 'N/A'})</p>
                </div>
              ) : availableDrivers.length === 0 ? (
                <div className="p-4 bg-amber-50 text-amber-700 font-medium rounded-xl border border-amber-100">
                  ⚠️ လက်ရှိစနစ်ထဲတွင် အော်ဒါလက်ခံရန် အွန်လိုင်းတက်နေသော Available ဖြစ်သည့် ဒရိုင်ဘာမရှိသေးပါ။
                </div>
              ) : (
                <div className="border border-gray-200 rounded-xl overflow-hidden max-h-[200px] overflow-y-auto divide-y divide-gray-100">
                  {availableDrivers.map((driver) => (
                    <div key={driver.id} className="p-3 flex justify-between items-center bg-white hover:bg-gray-50">
                      <div>
                        <p className="font-bold text-gray-900">{driver.user?.name || 'Fleet Agent'}</p>
                        <p className="text-gray-400 text-[10px]">Phone: {driver.phoneNumber || 'N/A'}</p>
                      </div>
                      <button
                        disabled={assigningId === selectedParcel.id}
                        onClick={() => handleAssignDriver(selectedParcel.id, driver.id)}
                        className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] rounded-lg transition-all shadow-sm"
                      >
                        {assigningId === selectedParcel.id ? 'Assigning...' : 'Assign Driver'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;