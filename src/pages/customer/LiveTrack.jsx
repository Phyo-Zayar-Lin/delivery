import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import api from '../../services/api';
import { useWebSocket } from '../../hooks/useWebSocket';
import StatusBadge from '../../components/StatusBadge';
import 'leaflet/dist/leaflet.css';

// Custom Marker Icons configuration to prevent default Leaflet asset loading errors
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

// Component helper to auto-center or fit map boundaries when coordinates update
const MapController = ({ driverLoc, pickupLoc, deliveryLoc }) => {
  const map = useMap();
  useEffect(() => {
    const bounds = [];
    if (pickupLoc) bounds.push(pickupLoc);
    if (deliveryLoc) bounds.push(deliveryLoc);
    if (driverLoc) bounds.push(driverLoc);

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    }
  }, [driverLoc, pickupLoc, deliveryLoc, map]);
  return null;
};

const LiveTrack = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [parcel, setParcel] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // 1. Fetch initial parcel configurations directly from your Spring Boot API
  useEffect(() => {
    let isMounted = true;
    const fetchParcelDetails = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(`/orders/${id}`);
        if (isMounted) {
          setParcel(response.data);
          // If driver is already moving, set initial driver location from response if available
          if (response.data.driverLatitude && response.data.driverLongitude) {
            setDriverLocation([response.data.driverLatitude, response.data.driverLongitude]);
          }
        }
      } catch (err) {
        if (isMounted) setError('Failed to fetch tracking details for this parcel.');
        console.error(err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    fetchParcelDetails();
    return () => { isMounted = false; };
  }, [id]);

  // 2. Establish Real-time WebSocket subscription via our unified custom hook
  // Listens directly to the outbound channel topic schema defined in your backend service broadcasts
  const brokerTopicDestination = `/topic/track/${id}`;
  const { status: wsStatus } = useWebSocket(brokerTopicDestination, (locationData) => {
    if (locationData && locationData.latitude && locationData.longitude) {
      console.log('🛰️ Inbound Telemetry Frame Caught:', locationData);
      setDriverLocation([locationData.latitude, locationData.longitude]);
    }
    
    // Auto-update order life-cycle status if modified in the outbound packet frame
    if (locationData.status && parcel && parcel.status !== locationData.status) {
      setParcel(prev => ({ ...prev, status: locationData.status }));
    }
  });

  if (isLoading) {
    return (
      <div className="p-12 flex justify-center items-center font-sans">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  if (error || !parcel) {
    return (
      <div className="p-6 max-w-4xl mx-auto font-sans">
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg font-medium">⚠️ {error || 'Parcel context not found.'}</div>
        <button onClick={() => navigate('/customer/orders')} className="mt-4 text-sm font-semibold text-blue-600 hover:underline">← Back to Orders</button>
      </div>
    );
  }

  const pickupCoords = [parcel.pickupLatitude, parcel.pickupLongitude];
  const deliveryCoords = [parcel.deliveryLatitude, parcel.deliveryLongitude];

  return (
    <div className="max-w-6xl mx-auto space-y-6 font-sans">
      {/* Top Breadcrumb & Status Panel */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <button onClick={() => navigate('/customer/orders')} className="text-xs font-bold text-gray-500 hover:text-blue-600 uppercase tracking-wider mb-1 flex items-center gap-1">
            ← Return to History
          </button>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">
            Tracking Shipment <span className="font-mono text-blue-600">#{parcel.trackingNumber}</span>
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">Item: {parcel.title}</p>
        </div>
        <div className="flex items-center gap-4 bg-gray-50 px-4 py-2 rounded-lg border border-gray-100">
          <div className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${wsStatus === 'CONNECTED' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-400'}`} />
            <span className="text-xs font-bold text-gray-400 uppercase">Stream: {wsStatus}</span>
          </div>
          <div className="h-4 w-[1px] bg-gray-200" />
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-500 uppercase">Live Status:</span>
            <StatusBadge status={parcel.status} />
          </div>
        </div>
      </div>

      {/* Main Grid Layout: Leaflet Map + Delivery Logs Context */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Container Block */}
        <div className="lg:col-span-2 h-[450px] bg-gray-100 rounded-xl border border-gray-200 overflow-hidden shadow-sm z-10 relative">
          <MapContainer center={pickupCoords} zoom={13} className="h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapController driverLoc={driverLocation} pickupLoc={pickupCoords} deliveryLoc={deliveryCoords} />
            
            {/* Pickup Location Anchor */}
            <Marker position={pickupCoords} icon={icons.pickup}>
              <Popup><div className="font-sans font-semibold">📍 Pickup Location</div></Popup>
            </Marker>

            {/* Delivery Destination Anchor */}
            <Marker position={deliveryCoords} icon={icons.delivery}>
              <Popup><div className="font-sans font-semibold">🏁 Destination Address</div></Popup>
            </Marker>

            {/* Dynamic Real-time Driver Tracker Anchor */}
            {driverLocation && (
              <Marker position={driverLocation} icon={icons.driver}>
                <Popup><div className="font-sans font-semibold text-red-600">🚴 Courier is here</div></Popup>
              </Marker>
            )}
          </MapContainer>
        </div>

        {/* Informational Sidebar Container */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-5">
          <h3 className="text-md font-bold text-gray-900 border-b border-gray-100 pb-3">Shipment Metadata</h3>
          
          <div className="space-y-3 text-sm">
            <div>
              <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Receiver</span>
              <p className="font-semibold text-gray-900 mt-0.5">{parcel.receiverName}</p>
              <p className="text-xs text-gray-500 font-mono">{parcel.receiverPhone}</p>
            </div>

            <div>
              <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Pickup Warehouse / Point</span>
              <p className="text-gray-700 mt-0.5 leading-relaxed text-xs">{parcel.pickupAddress}</p>
            </div>

            <div>
              <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Drop-off Destination</span>
              <p className="text-gray-700 mt-0.5 leading-relaxed text-xs">{parcel.deliveryAddress}</p>
            </div>

            {parcel.description && (
              <div>
                <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Note to Driver</span>
                <p className="text-gray-600 mt-0.5 italic text-xs bg-gray-50 p-2.5 rounded-lg border border-gray-100">"{parcel.description}"</p>
              </div>
            )}
          </div>

          {/* Connection Status Flag */}
          <div className="pt-4 border-t border-gray-100">
            {parcel.status === 'PICKED_UP' || parcel.status === 'DELIVERING' || parcel.status === 'IN_TRANSIT' ? (
              <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 px-3 py-2 rounded-lg font-medium">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                Listening to dynamic courier GPS streams...
              </div>
            ) : (
              <div className="text-xs text-gray-400 bg-gray-50 p-2.5 rounded-lg text-center">
                GPS pipeline activates once courier picks up the package.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveTrack;