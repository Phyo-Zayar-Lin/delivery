import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import api from '../../services/api';
import { useWebSocket } from '../../hooks/useWebSocket';
import { useGeolocation } from '../../hooks/useGeolocation';
import StatusBadge from '../../components/StatusBadge';
import 'leaflet/dist/leaflet.css';

// Leaflet Marker Icons Configuration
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

// Helper component to maintain viewport focus on active driver location updates
const MapCenterController = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
};

const DeliveryMap = () => {
  const { id } = useParams(); // URL Params မှတစ်ဆင့် Parcel ID အားရယူခြင်း
  const navigate = useNavigate();
  
  const [parcel, setParcel] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // ၁။ ကျွန်တော်တို့ရဲ့ useGeolocation Hook အား အသုံးပြု၍ Hardware GPS ဖတ်ခြင်း
  // ယာဉ်မောင်းက အွန်လိုင်းပေါ်ရောက်နေပြီး ပါဆယ်လ်အခြေအနေက IN_TRANSIT ဖြစ်နေမှသာ GPS Hardware ကို နှိုးမည်
  const shouldTrackLocation = isOnline && parcel?.status === 'IN_TRANSIT';
  const { location: geoPosition, error: geoError } = useGeolocation(shouldTrackLocation);

  // ၂။ ကျွန်တော်တို့ရဲ့ ကမ္ဘာလုံးဆိုင်ရာuseWebSocket hook အား အသုံးပြု၍ Real-time ချိတ်ဆက်ခြင်း
  const brokerTopicDestination = `/topic/track/${id}`;
  const { stompClient, isConnected: isWsConnected } = useWebSocket(brokerTopicDestination, (serverPayload) => {
    // အကယ်၍ backend သို့မဟုတ် customer ဘက်မှ တစ်ဆင့် ပါဆယ်လ်အခြေအနေ ပြောင်းလဲခဲ့လျှင် driver ဗျူးတွင်ပါ live update ဖြစ်စေရန်
    if (serverPayload.status && parcel && parcel.status !== serverPayload.status) {
      setParcel(prev => ({ ...prev, status: serverPayload.status }));
    }
  });

  // ၃။ ကနဦး ယာဉ်မောင်း Profile နှင့် ပါဆယ်လ်အချက်အလက်များကို ဆွဲယူခြင်း
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setIsLoading(true);
        const [profileRes, parcelRes] = await Promise.all([
          api.get('/drivers/profile/me'),
          api.get(`/parcels/${id}`) // မူရင်း REST route naming convention အတိုင်း ပြောင်းလဲပေးထားသည်
        ]);
        
        setDriverProfile(profileRes.data);
        setParcel(parcelRes.data);
        setIsOnline(profileRes.data.available || false);
      } catch (err) {
        console.error('Data initialization failure:', err);
        setError('အချက်အလက်များ ဆွဲယူရန် မအောင်မြင်ပါ။');
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialData();
  }, [id]);

  // ၄။ Telemetry Uplink Engine: GPS location ပြောင်းလဲတိုင်း STOMP Tunnel မှတစ်ဆင့် payload ပစ်ပေးမည့် logic
  useEffect(() => {
    if (!shouldTrackLocation || !isWsConnected || !stompClient || !geoPosition?.latitude || !driverProfile) return;

    // Backend LocationUpdateDTO Schema အတိုင်း ကွက်တိ ကိုက်ညီအောင် တည်ဆောက်ထားသော Structure
    const telemetryPayload = {
      driverId: driverProfile.id,
      parcelId: parseInt(id),
      latitude: geoPosition.latitude,
      longitude: geoPosition.longitude,
      statusDescription: `Moving en-route. Speed: ${geoPosition.speed.toFixed(1)} m/s, Heading: ${geoPosition.heading}°`
    };

    console.log('🛰️ Streaming dynamic telemetry uplink payload packet to Spring Boot:', telemetryPayload);

    // Backend TrackingWebSocketController ရှိ @MessageMapping("/driver/update-location") သို့ ထုတ်လွှင့်ခြင်း
    stompClient.publish({
      destination: '/app/driver/update-location',
      body: JSON.stringify(telemetryPayload)
    });

  }, [geoPosition, shouldTrackLocation, isWsConnected, stompClient, id, driverProfile]);

  // ယာဉ်မောင်း အလုပ်လုပ်နိုင်မှုအခြေအနေ (Online/Offline) ပြောင်းလဲမည့် ချက်နယ်လ်
  const toggleAvailability = async () => {
    try {
      const nextState = !isOnline;
      await api.put(`/drivers/availability?isAvailable=${nextState}`);
      setIsOnline(nextState);
    } catch (err) {
      console.error('Failed to change operational availability vectors:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 flex justify-center items-center font-sans">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
      </div>
    );
  }

  if (error || !parcel) {
    return (
      <div className="p-6 max-w-4xl mx-auto font-sans">
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg font-medium">⚠️ {error || 'ပါဆယ်လ်ရှာမတွေ့ပါ။'}</div>
        <button onClick={() => navigate('/driver/dashboard')} className="mt-4 text-sm font-semibold text-amber-600 hover:underline">← Dashboard သို့ ပြန်သွားရန်</button>
      </div>
    );
  }

  const pickupCoords = [parcel.pickupLatitude, parcel.pickupLongitude];
  const deliveryCoords = [parcel.deliveryLatitude, parcel.deliveryLongitude];
  
  // GPS တည်နေရာရရှိပါက ၎င်းအား မြေပုံဗဟိုပြုပြီး မရရှိသေးပါက Pickup Point ကို ယာယီဗဟိုပြုထားမည်
  const currentMapCenter = geoPosition?.latitude && geoPosition?.longitude 
    ? [geoPosition.latitude, geoPosition.longitude] 
    : pickupCoords;

  return (
    <div className="space-y-6 font-sans text-left p-4 max-w-6xl mx-auto">
      {/* Driver Control Navigation Panel */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <button onClick={() => navigate('/driver/dashboard')} className="text-xs font-bold text-gray-500 hover:text-amber-600 uppercase tracking-wider mb-1 flex items-center gap-1">
            ← Tasks Dashboard သို့ ပြန်သွားရန်
          </button>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">
            မင်္ဂလာပါ, {driverProfile?.name || 'Operator'}
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {isOnline 
              ? '🟢 စနစ်သည် အဆင်သင့်ဖြစ်နေပါပြီ။ Live GPS တည်နေရာအား ဗဟိုဆာဗာသို့ ပို့လွှတ်နေပါသည်။' 
              : '🔴 Fleet စနစ် ပိတ်ထားသည်။ အော်ဒါများ လက်ခံရန်နှင့် လမ်းကြောင်းပြသရန် Go Online ပြုလုပ်ပါ။'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <button
            onClick={toggleAvailability}
            className={`w-full md:w-auto px-6 py-2.5 rounded-xl font-bold text-sm tracking-wide shadow-sm transition-all border ${
              isOnline 
                ? 'bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100' 
                : 'bg-green-600 text-white border-green-700 hover:bg-green-700'
            }`}
          >
            {isOnline ? 'Go Offline' : 'Go Online & Broadcast'}
          </button>
        </div>
      </div>

      {/* Hardware Sensor Alerts */}
      {geoError && (
        <div className="bg-amber-50 text-amber-800 p-4 rounded-xl border border-amber-200 text-sm font-medium">
          ⚠️ <b>Hardware GPS သတိပေးချက်:</b> {geoError} (ကျေးဇူးပြု၍ Browser သို့မဟုတ် ဖုန်း၏ တည်နေရာပြစနစ်ကို စစ်ဆေးပါ)
        </div>
      )}

      {/* Main Container Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leaflet Live Map Canvas */}
        <div className="lg:col-span-2 h-[500px] bg-gray-100 rounded-xl border border-gray-200 overflow-hidden shadow-sm relative z-10">
          <MapContainer center={currentMapCenter} zoom={14} className="h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapCenterController center={currentMapCenter} />

            {/* Warehouse Pickup Point */}
            <Marker position={pickupCoords} icon={icons.pickup}>
              <Popup><div className="font-sans font-semibold text-xs">📦 Pickup Address: {parcel.pickupAddress}</div></Popup>
            </Marker>

            {/* Customer Drop-off Destination */}
            <Marker position={deliveryCoords} icon={icons.delivery}>
              <Popup><div className="font-sans font-semibold text-xs">🏁 Destination: {parcel.deliveryAddress}</div></Popup>
            </Marker>

            {/* Live Reactive Courier Anchor */}
            {geoPosition?.latitude && geoPosition?.longitude && (
              <Marker position={[geoPosition.latitude, geoPosition.longitude]} icon={icons.driver}>
                <Popup>
                  <div className="font-sans font-bold text-xs text-red-600">
                    🚴 သင်၏ လက်ရှိ တည်နေရာပြ Marker
                  </div>
                </Popup>
              </Marker>
            )}
          </MapContainer>
        </div>

        {/* Sidebar Delivery Task Sheet */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="text-md font-bold text-gray-900">ပို့ဆောင်မှု လမ်းညွှန်ချက်</h3>
              <StatusBadge status={parcel.status} />
            </div>
            
            <div className="space-y-3 text-xs">
              <div>
                <span className="block font-bold text-gray-400 uppercase tracking-wider">ပါဆယ်လ်နံပါတ်</span>
                <p className="font-mono font-bold text-sm text-amber-600 mt-0.5">#{parcel.trackingNumber}</p>
              </div>

              <div>
                <span className="block font-bold text-gray-400 uppercase tracking-wider">လက်ခံသူအမည်</span>
                <p className="font-semibold text-gray-900 text-sm mt-0.5">{parcel.receiverName}</p>
                <p className="text-gray-500 font-mono mt-0.5">{parcel.receiverPhone}</p>
              </div>

              <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-100">
                <span className="block font-bold text-blue-600 uppercase tracking-wider">ပစ္စည်းထုတ်ယူရန်နေရာ (From)</span>
                <p className="text-gray-700 mt-1 font-medium leading-relaxed">{parcel.pickupAddress}</p>
              </div>

              <div className="p-3 bg-green-50/50 rounded-lg border border-green-100">
                <span className="block font-bold text-green-600 uppercase tracking-wider">သွားရောက်ပို့ဆောင်ရန်လိပ်စာ (To)</span>
                <p className="text-gray-700 mt-1 font-medium leading-relaxed">{parcel.deliveryAddress}</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100">
            {parcel.status === 'IN_TRANSIT' && isWsConnected ? (
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-green-600 bg-green-50 py-2 rounded-lg border border-green-100 animate-pulse">
                <span>🛰️ TELEMETRY STREAM ONLINE</span>
              </div>
            ) : (
              <p className="text-xs text-gray-400 leading-relaxed text-center">
                ပါဆယ်လ်အခြေအနေ "IN_TRANSIT" ဖြစ်ပြီး "Go Online" ပြုလုပ်ထားမှသာ ဝယ်ယူသူထံသို့ တည်နေရာ လမ်းကြောင်းပြသပေးမည် ဖြစ်သည်။
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliveryMap;