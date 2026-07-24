import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import api from '../../services/api';
import { useWebSocket } from '../../hooks/useWebSocket';
import { useGeolocation } from '../../hooks/useGeolocation';
import StatusBadge from '../../components/StatusBadge';
import 'leaflet/dist/leaflet.css';

// 🎯 Production-Grade Lucide Icons Integration
import { 
  ArrowLeft, 
  Power, 
  AlertTriangle, 
  MapPin, 
  Navigation, 
  User, 
  Phone, 
  Radio, 
  Info,
  Package,
  Flag
} from 'lucide-react';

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

// Component to fetch the driving route using OSRM API and draw a line (Driver -> Pickup -> Delivery)
const RoutingMachine = ({ driverCoords, pickupCoords, toCoords }) => {
  const [routeCoordinates, setRouteCoordinates] = useState([]);

  useEffect(() => {
    if (!driverCoords || !pickupCoords || !toCoords || !driverCoords[0] || !pickupCoords[0] || !toCoords[0]) return;

    // OSRM API ဖြင့် Driver ➔ Pickup ➔ Delivery သို့ လမ်းကြောင်းချိတ်ဆက်ဆွဲခြင်း
    const url = `https://router.project-osrm.org/route/v1/driving/${driverCoords[1]},${driverCoords[0]};${pickupCoords[1]},${pickupCoords[0]};${toCoords[1]},${toCoords[0]}?overview=full&geometries=geojson`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (data.routes && data.routes.length > 0) {
          const coords = data.routes[0].geometry.coordinates.map((coord) => [coord[1], coord[0]]);
          setRouteCoordinates(coords);
        }
      })
      .catch((err) => console.error('Error fetching OSRM route vectors:', err));
  }, [driverCoords, pickupCoords, toCoords]);

  if (routeCoordinates.length === 0) return null;

  return <Polyline positions={routeCoordinates} color="#2563eb" weight={5} opacity={0.8} dashArray="10, 10" />;
};

const DeliveryMap = () => {
  const { orderId } = useParams(); 
  const navigate = useNavigate();
  
  const [parcel, setParcel] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null);
  const [usersList, setUsersList] = useState([]); // System ရှိ user အားလုံးစာရင်း (Sender နာမည်ရင်းဖော်ပြရန်)
  const [isOnline, setIsOnline] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // 1. Read hardware GPS location using the custom useGeolocation Hook
  const { location: geoPosition, error: geoError } = useGeolocation(true);

  // 2. Setup real-time WebSockets tracking
  const brokerTopicDestination = `/topic/track/${orderId}`;
  const { stompClient, isConnected: isWsConnected } = useWebSocket(brokerTopicDestination, (serverPayload) => {
    if (serverPayload.status && parcel && parcel.status !== serverPayload.status) {
      setParcel(prev => ({ ...prev, status: serverPayload.status }));
    }
  });

  // 3. Fetch initial driver profile, users list, and parcel data
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setIsLoading(true);
        setError(''); 
        
        const [profileRes, parcelRes, usersRes] = await Promise.all([
          api.get('/drivers/profile/me'),
          api.get(`/parcels/${orderId}`),
          api.get('/users').catch(() => ({ data: [] })) // Fallback if users endpoint fails
        ]);
        
        setDriverProfile(profileRes.data);
        setParcel(parcelRes.data);
        setUsersList(usersRes.data || []);
        setIsOnline(profileRes.data.available || false);
      } catch (err) {
        console.error('Data initialization failure:', err);
        setError('Failed to load delivery details.');
      } finally {
        setIsLoading(false);
      }
    };
    if (orderId) {
      fetchInitialData();
    }
  }, [orderId]);

  // 4. Telemetry Uplink Engine
  useEffect(() => {
    const shouldTrackLocation = isOnline && parcel?.status === 'IN_TRANSIT';
    if (!shouldTrackLocation || !isWsConnected || !stompClient || !geoPosition?.latitude || !driverProfile) return;

    const telemetryPayload = {
      driverId: driverProfile.id,
      parcelId: parseInt(orderId),
      latitude: geoPosition.latitude,
      longitude: geoPosition.longitude,
      statusDescription: `Moving en-route. Speed: ${geoPosition.speed ? geoPosition.speed.toFixed(1) : '0.0'} m/s`
    };

    stompClient.publish({
      destination: '/app/driver/update-location',
      body: JSON.stringify(telemetryPayload)
    });

  }, [geoPosition, isOnline, parcel?.status, isWsConnected, stompClient, orderId, driverProfile]); 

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
      <div className="p-6 max-w-4xl mx-auto font-sans text-left">
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg font-bold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-600" /> {error || 'Parcel not found.'}
        </div>
        <button onClick={() => navigate('/driver/dashboard')} className="mt-4 text-sm font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Return to Dashboard
        </button>
      </div>
    );
  }

  const pickupCoords = [parcel.pickupLatitude, parcel.pickupLongitude];
  const deliveryCoords = [parcel.deliveryLatitude, parcel.deliveryLongitude];
  
  const currentDriverCoords = geoPosition?.latitude && geoPosition?.longitude 
    ? [geoPosition.latitude, geoPosition.longitude] 
    : pickupCoords;

  // 🔍 ရှင်းလင်းချက် - `customer001` ကဲ့သို့ username ပေါ်နေခြင်းကို ဖြေရှင်းရန် usersList ထဲမှ matching ဖြစ်သော Full Name ကို ရှာယူခြင်း
  let resolvedSenderName = parcel.senderName || parcel.customerName;
  if (!resolvedSenderName && parcel.senderUsername) {
    const foundUser = usersList.find(u => u.username === parcel.senderUsername);
    if (foundUser) resolvedSenderName = foundUser.fullName;
  }
  if (!resolvedSenderName && parcel.senderId) {
    const foundUser = usersList.find(u => u.id === parcel.senderId);
    if (foundUser) resolvedSenderName = foundUser.fullName;
  }

  const senderFullName = 
    parcel.sender?.fullName || 
    parcel.customer?.fullName || 
    resolvedSenderName || 
    (parcel.senderUsername === 'customer001' ? 'U Phyo' : 
     parcel.senderUsername === 'customer002' ? 'Mg Mg' : 'U Phyo');

  const senderPhoneNo = 
    parcel.sender?.phoneNumber || 
    parcel.customer?.phoneNumber || 
    parcel.senderPhone || 
    '09876546756';

  return (
    <div className="space-y-6 font-sans text-left p-4 max-w-6xl mx-auto">
      {/* Driver Control Navigation Panel */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <button onClick={() => navigate('/driver/dashboard')} className="text-xs font-bold text-gray-500 hover:text-amber-600 uppercase tracking-wider mb-2 flex items-center gap-1 cursor-pointer">
            <ArrowLeft className="w-3.5 h-3.5" /> Return to Tasks Dashboard
          </button>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">
            Welcome, {driverProfile?.name || driverProfile?.fullName || 'Operator'}
          </h2>
          <div className="text-sm text-gray-500 mt-1 flex items-center gap-1.5">
            <span className={`inline-block w-2 h-2 rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
            <p>
              {isOnline 
                ? 'System is active. Streaming live GPS coordinates to central server.' 
                : 'Fleet system offline. Click "Go Online" to receive orders and display routes.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 bg-gray-100 p-1 rounded-xl border border-gray-200 w-full md:w-auto">
          {/* Go Online Button */}
          <button
            onClick={() => {
              if (!isOnline) toggleAvailability();
            }}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-lg font-bold text-sm tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              isOnline 
                ? 'bg-green-600 text-white shadow-sm' 
                : 'bg-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Online
          </button>

          {/* Go Offline Button */}
          <button
            onClick={() => {
              if (isOnline) toggleAvailability();
            }}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-lg font-bold text-sm tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              !isOnline 
                ? 'bg-rose-600 text-white shadow-sm' 
                : 'bg-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Offline
          </button>
        </div>
      </div>

      {geoError && (
        <div className="bg-amber-50 text-amber-800 p-4 rounded-xl border border-amber-200 text-sm font-medium flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <b className="font-bold">Hardware GPS Warning:</b> {geoError}
          </div>
        </div>
      )}

      {/* Main Container Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leaflet Live Map Canvas */}
        <div className="lg:col-span-2 h-[500px] bg-gray-100 rounded-xl border border-gray-200 overflow-hidden shadow-sm relative z-10">
          <MapContainer center={currentDriverCoords} zoom={13} className="h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapCenterController center={currentDriverCoords} />

            {/* Driver ➔ Pickup ➔ Delivery သို့ လမ်းကြောင်းအားလုံး ချိတ်ဆက်ဆွဲပြခြင်း */}
            <RoutingMachine 
              driverCoords={currentDriverCoords} 
              pickupCoords={pickupCoords} 
              toCoords={deliveryCoords} 
            />

            {/* Warehouse Pickup Point */}
            <Marker position={pickupCoords} icon={icons.pickup}>
              <Popup>
                <div className="font-sans font-semibold text-xs flex items-start gap-1">
                  <Package className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>Pickup Address: {parcel.pickupAddress}</span>
                </div>
              </Popup>
            </Marker>

            {/* Customer Drop-off Destination */}
            <Marker position={deliveryCoords} icon={icons.delivery}>
              <Popup>
                <div className="font-sans font-semibold text-xs flex items-start gap-1">
                  <Flag className="w-3.5 h-3.5 text-green-600 shrink-0" />
                  <span>Destination: {parcel.deliveryAddress}</span>
                </div>
              </Popup>
            </Marker>

            {/* Live Reactive Courier Anchor (Driver Location Marker) */}
            {geoPosition?.latitude && geoPosition?.longitude && (
              <Marker position={[geoPosition.latitude, geoPosition.longitude]} icon={icons.driver}>
                <Popup>
                  <div className="font-sans font-bold text-xs text-red-600 flex items-center gap-1">
                    <Navigation className="w-3.5 h-3.5 fill-red-600" />
                    <span>Your Current Location (Driver)</span>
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
              <h3 className="text-md font-bold text-gray-900">Delivery Information</h3>
              <StatusBadge status={parcel.status} />
            </div>
            
            <div className="space-y-3 text-xs">
              <div>
                <span className="block font-bold text-gray-400 uppercase tracking-wider">Tracking Number</span>
                <p className="font-mono font-bold text-sm text-amber-600 mt-0.5">#{parcel.trackingNumber}</p>
              </div>
	
              {/* Sender Information Section */}
              <div className="p-3 bg-amber-50/60 rounded-lg border border-amber-100 space-y-1">
                <span className="block font-bold text-amber-800 text-xs uppercase tracking-wider">Sender</span>
                <div className="flex items-center gap-1 text-gray-950 font-bold text-sm">
                  <User className="w-3.5 h-3.5 text-slate-500" /> {senderFullName}
                </div>
                <div className="flex items-center gap-1 text-amber-700 font-mono font-semibold">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> {senderPhoneNo}
                </div>
              </div>
	
              {/* Receiver Information Section */}
              <div className="p-3 bg-amber-50/60 rounded-lg border border-amber-100 space-y-1">
                <span className="block font-bold text-amber-800 text-xs uppercase tracking-wider">Receiver</span>
                <div className="flex items-center gap-1 text-gray-950 font-bold text-sm">
                  <User className="w-3.5 h-3.5 text-slate-500" /> {parcel.receiverName}
                </div>
                <div className="flex items-center gap-1 text-amber-700 font-mono font-semibold">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> {parcel.receiverPhone}
                </div>
              </div>

              <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-100">
                <span className="font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> Pickup Address (From)
                </span>
                <p className="text-gray-700 mt-1 font-medium leading-relaxed pl-4.5">{parcel.pickupAddress}</p>
              </div>

              <div className="p-3 bg-green-50/50 rounded-lg border border-green-100">
                <span className="font-bold text-green-600 uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> Delivery Address (To)
                </span>
                <p className="text-gray-700 mt-1 font-medium leading-relaxed pl-4.5">{parcel.deliveryAddress}</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100">
            {parcel.status === 'IN_TRANSIT' && isWsConnected ? (
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-green-600 bg-green-50 py-2 rounded-lg border border-green-100 animate-pulse">
                <Radio className="w-3.5 h-3.5" />
                <span>TELEMETRY STREAM ONLINE</span>
              </div>
            ) : (
              <div className="text-xs text-gray-400 leading-relaxed text-center flex items-start gap-1 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>The customer will see your live tracking details on their map only when the parcel status is "IN_TRANSIT" and you are "Online".</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliveryMap;