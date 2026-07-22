/* src/components/MapView.jsx */
import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Leaflet ၏ Default Marker Icon ပျောက်ဆုံးတတ်သည့် ပြဿနာအား ကြိုတင်ဖြေရှင်းခြင်း
const customIcon = new L.Icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// 🌍 Helper Component: ကိုဩဒိနိတ်များပြောင်းလဲခြင်းနှင့် မြေပုံBlankဖြစ်ခြင်းကို ဖြေရှင်းပေးမည့်စနစ်
const UpdateMapViewport = ({ pickupPos, deliveryPos }) => {
  const map = useMap();

  useEffect(() => {
    // 🛠️ FIX: မြေပုံ ကနဦးပွင့်ချိန်တွင် Blank (Grey Screen) ဖြစ်နေတတ်သည့်ပြဿနာအား အတင်း Force-trigger လုပ်၍ ဖြေရှင်းခြင်း
    setTimeout(() => {
      map.invalidateSize({ animate: true });
    }, 200);
  }, [map]);

  useEffect(() => {
    // Pickup ရော Delivery ရော ရှိပါက တည်နေရာ ၂ ခုလုံး မြေပုံထဲ ကွက်တိဝင်အောင် Bounds ချဲ့မည်
    if (pickupPos && deliveryPos) {
      const bounds = L.latLngBounds([pickupPos, deliveryPos]);
      map.fitBounds(bounds, { padding: [50, 50], animate: true, duration: 1.5 });
    } 
    // Pickup တစ်ခုတည်း ရှိပါက ထိုနေရာသို့ FlyTo လုပ်မည်
    else if (pickupPos) {
      map.flyTo(pickupPos, map.getZoom(), { animate: true, duration: 1.5 });
    }
  }, [pickupPos, deliveryPos, map]);

  return null;
};

export const MapView = ({ 
  trackingData, // CreateOrder သို့မဟုတ် TrackingLog ထံမှ စီးဆင်းလာမည့် လက်ရှိ ဒေတာ Context
  height = '480px',
  zoom = 13 
}) => {
  
  // Safe Fallback: အကယ်၍ ကိုဩဒိနိတ် မရှိသေးပါက ရန်ကုန်မြို့လယ်အား Default ပြထားမည်
  const defaultCenter = [16.7724, 96.1581]; 

  // ၁။ Pickup (အစပြုမည့် တည်နေရာ) စစ်ဆေးခြင်း
  const hasPickup = trackingData?.latitude && trackingData?.longitude;
  const pickupPosition = hasPickup ? [trackingData.latitude, trackingData.longitude] : null;

  // ၂။ Delivery (ပို့ဆောင်မည့် တည်နေရာ) စစ်ဆေးခြင်း
  const hasDelivery = trackingData?.parcel?.destinationLatitude && trackingData?.parcel?.destinationLongitude;
  const deliveryPosition = hasDelivery ? [trackingData.parcel.destinationLatitude, trackingData.parcel.destinationLongitude] : null;

  // မြေပုံ၏ ကနဦး ဗဟိုချက် သတ်မှတ်ခြင်း
  const initialCenter = pickupPosition || deliveryPosition || defaultCenter;

  return (
    <div className="w-full relative rounded-xl overflow-hidden shadow-sm border border-slate-200" style={{ height, minHeight: '400px' }}>
      <MapContainer 
        center={initialCenter} 
        zoom={zoom} 
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        {/* OpenStreetMap ၏ Tiles BaseMap အား အသုံးပြုခြင်း */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* 📍 MARKER 1: PICKUP LOCATION */}
        {hasPickup && (
          <Marker position={pickupPosition} icon={customIcon}>
            <Popup className="font-sans">
              <div className="p-1 text-left">
                <span className="inline-block px-2 py-0.5 mb-1 text-[10px] font-bold text-blue-700 bg-blue-50 rounded-full">
                  PICKUP POINT
                </span>
                <p className="text-xs text-slate-600 font-medium mt-1">
                  {trackingData.statusDescription || "Parcel Dispatch Target"}
                </p>
                <div className="text-[10px] text-slate-400 border-t pt-1 mt-1.5">
                  Lat: {Number(trackingData.latitude).toFixed(5)}, Lng: {Number(trackingData.longitude).toFixed(5)}
                </div>
              </div>
            </Popup>
          </Marker>
        )}

        {/* 📍 MARKER 2: DELIVERY LOCATION */}
        {hasDelivery && (
          <Marker position={deliveryPosition} icon={customIcon}>
            <Popup className="font-sans">
              <div className="p-1 text-left">
                <span className="inline-block px-2 py-0.5 mb-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 rounded-full">
                  DELIVERY DROP-OFF
                </span>
                <p className="text-xs text-slate-600 font-medium mt-1">
                  {trackingData.parcel.deliveryAddress || "Recipient Destination"}
                </p>
                <div className="text-[10px] text-slate-400 border-t pt-1 mt-1.5">
                  Lat: {Number(trackingData.parcel.destinationLatitude).toFixed(5)}, Lng: {Number(trackingData.parcel.destinationLongitude).toFixed(5)}
                </div>
              </div>
            </Popup>
          </Marker>
        )}

        {/* ✨ Reactive Viewport Sync နှင့် Blank Screen ကာကွယ်ရေး Logic */}
        <UpdateMapViewport pickupPos={pickupPosition} deliveryPos={deliveryPosition} />
      </MapContainer>
    </div>
  );
};

export default MapView;