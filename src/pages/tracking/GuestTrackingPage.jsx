import React, { useState, useEffect } from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import TrackingTimeline from '../../components/TrackingTimeline';
import parcelService from '../../services/parcelService'; 
// Leaflet Map Components များနှင့် Polyline အား Import ယူခြင်း
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  AlertTriangle, 
  MapPin, 
  Bike, 
  CheckCircle2, 
  Search, 
  ChevronRight, 
  Clock, 
  PackageCheck, 
  Navigation,
  Package,
  Flag
} from 'lucide-react';

// =========================================================================
// LEAFLET ASSETS LOCAL FIX & HIGH-VISIBILITY MARKERS
// =========================================================================
const createIcon = (color) => new L.Icon({
  iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const icons = {
  pickup: createIcon('blue'),      // 🔵 Pickup Address - အပြာရောင်
  delivery: createIcon('green'),   // 🟢 Drop-off Destination - အစိမ်းရောင်
  driver: createIcon('red')        // 🔴 Driver Location - အနီရောင်
};

// =========================================================================
// OSRM REAL ROAD ROUTING COMPONENT (တကယ့်ကားလမ်းမအတိုင်း လမ်းကြောင်းဆွဲစနစ်)
// =========================================================================
const RoutingMachine = ({ fromCoords, toCoords, color = '#2563eb', isDashed = false }) => {
  const [routeCoordinates, setRouteCoordinates] = useState([]);

  useEffect(() => {
    if (!fromCoords || !toCoords || !fromCoords[0] || !toCoords[0]) return;

    // OSRM API သို့ [Lng, Lat] ပုံစံဖြင့် လှမ်းတောင်းခြင်း
    const url = `https://router.project-osrm.org/route/v1/driving/${fromCoords[1]},${fromCoords[0]};${toCoords[1]},${toCoords[0]}?overview=full&geometries=geojson`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (data.routes && data.routes.length > 0) {
          // ရလာသော လမ်းကြောင်း Vectors များကို Leaflet အတွက် [Lat, Lng] ပြန်ပြောင်းခြင်း
          const coords = data.routes[0].geometry.coordinates.map((coord) => [coord[1], coord[0]]);
          setRouteCoordinates(coords);
        }
      })
      .catch((err) => console.error('Error fetching OSRM route vectors:', err));
  }, [fromCoords, toCoords]);

  if (routeCoordinates.length === 0) return null;

  return (
    <Polyline 
      positions={routeCoordinates} 
      color={color} 
      weight={5} 
      opacity={0.8} 
      dashArray={isDashed ? "10, 10" : null} 
      lineCap="round"
      lineJoin="round"
    />
  );
};

// မြေပုံ Viewport အား Auto-fit ဖြစ်စေမည့် Controller
const MapController = ({ driverLoc, pickupLoc, deliveryLoc }) => {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => { map.invalidateSize(); }, 300);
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
      } catch (e) { console.error(e); }
    }
  }, [pickupLoc, deliveryLoc, driverLoc, map]);

  return null;
};

export const GuestTrackingPage = () => {
  const [trackingInput, setTrackingInput] = useState('');
  const [trackingData, setTrackingData] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [inputError, setInputError] = useState('');
  
  // Driver dynamic location telemetry state
  const [driverLocation, setDriverLocation] = useState(null);

  const handleTrackSearch = async (e) => {
    e.preventDefault();
    const cleanId = trackingInput.trim();
    
    setInputError('');
    setApiError(null);

    if (!cleanId) {
      setInputError('Please enter a Tracking ID to check.');
      return;
    }

    setIsLoading(true);
    setHasSearched(false);

    try {
      const data = await parcelService.trackParcelPublic(cleanId);
      
      if (!data) {
        setInputError(`Tracking ID "${cleanId}" not found in the system.`);
        setTrackingData(null);
        setDriverLocation(null);
      } else {
        setTrackingData(data);
        if (data.driverLatitude && data.driverLongitude) {
          setDriverLocation([data.driverLatitude, data.driverLongitude]);
        } else {
          setDriverLocation(null);
        }
      }
    } catch (error) {
      console.error("Tracking Fetch Error:", error);
      if (error.response && error.response.status === 404) {
        setInputError(`Tracking ID "${cleanId}" not found in the system.`);
        setTrackingData(null);
        setDriverLocation(null);
      } else {
        setApiError("Connection error. Please check your internet or try again later.");
        setTrackingData(null);
        setDriverLocation(null);
      }
    } finally {
      setIsLoading(false);
      setHasSearched(true);
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'DELIVERED':
        return (
          <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-xs font-bold">
            <CheckCircle2 size={13} /> Successfully Delivered
          </span>
        );
      case 'IN_TRANSIT':
        return (
          <span className="inline-flex items-center gap-1.5 bg-orange-50 text-orange-700 border border-orange-200 px-3 py-1 rounded-full text-xs font-bold animate-pulse">
            <Navigation size={13} /> In Transit
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full text-xs font-bold">
            <Clock size={13} /> Pending Assignment
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 bg-slate-50 text-slate-700 border border-slate-200 px-3 py-1 rounded-full text-xs font-bold">
            <PackageCheck size={13} /> {status}
          </span>
        );
    }
  };

  // Safe Fallback coordinates configuration
  const hasPickupCoords = trackingData && trackingData.pickupLatitude && trackingData.pickupLongitude;
  const hasDeliveryCoords = trackingData && trackingData.deliveryLatitude && trackingData.deliveryLongitude;
  const pickupCoords = hasPickupCoords ? [trackingData.pickupLatitude, trackingData.pickupLongitude] : [16.7724, 96.1581];
  const deliveryCoords = hasDeliveryCoords ? [trackingData.deliveryLatitude, trackingData.deliveryLongitude] : [16.7724, 96.1581];

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col justify-between font-sans">
      <Header />

      <main className="flex-1 w-full py-12 px-6">
        
        <div className="max-w-6xl mx-auto mb-8 text-center md:text-left">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Track Your Parcel</h1>
          <div className="flex items-center justify-center md:justify-start gap-2 text-xs text-slate-500 mt-2 font-medium">
            <a href="/"><span>Home</span></a>
            <ChevronRight size={13} className="text-slate-400" />
            <span className="text-brand-default font-semibold">Tracking</span>
          </div>
        </div>

        {/* Search Bar Input Module */}
        <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-md border border-slate-200 p-6 md:p-8 text-left mb-8">
          <form onSubmit={handleTrackSearch} className="flex flex-col md:flex-row gap-4 items-start w-full">
            <div className="flex-1 w-full flex flex-col">
              <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">
                Enter Tracking ID
              </label>
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="e.g., DLV-AF4DD052" 
                  value={trackingInput}
                  onChange={(e) => {
                    setTrackingInput(e.target.value);
                    if(inputError) setInputError(''); 
                  }}
                  className={`w-full bg-white border rounded-lg pl-9 pr-3 py-3 text-sm font-semibold tracking-wide focus:outline-none 
                    ${inputError ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-slate-300 focus:border-brand-default'}`}
                  disabled={isLoading}
                />
              </div>
              {inputError && (
                <p className="text-red-500 text-[11px] mt-1.5 font-medium flex items-center gap-1.5">
                  <AlertTriangle size={13} /> {inputError}
                </p>
              )}
            </div>
            
            <button 
              type="submit"
              disabled={isLoading}
              className="w-full md:w-auto md:mt-6 bg-brand-default hover:bg-brand-dark text-white font-bold text-sm py-3 px-8 rounded-lg tracking-wide transition-all shadow-sm disabled:bg-slate-400 whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              {isLoading ? 'Searching...' : 'Track Now'}
            </button>
          </form>
        </div>

        {apiError && (
          <div className="max-w-6xl mx-auto bg-red-50 border border-red-200 rounded-xl p-4 text-center text-xs font-bold text-red-600 mb-6 flex items-center justify-center gap-2">
            <AlertTriangle size={16} /> {apiError}
          </div>
        )}

        {/* Dynamic Display Layout */}
        {hasSearched && !isLoading && trackingData && (
          <div className="max-w-6xl mx-auto space-y-6">
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
              
              {/* Left Column: Information Card */}
              <div className="lg:col-span-1 bg-white rounded-xl border border-slate-200 p-6 flex flex-col gap-4 self-start shadow-sm">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase">Tracking ID</h3>
                  <p className="text-sm font-black text-slate-800 font-mono tracking-wide mt-0.5">{trackingData.trackingNumber}</p>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase">Item Title</h3>
                  <p className="text-sm font-bold text-slate-700 mt-0.5">{trackingData.title}</p>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase">Current Status</h3>
                  <div className="mt-1.5">{getStatusBadge(trackingData.status)}</div>
                </div>
                <hr className="border-slate-100" />
                <div className="flex flex-col gap-2">
                  <div>
                    <h4 className="text-[11px] font-bold text-slate-400 uppercase">Pickup Address</h4>
                    <p className="text-xs font-semibold text-slate-800 mt-0.5">{trackingData.pickupAddress}</p>
                  </div>
                  <hr className="border-slate-50" />
                  <div>
                    <h4 className="text-[11px] font-bold text-slate-400 uppercase">Delivery Address</h4>
                    <p className="text-xs font-semibold text-slate-800 mt-0.5">{trackingData.deliveryAddress}</p>
                  </div>
                </div>
              </div>

              {/* Center Column: Advanced Routing Live Map */}
              <div className="lg:col-span-2 h-[500px] bg-slate-100 rounded-xl border border-slate-200 overflow-hidden shadow-sm relative z-10">
                {hasPickupCoords && hasDeliveryCoords ? (
                  <MapContainer center={pickupCoords} zoom={13} className="h-full w-full">
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <MapController driverLoc={driverLocation} pickupLoc={pickupCoords} deliveryLoc={deliveryCoords} />
                    
                    {/* 🛣️ တကယ့်ကားလမ်းမအတိုင်း လမ်းကြောင်း (OSRM Routes Engine) ဆွဲခြင်း */}
                    
                    {/* ၁။ ဒရိုင်ဘာရှိပါက: Pickup မှ Driver ရှိရာသို့ လမ်းကြောင်း (အပြာရောင် စက်စက်လိုင်း) */}
                    {driverLocation && (
                      <RoutingMachine 
                        fromCoords={pickupCoords} 
                        toCoords={driverLocation} 
                        color="#2563eb" 
                        isDashed={true} 
                      />
                    )}

                    {/* ၂။ Driver မှ Drop-off သို့ (သို့မဟုတ် Driver မရှိသေးပါက Pickup မှ Drop-off သို့) တိုက်ရိုက်ကားလမ်းကြောင်း (အစိမ်းရောင် လိုင်းအပိတ်) */}
                    <RoutingMachine 
                      fromCoords={driverLocation ? driverLocation : pickupCoords} 
                      toCoords={deliveryCoords} 
                      color="#10b981" 
                      isDashed={false} 
                    />

                    {/* 📍 ၃။ တောင်းဆိုထားသည့်အတိုင်း သတ်မှတ်ထားသော ကွက်တိမာကာရောင်များ */}
                    
                    {/* Pickup Point - 🔵 အပြာရောင်မာကာ */}
                    <Marker position={pickupCoords} icon={icons.pickup}>
                      <Popup>
                        <div className="font-sans font-semibold text-xs flex items-center gap-1 text-blue-600">
                          <Package size={14} />
                          <span>Pickup Point: {trackingData.pickupAddress}</span>
                        </div>
                      </Popup>
                    </Marker>
                    
                    {/* Active Driver Current Location - 🔴 အနီရောင်မာကာ */}
                    {driverLocation && (
                      <Marker position={driverLocation} icon={icons.driver}>
                        <Popup>
                          <div className="font-sans font-bold text-xs flex items-center gap-1 text-red-600">
                            <Bike size={14} />
                            <span>Courier Driver Position</span>
                          </div>
                        </Popup>
                      </Marker>
                    )}

                    {/* Drop-Off Destination - 🟢 အစိမ်းရောင်မာကာ */}
                    {hasDeliveryCoords && (
                      <Marker position={deliveryCoords} icon={icons.delivery}>
                        <Popup>
                          <div className="font-sans font-semibold text-xs flex items-center gap-1 text-green-600">
                            <Flag size={14} />
                            <span>Drop-Off Destination: {trackingData.deliveryAddress}</span>
                          </div>
                        </Popup>
                      </Marker>
                    )}
                  </MapContainer>
                ) : (
                  <div className="flex h-full items-center justify-center bg-slate-100 text-xs text-slate-400">
                    No active coordinate telemetry.
                  </div>
                )}
              </div>
            </div>
            
            {/* Timeline View */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-700 mb-4">Shipment Progress Timeline</h3>
              <TrackingTimeline 
                timeline={trackingData?.history || trackingData?.trackingLogs || trackingData?.statusHistory} 
                logs={trackingData?.logs || trackingData?.timeline} 
              />
            </div>

          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default GuestTrackingPage;