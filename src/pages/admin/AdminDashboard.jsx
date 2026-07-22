import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, Popup } from 'react-leaflet';
import L from 'leaflet';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import 'leaflet/dist/leaflet.css';

// 🎯 Production-Grade Lucide Icons Integration
import { 
  LayoutDashboard, 
  RefreshCw, 
  Clock, 
  Truck, 
  Users, 
  MapPin, 
  Navigation, 
  Bike,
  Package 
} from 'lucide-react';

// Leaflet Icons Configuration
const createIcon = (color) => new L.Icon({
  iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const icons = { pickup: createIcon('blue'), delivery: createIcon('green'), driver: createIcon('red') };

const ChangeMapView = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, 13);
      setTimeout(() => { map.invalidateSize(); }, 200);
    }
  }, [center, map]);
  return null;
};

const AdminDashboard = () => {
  const [parcels, setParcels] = useState([]);
  const [availableDrivers, setAvailableDrivers] = useState([]);
  const [selectedParcel, setSelectedParcel] = useState(null);
  const [loading, setLoading] = useState(true);

  // Active Interactive Card Filter State
  const [statusFilter, setStatusFilter] = useState('PENDING');
  // Zone Filter State အသစ်ထည့်ခြင်း ('ALL', 'INNER-CITY', 'OUTER-CITY')
  const [zoneFilter, setZoneFilter] = useState('ALL');
  
  const fetchData = async () => {
    try {
      setLoading(true);
      const [parcelsRes, driversRes] = await Promise.all([
        api.get('/parcels/admin/all'),
        api.get('/drivers/available')
      ]);
      setParcels(parcelsRes.data || []);
      setAvailableDrivers(driversRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="p-12 flex flex-col justify-center items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
        <div className="text-xs font-bold text-slate-500">Loading Workspace...</div>
      </div>
    );
  }

  // IN TRANSIT စစ်ထုတ်ခြင်း logic
  const filteredParcels = parcels.filter(parcel => {
    if (statusFilter === 'IN_TRANSIT') {
      return parcel.status === 'IN_TRANSIT' || parcel.status === 'IN-TRANSIT' || parcel.status === 'PICKED_UP';
    }
    return parcel.status === statusFilter;
  });
  
  // Zone အလိုက်ပါ Data ဆွဲထုတ်ရန် သို့မဟုတ် ရှိပြီးသားကို Filter လုပ်ရန်
  const fetchParcelsByZoneType = async (type) => {
    setZoneFilter(type);
    try {
      setLoading(true);
      if (type === 'ALL') {
        const res = await api.get('/parcels/admin/all');
        setParcels(res.data || []);
      } else {
        const res = await api.get(`/parcels/admin/zone?deliveryType=${type}`);
        setParcels(res.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch parcels by zone", err);
    } finally {
      setLoading(false);
    }
  };
  
  // Map Center သတ်မှတ်ခြင်း
  const mapCenter = selectedParcel 
    ? (selectedParcel.driverLatitude && selectedParcel.driverLongitude 
        ? [selectedParcel.driverLatitude, selectedParcel.driverLongitude] 
        : [selectedParcel.pickupLatitude, selectedParcel.pickupLongitude])
    : [16.8409, 96.1735];

  return (
    <div className="space-y-6 w-full text-left font-sans">
      
      {/* Dashboard Top Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 rounded-xl text-amber-600 shadow-inner shrink-0">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Admin Control Center</h1>
            <p className="text-xs text-gray-500 mt-0.5">Central place to view all parcels and real-time tracking locations</p>
          </div>
        </div>
        
        {/* 🎯 CHANGED: Text Sticker converted to Lucide Refresh Badge */}
        <button 
          onClick={fetchData} 
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-white hover:bg-slate-50 border border-gray-200 text-slate-700 hover:text-slate-900 rounded-lg shadow-xs transition-colors cursor-pointer active:scale-95"
        >
          <RefreshCw className="w-3.5 h-3.5 text-slate-500" /> Refresh Workspace
        </button>
      </div>
	  
	 
      {/* Analytics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: PENDING */}
        <div 
          onClick={() => setStatusFilter('PENDING')}
          className={`p-5 rounded-xl border border-l-4 transition-all cursor-pointer shadow-sm relative ${
            statusFilter === 'PENDING' 
              ? 'bg-amber-50/40 border-amber-500 ring-2 ring-amber-500/10' 
              : 'bg-white border-gray-200 border-l-amber-500 hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-600 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Pending
            </span>
            {statusFilter === 'PENDING' && <span className="text-amber-600 text-[10px] font-bold bg-amber-100/60 px-1.5 py-0.5 rounded">Active</span>}
          </div>
          <p className="text-2xl font-extrabold text-gray-900 mt-2">{parcels.filter(p => p.status === 'PENDING').length}</p>
        </div>

        {/* Card 2: IN TRANSIT */}
        <div 
          onClick={() => setStatusFilter('IN_TRANSIT')}
          className={`p-5 rounded-xl border border-l-4 transition-all cursor-pointer shadow-sm relative ${
            statusFilter === 'IN_TRANSIT' 
              ? 'bg-blue-50/40 border-blue-500 ring-2 ring-blue-500/10' 
              : 'bg-white border-gray-200 border-l-blue-500 hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5" /> In Transit
            </span>
            {statusFilter === 'IN_TRANSIT' && <span className="text-blue-600 text-[10px] font-bold bg-blue-100/60 px-1.5 py-0.5 rounded">Active</span>}
          </div>
          <p className="text-2xl font-extrabold text-gray-900 mt-2">
            {parcels.filter(p => p.status === 'IN_TRANSIT' || p.status === 'IN-TRANSIT' || p.status === 'PICKED_UP').length}
          </p>
        </div>

        {/* Card 3: AVAILABLE DRIVERS */}
        <div 
          onClick={() => setStatusFilter('DRIVER')}
          className={`p-5 rounded-xl border border-l-4 transition-all cursor-pointer shadow-sm relative ${
            statusFilter === 'DRIVER' 
              ? 'bg-purple-50/40 border-purple-500 ring-2 ring-purple-500/10' 
              : 'bg-white border-gray-200 border-l-purple-500 hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-600 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Available Delivers
            </span>
            {statusFilter === 'DRIVER' && <span className="text-purple-600 text-[10px] font-bold bg-purple-100/60 px-1.5 py-0.5 rounded">Active</span>}
          </div>
          <p className="text-2xl font-extrabold text-gray-900 mt-2">{availableDrivers.length}</p>
        </div>
      </div>

      {/* Map & Manifest Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Dynamic List */}
        <div className="lg:col-span-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col max-h-[460px] overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50/70 flex justify-between items-center shrink-0">
            <h3 className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
              <Package className="w-4 h-4 text-slate-500" />
              {statusFilter === 'DRIVER' ? 'Delivers List' : 'Parcels List'} ({statusFilter === 'DRIVER' ? availableDrivers.length : filteredParcels.length})
            </h3>
            <span className="text-[10px] bg-slate-200/60 text-slate-700 font-bold px-2 py-0.5 rounded uppercase tracking-wider">
              {statusFilter}
            </span>
          </div>
          
          <div className="divide-y divide-gray-100 overflow-y-auto flex-1">
            {statusFilter === 'DRIVER' ? (
              availableDrivers.length === 0 ? (
                <div className="p-8 text-center text-gray-400 text-xs font-medium">No available delivers found.</div>
              ) : (
                availableDrivers.map((driver) => (
                  <div key={driver.id} className="p-4 text-xs flex flex-col space-y-1 hover:bg-gray-50/60 transition-all">
                    <div className="flex justify-between items-center">
                      <span className="font-mono font-bold text-purple-700">#{driver.id}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold">AVAILABLE</span>
                    </div>
                    <h4 className="font-bold text-gray-900">{driver.user?.fullName || driver.driverName || 'Fleet Agent'}</h4>
                    <p className="text-slate-500 text-[11px] font-medium">Plate No: {driver.vehicleNumber || 'No Plate'}</p>
                  </div>
                ))
              )
            ) : (
              filteredParcels.length === 0 ? (
                <div className="p-8 text-center text-gray-400 text-xs font-medium">No parcels found in this filter category.</div>
              ) : (
                filteredParcels.map((parcel) => (
                  <div 
                    key={parcel.id}
                    onClick={() => setSelectedParcel(parcel)}
                    className={`p-4 cursor-pointer text-xs flex flex-col space-y-2 transition-all ${
                      selectedParcel?.id === parcel.id 
                        ? 'bg-amber-50/40 border-l-4 border-l-amber-600 font-medium' 
                        : 'hover:bg-gray-50/60'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-mono font-bold text-amber-700">#{parcel.id}</span>
                      <StatusBadge status={parcel.status} />
                    </div>
                    <h4 className="font-bold text-gray-900 text-sm truncate">{parcel.title}</h4>
                    
                    {/* 🎯 CHANGED: Fixed broken emojis to clean Lucide indicators */}
                    <div className="text-[11px] text-gray-600 space-y-1.5 border-t pt-2 border-gray-100 font-medium">
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                        <span className="truncate text-slate-700"><strong className="text-slate-900">From:</strong> {parcel.pickupAddress || `${parcel.pickupLatitude}, ${parcel.pickupLongitude}`}</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <Navigation className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="truncate text-slate-700"><strong className="text-slate-900">To:</strong> {parcel.deliveryAddress || `${parcel.deliveryLatitude}, ${parcel.deliveryLongitude}`}</span>
                      </div>
                      {parcel.driverName && (
                        <div className="text-[10px] text-purple-700 font-bold mt-2 flex items-center gap-1 bg-purple-50 px-2 py-1 rounded w-fit border border-purple-100">
                          <Bike className="w-3.5 h-3.5" /> Deliver: {parcel.driverName}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )
            )}
          </div>
        </div>

        {/* Right Side: Leaflet Map Grid Container */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden h-[460px] relative z-10">
          <MapContainer center={mapCenter} zoom={12} className="h-full w-full">
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <ChangeMapView center={mapCenter} />
            
            {selectedParcel && statusFilter !== 'DRIVER' && (
              <>
                {/* Pickup Point Marker */}
                <Marker position={[selectedParcel.pickupLatitude, selectedParcel.pickupLongitude]} icon={icons.pickup}>
                  <Popup><span className="text-xs font-bold text-blue-600">Pickup Location:</span> <p className="text-xs mt-0.5 font-medium">{selectedParcel.pickupAddress}</p></Popup>
                </Marker>
                
                {/* Delivery Point Marker */}
                <Marker position={[selectedParcel.deliveryLatitude, selectedParcel.deliveryLongitude]} icon={icons.delivery}>
                  <Popup><span className="text-xs font-bold text-emerald-600">Dropoff Location:</span> <p className="text-xs mt-0.5 font-medium">{selectedParcel.deliveryAddress}</p></Popup>
                </Marker>

                {/* DRIVER LIVE LOCATION MARKER */}
                {selectedParcel.driverLatitude && selectedParcel.driverLongitude && (
                  <Marker position={[selectedParcel.driverLatitude, selectedParcel.driverLongitude]} icon={icons.driver}>
                    <Popup>
                      <div className="text-xs">
                        <p className="font-bold text-red-600 flex items-center gap-1">
                          <Bike className="w-3.5 h-3.5" /> Deliver Live Location
                        </p>
                        <p className="text-[10px] text-slate-600 mt-1 font-medium">Rider: {selectedParcel.driverName || 'Assigned Courier'}</p>
                      </div>
                    </Popup>
                  </Marker>
                )}
              </>
            )}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;