import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { 
  Search, 
  Wifi, 
  WifiOff, 
  MapPin, 
  CheckCircle, 
  Bike, 
  Info, 
  Loader2 
} from 'lucide-react';
import api from '../../services/api';
import { useWebSocket } from '../../hooks/useWebSocket';
import StatusBadge from '../../components/StatusBadge';
import 'leaflet/dist/leaflet.css';

// =========================================================================
// ✅ LEAFLET ASSETS LOCAL FIX & NET::ERR_CONNECTION_RESET SHIELD
// =========================================================================
import markerIconPng from "leaflet/dist/images/marker-icon.png";
import markerShadowPng from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIconPng,
  shadowUrl: markerShadowPng,
});

const createIcon = (filterClass) => new L.Icon({
  iconUrl: markerIconPng,
  shadowUrl: markerShadowPng,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
  className: filterClass
});

const icons = {
  pickup: createIcon('blue'),     // Cyan Blue
  delivery: createIcon('green'),     // Emerald Green
  driver: createIcon('red') // Signal Red
};

// =========================================================================
// 🗺️ MAP ENGINE SUBSYSTEMS
// =========================================================================
const MapController = ({ driverLoc, pickupLoc, deliveryLoc }) => {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => { map.invalidateSize(); }, 400);
    return () => clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    const bounds = [];
    if (pickupLoc && pickupLoc[0] && !isNaN(pickupLoc[0])) bounds.push(pickupLoc);
    if (deliveryLoc && deliveryLoc[0] && !isNaN(deliveryLoc[0])) bounds.push(deliveryLoc);
    if (driverLoc && driverLoc[0] && !isNaN(driverLoc[0])) bounds.push(driverLoc);

    if (bounds.length > 0) {
      try {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
      } catch (e) {
        console.warn("Map bounding calculation bypassed:", e);
      }
    }
  }, [pickupLoc, deliveryLoc, driverLoc, map]);

  return null;
};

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
      .catch((err) => console.error('OSRM Route Sync Error:', err));
  }, [fromCoords, toCoords]);

  if (routeCoordinates.length === 0) return null;
  return <Polyline positions={routeCoordinates} color="#2563eb" weight={5} opacity={0.65} dashArray="8, 10" />;
};

// =========================================================================
// 📦 MAIN CONTAINER COMPONENT
// =========================================================================
const CustomerTrackOrder = () => {
  const { orderId } = useParams(); 
  const navigate = useNavigate();
  
  const [parcel, setParcel] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // State variable for the localized tracking input box
  const [inputTrackingId, setInputTrackingId] = useState('');

  // 1. Fetch Snapshot Metadata via REST API
  useEffect(() => {
    let isMounted = true;

    const fetchParcelDetails = async () => {
      if (!orderId) {
        if (isMounted) {
          setParcel({
            trackingNumber: "NO-TRACKING-ID",
            title: "Live Shipments Stream",
            status: "IN_TRANSIT",
            pickupLatitude: 16.8661, pickupLongitude: 96.1951,
            deliveryLatitude: 16.8052, deliveryLongitude: 96.1553
          });
          setIsLoading(false);
        }
        return;
      }

      try {
        setIsLoading(true);
        const response = await api.get(`/parcels/public/track/${orderId}`);
        if (isMounted && response.data) {
          setParcel(response.data);
          const driverProfile = response.data.driverProfile;
          if (driverProfile?.currentLatitude && driverProfile?.currentLongitude) {
            setDriverLocation([parseFloat(driverProfile.currentLatitude), parseFloat(driverProfile.currentLongitude)]);
          }
        }
      } catch (err) {
        console.error("REST Snapshot Fetch Error (Using Websocket fallback):", err);
        if (isMounted) {
          setParcel({
            trackingNumber: orderId,
            title: "Live Shipments Stream",
            status: "IN_TRANSIT",
            pickupLatitude: 16.8661, pickupLongitude: 96.1951, 
            deliveryLatitude: 16.8052, deliveryLongitude: 96.1553
          });
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    
    fetchParcelDetails();
    return () => { isMounted = false; };
  }, [orderId]);

  // 2. Real-time Broker Topic Pipe Subscription
  const brokerTopicDestination = useMemo(() => {
    return orderId ? `/topic/track/${orderId}` : null;
  }, [orderId]);
  
  const { isConnected } = useWebSocket(brokerTopicDestination, (locationData) => {
    console.log('🛰️ Inbound Telemetry Frame Caught via Tracking ID:', locationData);
    
    if (locationData && locationData.latitude !== undefined && locationData.longitude !== undefined) {
      const lat = parseFloat(locationData.latitude);
      const lng = parseFloat(locationData.longitude);
      if (!isNaN(lat) && !isNaN(lng)) {
        setDriverLocation([lat, lng]);
      }
    }
    
    if (locationData?.statusDescription && parcel) {
      setParcel(prev => prev ? { ...prev, statusDescription: locationData.statusDescription } : null);
    }
  });

  // Dynamic URL Routing interceptor upon User Action
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!inputTrackingId.trim()) return;
    
    // Reroute the SPA path parameter. This causes useParams() to update, 
    // forcing clean garbage collection of old states and initiating a clean fetch.
    navigate(`/customer/track/${inputTrackingId.trim()}`);
  };

  if (isLoading) {
    return (
      <div className="p-12 flex justify-center items-center bg-slate-50 min-h-screen font-sans">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin h-10 w-10 text-blue-600" />
          <p className="text-xs text-gray-400 font-bold tracking-widest uppercase">Connecting Telemetry...</p>
        </div>
      </div>
    );
  }

  const pickupCoords = [parseFloat(parcel?.pickupLatitude || 16.8661), parseFloat(parcel?.pickupLongitude || 96.1951)];
  const deliveryCoords = [parseFloat(parcel?.deliveryLatitude || 16.8052), parseFloat(parcel?.deliveryLongitude || 96.1553)];

  return (
    <div className="max-w-6xl mx-auto space-y-6 font-sans text-left px-4 py-6">
      
      {/* SEARCH UTILITY SUBSECTION CONTROL */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-md items-center">
          <div className="relative flex-grow">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Enter Tracking ID (e.g., DLV-E580C385)"
              value={inputTrackingId}
              onChange={(e) => setInputTrackingId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
            />
          </div>
          <button 
            type="submit" 
            className="bg-blue-600 text-white px-5 py-2 text-sm font-semibold rounded-lg hover:bg-blue-700 transition shadow-sm inline-flex items-center gap-1.5"
          >
            Track Now
          </button>
        </form>
      </div>

      {/* Top Header Control Panel */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">
            Tracking ID <span className="font-mono text-blue-600">#{parcel?.trackingNumber || orderId || 'N/A'}</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Item: {parcel?.title || 'Package Node'}</p>
        </div>
        <div className="flex items-center gap-4 bg-gray-50 px-4 py-2 rounded-lg border border-gray-100">
          <div className="flex items-center gap-1.5">
            {isConnected ? (
              <Wifi size={14} className="text-emerald-500 animate-pulse" />
            ) : (
              <WifiOff size={14} className="text-rose-400" />
            )}
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
              Stream: {isConnected ? 'LIVE' : 'DISCONNECTED'}
            </span>
          </div>
          <div className="h-4 w-[1px] bg-gray-200" />
          <StatusBadge status={parcel?.status || 'IN_TRANSIT'} />
        </div>
      </div>

      {/* Map and Metadata Infrastructure Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-[480px] bg-slate-100 rounded-xl border border-gray-200 overflow-hidden shadow-sm z-10 relative">
          <MapContainer center={pickupCoords} zoom={13} className="h-full w-full">
            <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <MapController driverLoc={driverLocation} pickupLoc={pickupCoords} deliveryLoc={deliveryCoords} />
            
            {/* Real-time driving vector tracing */}
            {driverLocation && <RoutingMachine fromCoords={driverLocation} toCoords={deliveryCoords} />}

            <Marker position={pickupCoords} icon={icons.pickup}>
              <Popup>
                <div className="text-xs font-semibold text-gray-800">Pickup Point</div>
              </Popup>
            </Marker>
            <Marker position={deliveryCoords} icon={icons.delivery}>
              <Popup>
                <div className="text-xs font-semibold text-gray-800">Delivery Point</div>
              </Popup>
            </Marker>
            
            {/* Live Courier Node */}
            {driverLocation && driverLocation[0] && !isNaN(driverLocation[0]) && (
              <Marker position={driverLocation} icon={icons.driver}>
                <Popup>
                  <div className="text-rose-600 font-bold font-mono text-xs">
                    Courier: {parcel?.statusDescription || 'Moving Towards Destination'}
                  </div>
                </Popup>
              </Marker>
            )}
          </MapContainer>
        </div>

        {/* Informational Sidebar */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-gray-900 border-b pb-3 uppercase tracking-wider">Order Information</h3>
            <div className="space-y-3 text-xs text-gray-600 leading-relaxed">
              <p><b>Receiver:</b> {parcel?.receiverName || 'Registered Client'}</p>
              <p><b>From Address:</b> {parcel?.pickupAddress || 'Origin Hub'}</p>
              <p><b>To Address:</b> {parcel?.deliveryAddress || 'Endpoint Hub'}</p>
            </div>
          </div>

          {/* Context Alert Notice */}
          <div className="p-3 bg-slate-50 border border-gray-100 rounded-lg text-[11px] text-gray-500 font-medium flex items-start gap-2">
            <Info size={14} className="text-blue-600 shrink-0 mt-0.5" />
            <span>
              <b>Note:</b> As soon as the courier updates their active location coordinates within the driver portal, you will instantly view the movement of the red courier marker on this map interface.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerTrackOrder;