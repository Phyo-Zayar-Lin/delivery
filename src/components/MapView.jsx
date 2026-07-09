import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Leaflet ရဲ့ Default Marker Icon ပျောက်ဆုံးတတ်သည့် ပြဿနာကို Senior Level အနေဖြင့် ကြိုတင်ဖြေရှင်းခြင်း
// အပြာရောင် Marker ပုံရိပ်ကို CDN မှ တိုက်ရိုက်ဆွဲယူပြီး Custom Icon ဆောက်သည်
const driverIcon = new L.Icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Helper Component: GPS တည်နေရာအသစ် ပြောင်းလဲသွားတိုင်း မြေပုံကို ၎င်းဗဟိုချက်ဆီသို့ ချောမွေ့စွာ ရွှေ့ပေးရန် (PanTo)
const RecenterMap = ({ lat, lng }) => {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) {
      map.setView([lat, lng], map.getZoom(), { animate: true });
    }
  }, [lat, lng, map]);
  return null;
};

export const MapView = ({ 
  trackingData, // Backend TrackingLog JSON API မှ ရရှိမည့် Object
  height = '400px',
  zoom = 14 
}) => {
  
  // Safe Fallback: အကယ်၍ GPS Data မကျလာသေးပါက ရန်ကုန်မြို့လယ် (Yangon Downtown) ကို Default ပြထားမည်
  const defaultCenter = [16.7724, 96.1581]; 
  
  const hasCoordinates = trackingData?.latitude && trackingData?.longitude;
  const position = hasCoordinates 
    ? [trackingData.latitude, trackingData.longitude] 
    : defaultCenter;

  return (
    <div className="w-full relative rounded-xl overflow-hidden shadow-sm border border-slate-200" style={{ height }}>
      <MapContainer 
        center={position} 
        zoom={zoom} 
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        {/* OpenStreetMap ရဲ့ အခမဲ့ မြေပုံ Tile ကို အသုံးပြုခြင်း */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Driver ၏ တည်နေရာမှန်ကန်မှသာ Marker ကို ပြသမည် */}
        {hasCoordinates && (
          <Marker position={position} icon={driverIcon}>
            <Popup className="font-sans">
              <div className="p-1">
                <h4 className="font-semibold text-slate-900 text-sm mb-1">Driver Location</h4>
                <p className="text-xs text-slate-600 mb-2">
                  {trackingData.statusDescription || "Driver is active"}
                </p>
                <div className="text-[10px] text-slate-400 border-t pt-1">
                  Lat: {trackingData.latitude.toFixed(5)}, Lng: {trackingData.longitude.toFixed(5)}
                </div>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Dynamic Map Recenter Effect */}
        {hasCoordinates && <RecenterMap lat={trackingData.latitude} lng={trackingData.longitude} />}
      </MapContainer>
    </div>
  );
};

export default MapView;