import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import api from '../../services/api';
import { useWebSocket } from '../../hooks/useWebSocket';
import StatusBadge from '../../components/StatusBadge';
import 'leaflet/dist/leaflet.css';

// 🎯 Lucide Icons များကို Import လုပ်ခြင်း
import { 
  ArrowLeft, 
  Radio, 
  ClipboardList, 
  User, 
  Phone, 
  AlertTriangle,
  Loader2,
  Bike
} from 'lucide-react';

// Fix for default Leaflet marker icons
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

// 🌍 Map Viewport Controller to auto-center on Driver Movement
const MapController = ({ driverLoc, pickupLoc, deliveryLoc }) => {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 400);
    return () => clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    const bounds = [];
    if (pickupLoc && pickupLoc[0]) bounds.push(pickupLoc);
    if (deliveryLoc && deliveryLoc[0]) bounds.push(deliveryLoc);
    if (driverLoc && driverLoc[0]) bounds.push(driverLoc);

    if (bounds.length > 0) {
      try {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
      } catch (e) {
        console.error("Map bounding adjustment error:", e);
      }
    }
  }, [pickupLoc, deliveryLoc, driverLoc, map]);

  return null;
};

// 🗺️ OSRM Driving Route Drawing Component for Customer View
const RoutingMachine = ({ fromCoords, toCoords }) => {
  const [routeCoordinates, setRouteCoordinates] = useState([]);

  useEffect(() => {
    if (!fromCoords || !toCoords || !fromCoords[0] || !toCoords[0]) return;

    const url = `https://router.project-osrm.org/route/v1/driving/${fromCoords[1]},${fromCoords[0]};${toCoords[1]},${toCoords[0]}?overview=full&geometries=geojson`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (data.routes && data.routes.length > 0) {
          const coords = data.routes[0].geometry.coordinates.map((coord) => [coord[1], coord[0]]);
          setRouteCoordinates(coords);
        }
      })
      .catch((err) => console.error('Error rendering customer route vectors:', err));
  }, [fromCoords, toCoords]);

  if (routeCoordinates.length === 0) return null;

  return <Polyline positions={routeCoordinates} color="#2563eb" weight={5} opacity={0.7} dashArray="10, 10" />;
};

const LiveTrack = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  
  const [parcel, setParcel] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // 1. Fetch initial parcel details and driver's snapshot position
  useEffect(() => {
    let isMounted = true;
    const fetchParcelDetails = async () => {
      try {
        setIsLoading(true);
        setError('');
        
        const response = await api.get(`/parcels/public/track/${orderId}`);
        
        if (isMounted && response.data) {
          setParcel(response.data);
          
          const driverLat = response.data.driverLatitude;
          const driverLng = response.data.driverLongitude;
          if (driverLat !== undefined && driverLat !== null && driverLng !== undefined && driverLng !== null) {
            const lat = parseFloat(driverLat);
            const lng = parseFloat(driverLng);
            if (!isNaN(lat) && !isNaN(lng)) {
              console.log("📍 Initial Driver Location Located:", [lat, lng]);
              setDriverLocation([lat, lng]);
            }
          }
        }
      } catch (err) {
        console.error("API Fetch Error:", err);
        if (isMounted) setError('Could not pull tracking information.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    
    if (orderId) {
      fetchParcelDetails();
    }
    return () => { isMounted = false; };
  }, [orderId]);

  // =========================================================================
  // ✅ 2. Real-Time Dynamic STOMP Subscriber Pipe (MATCHED WITH BACKEND)
  // =========================================================================
  const driverUsername = parcel?.driverProfile?.user?.username;
  const brokerTopicDestination = driverUsername ? `/topic/driver-location/${driverUsername}` : null;
  
  const { isConnected } = useWebSocket(brokerTopicDestination, (locationData) => {
    if (locationData && locationData.latitude !== undefined && locationData.longitude !== undefined) {
      console.log('🛰️ Telemetry Frame Captured in Customer View:', locationData);
      const lat = parseFloat(locationData.latitude);
      const lng = parseFloat(locationData.longitude);
      if (!isNaN(lat) && !isNaN(lng)) {
        setDriverLocation([lat, lng]); 
      }
    }
    
    if (locationData && locationData.status && parcel && parcel.status !== locationData.status) {
      setParcel(prev => prev ? { ...prev, status: locationData.status } : null);
    }
  });

  if (isLoading) {
    return (
      <div className="p-12 flex justify-center items-center bg-slate-50 min-h-screen font-sans">
        <div className="flex flex-col items-center gap-3">
          {/* 🔄 Lucide Loader Icon */}
          <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
          <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Syncing Telemetry...</p>
        </div>
      </div>
    );
  }

  if (error || !parcel) {
    return (
      <div className="p-6 max-w-4xl mx-auto font-sans text-left mt-10">
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl font-medium shadow-sm flex items-center gap-2">
          {/* ⚠️ Lucide Alert Icon */}
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{error || 'Active package record context missing.'}</span>
        </div>
        <button 
          onClick={() => navigate('/customer/orders')} 
          className="mt-4 text-sm font-bold text-amber-600 hover:text-amber-700 transition flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Orders List
        </button>
      </div>
    );
  }

  const pickupCoords = [parseFloat(parcel.pickupLatitude), parseFloat(parcel.pickupLongitude)];
  const deliveryCoords = [parseFloat(parcel.deliveryLatitude), parseFloat(parcel.deliveryLongitude)];

  return (
    <div className="max-w-6xl mx-auto space-y-6 font-sans text-left px-4 py-6">
      {/* Top Header Panel */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <button 
            onClick={() => navigate('/customer/orders')} 
            className="text-xs font-bold text-gray-400 hover:text-amber-600 uppercase tracking-wider mb-1 flex items-center gap-1 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Return to History
          </button>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">
            Tracking ID <span className="font-mono text-amber-600">#{parcel.trackingNumber || 'N/A'}</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Item: {parcel.title}</p>
        </div>
        
        <div className="flex items-center gap-4 bg-gray-50 px-4 py-2 rounded-lg border border-gray-100">
          <div className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-400'}`} />
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Stream: {isConnected ? 'LIVE' : 'OFFLINE'}</span>
          </div>
          <div className="h-4 w-[1px] bg-gray-200" />
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Status:</span>
            <StatusBadge status={parcel.status} />
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leaflet Live Map Box */}
        <div className="lg:col-span-2 h-[450px] bg-slate-100 rounded-xl border border-gray-200 overflow-hidden shadow-sm z-10 relative">
          <MapContainer center={pickupCoords} zoom={13} className="h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapController driverLoc={driverLocation} pickupLoc={pickupCoords} deliveryLoc={deliveryCoords} />
            
            {/* Draws route line from current driver position to customer destination */}
            {driverLocation && (
              <RoutingMachine fromCoords={driverLocation} toCoords={deliveryCoords} />
            )}

            <Marker position={pickupCoords} icon={icons.pickup}>
              <Popup><div className="font-sans font-semibold text-xs">📍 Pickup Address</div></Popup>
            </Marker>

            <Marker position={deliveryCoords} icon={icons.delivery}>
              <Popup><div className="font-sans font-semibold text-xs">📍Drop-off Destination</div></Popup>
            </Marker>

            {/* Live Driver Position Tracking Marker */}
            {driverLocation && driverLocation[0] && !isNaN(driverLocation[0]) && (
              <Marker position={driverLocation} icon={icons.driver}>
                <Popup>
                  <div className="font-sans font-semibold text-xs text-rose-600 font-mono flex items-center gap-1.5">
                    <Bike className="w-4 h-4 text-rose-500 animate-bounce" /> 
                    <span>Active Courier Pipeline</span>
                  </div>
                </Popup>
              </Marker>
            )}
          </MapContainer>
        </div>

        {/* Info Right Sidebar */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-5">
            <h3 className="text-xs font-bold text-gray-900 border-b border-gray-100 pb-3 uppercase tracking-wider flex items-center gap-1.5">
              {/* 📋 Lucide Clipboard List Icon */}
              <ClipboardList className="w-4 h-4 text-slate-500" />
              Order Information
            </h3>
            
            <div className="space-y-3.5 text-xs">
              <div>
                <span className="block font-bold text-gray-400 uppercase tracking-wider text-[10px]">Receiver Details</span>
                <p className="font-semibold text-gray-800 mt-0.5">{parcel.receiverName || 'N/A'}</p>
                <p className="text-[11px] text-gray-500 font-mono mt-0.5">{parcel.receiverPhone || ''}</p>
              </div>

              <div>
                <span className="block font-bold text-gray-400 uppercase tracking-wider text-[10px]">Pickup Source Address</span>
                <p className="text-gray-700 mt-0.5 leading-relaxed font-medium">{parcel.pickupAddress || 'Unassigned warehouse'}</p>
              </div>

              <div>
                <span className="block font-bold text-gray-400 uppercase tracking-wider text-[10px]">Delivery Drop Address</span>
                <p className="text-gray-700 mt-0.5 leading-relaxed font-medium">{parcel.deliveryAddress || 'Unassigned endpoint'}</p>
              </div>
            </div>
          </div>
          
          {/* Driver Details Card Layout */}
          <div className="border-t border-gray-100 pt-4 mt-4 text-xs">
            <span className="block font-bold text-gray-400 uppercase tracking-wider mb-2 text-[10px]">
              Driver Details
            </span>
            {parcel?.driverName ? (
              <div className="p-3 bg-amber-50 rounded-lg border border-amber-100 space-y-2">
                <div className="flex items-center gap-2 text-gray-900 font-semibold text-sm">
                  {/* 👤 Lucide User Icon */}
                  <User className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{parcel.driverName}</span>
                </div>
                
                <div className="flex items-center gap-2 text-amber-600 font-mono text-xs">
                  {/* 📞 Lucide Phone Icon */}
                  <Phone className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="hover:underline cursor-pointer">{parcel.driverPhone || 'ဖုန်းနံပါတ် မရှိပါ'}</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 p-3 bg-rose-50 text-rose-600 font-medium border border-rose-100 rounded-lg animate-pulse text-xs">
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>No Assign yet</span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-gray-100">
            {parcel.status === 'IN_TRANSIT' ? (
              <div className="flex items-center gap-2 text-[11px] text-green-700 bg-green-50 px-3 py-2 border border-green-200 rounded-lg font-semibold animate-pulse">
                {/* 📡 Lucide Radio Broadcast Icon */}
                <Radio className="w-3.5 h-3.5 text-green-600 animate-pulse" />
                GPS Telemetry Stream Active...
              </div>
            ) : (
              <div className="text-[11px] text-gray-400 bg-gray-50 p-2.5 rounded-lg text-center font-medium border border-dashed">
                Pipeline streams fire up as soon as status flips to transit.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveTrack;