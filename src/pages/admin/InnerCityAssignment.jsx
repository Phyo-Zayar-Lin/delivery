import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  RefreshCw, 
  AlertTriangle, 
  Check, 
  Layers, 
  Clock, 
  Truck, 
  CheckCircle2, 
  XCircle, 
  ArrowLeft, 
  ArrowRight,
  Eye,
  X,
  ArrowUpDown,
  Building2
} from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

const ParcelRow = React.memo(({ 
  parcel, 
  drivers, 
  selectedDriverId, 
  selectedLocalDriverId, 
  onDriverChange, 
  onLocalDriverChange, 
  onAssign, 
  onAssignLocal, 
  isSubmitting 
}) => {
  const [showDetailModal, setShowDetailModal] = useState(false);

  return (
    <>
      <tr className="hover:bg-gray-50/50 transition-colors">
        <td className="px-6 py-4 font-mono font-bold text-amber-600">
          <div>#{parcel.trackingNumber || parcel.id}</div>
          <span className="inline-block mt-1 px-1.5 py-0.5 text-[10px] font-extrabold uppercase rounded bg-amber-100 text-amber-800">
            {parcel.deliveryType || parcel.zone || 'inner-city'}
          </span>
        </td>
        <td className="px-6 py-4">
          <div className="font-extrabold text-gray-900 text-sm">{parcel.title}</div>
          <div className="text-xs text-slate-500 font-medium mt-0.5">
            Receiver: {parcel.receiverName || 'N/A'}
          </div>
        </td>
        <td className="px-6 py-4">
          <StatusBadge status={parcel.status} />
        </td>
        
        {/* Driver Assignment Section */}
        <td className="px-6 py-4 space-y-2">
          {/* Main Driver */}
          <div>
            <span className="text-[10px] font-bold text-slate-400 block mb-0.5">Main Driver</span>
            {parcel.status === 'PENDING' ? (
              <select
                value={selectedDriverId || ''}
                onChange={(e) => onDriverChange(parcel.id, e.target.value)}
                disabled={isSubmitting}
                className="w-full text-xs bg-gray-50 border border-gray-300 rounded-md p-1.5 focus:ring-1 focus:ring-amber-500 focus:border-amber-500 font-bold cursor-pointer"
              >
                <option value="">-- Choose Driver --</option>
                {drivers.map(driver => (
                  <option key={driver.id} value={driver.id}>
                    {driver.user?.fullName || driver.driverName || 'Fleet Agent'} ({driver.vehicleNumber || 'No Plate'})
                  </option>
                ))}
              </select>
            ) : (
              <div className="text-xs font-bold text-slate-700 bg-slate-100 p-1.5 rounded-md flex items-center gap-1">
                <Truck size={14} className="text-amber-600 shrink-0" />
                <span className="truncate">
                  {parcel.driver?.user?.fullName || parcel.driverName || parcel.assignedDriverName || 'Assigned'}
                </span>
              </div>
            )}
          </div>
        </td>

        {/* Detail Button */}
        <td className="px-6 py-4 text-center">
          <button
            onClick={() => setShowDetailModal(true)}
            className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-md transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Eye size={13} /> Detail
          </button>
        </td>

        {/* Action Buttons */}
        <td className="px-6 py-4 text-right space-y-1.5">
          <button
            onClick={() => onAssign(parcel.id)}
            disabled={isSubmitting || !selectedDriverId || parcel.status !== 'PENDING'}
            className="w-full px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-500 font-bold text-xs rounded-md shadow-sm transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer inline-flex items-center justify-center gap-1.5"
          >
            {isSubmitting ? 'Processing...' : 'Assign Driver'}
          </button>
        </td>
      </tr>

      {/* 📦 PARCEL DETAILS MODAL */}
      {showDetailModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-xs transition-all">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-gray-100 overflow-hidden text-left relative p-6 space-y-4 animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-start">
              <div>
                <span className="font-mono font-bold text-xs text-slate-400 tracking-wider">
                  #{parcel.trackingNumber || parcel.id}
                </span>
                <h3 className="text-lg font-black text-gray-900 mt-0.5">Inner City Parcel Details</h3>
              </div>
              <button 
                onClick={() => setShowDetailModal(false)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Parcel Title</span>
              <div className="text-sm font-extrabold text-gray-900">{parcel.title || 'N/A'}</div>
            </div>

            {parcel.status === 'CANCELLED' && parcel.reason && (
              <div className="bg-rose-50/70 p-3.5 rounded-xl border border-rose-200 space-y-1.5">
                <span className="text-[10px] font-black text-rose-700 uppercase tracking-widest block flex items-center gap-1">
                  <XCircle size={13} className="text-rose-600" /> Cancellation Reason
                </span>
                <p className="text-xs font-semibold text-rose-900 leading-relaxed bg-white/60 p-2.5 rounded-lg border border-rose-100">
                  {parcel.reason}
                </p>
              </div>
            )}

            <div className="bg-amber-50/40 p-3.5 rounded-xl border border-amber-100/80 space-y-3">
              <span className="text-[10px] font-black text-amber-700 uppercase tracking-widest block">Sender Information</span>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Sender Name</span>
                  <div className="text-xs font-bold text-gray-900">{parcel.senderName || parcel.sender?.fullName || 'N/A'}</div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Sender Phone</span>
                  <div className="text-xs font-bold text-gray-900">{parcel.senderPhone || parcel.sender?.phone || 'N/A'}</div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100 space-y-3">
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest block">Receiver Information</span>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Receiver Name</span>
                  <div className="text-xs font-bold text-gray-900">{parcel.receiverName || 'N/A'}</div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Receiver Phone</span>
                  <div className="text-xs font-bold text-gray-900">{parcel.receiverPhone || parcel.phone || 'N/A'}</div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Pickup Address (From)</span>
                <div className="text-xs font-medium text-slate-700 leading-relaxed bg-slate-50/60 p-2.5 rounded-lg border border-gray-100">{parcel.pickupAddress || 'N/A'}</div>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Drop-off Address (To)</span>
                <div className="text-xs font-medium text-slate-700 leading-relaxed bg-slate-50/60 p-2.5 rounded-lg border border-gray-100">{parcel.deliveryAddress || 'N/A'}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1 border-t border-gray-100">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Order Date</span>
                <div className="text-xs font-bold text-gray-800">
                  {parcel.createdAt ? new Date(parcel.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                </div>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Delivery Zone</span>
                <div className="text-xs font-extrabold text-amber-600 capitalize">
                  {parcel.deliveryType || parcel.zone || 'Inner-City'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded-xl border border-gray-100">
              <div>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-0.5">Delivery Fee</span>
                <div className="text-xs font-black text-emerald-700">
                  {parcel.deliveryFee ? parcel.deliveryFee.toLocaleString() : (parcel.fee || parcel.price || '0')} Ks
                </div>
              </div>
              <div>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-0.5">Assigned Driver</span>
                <div className="text-xs font-bold text-slate-800 truncate">
                  {parcel.driver?.user?.fullName || parcel.driverName || parcel.assignedDriverName || 'Not Assigned'}
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setShowDetailModal(false)}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer shadow-sm"
              >
                Close Details
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
});

const InnerCityAssignment = () => {
  const [allParcels, setAllParcels] = useState([]); 
  const [drivers, setDrivers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [toast, setToast] = useState({ show: false, title: '', message: '', type: 'success' });
  const [activeFilter, setActiveFilter] = useState('ALL'); 
  const [sortOrder, setSortOrder] = useState('desc'); 
  const [selectedDrivers, setSelectedDrivers] = useState({});
  const [selectedLocalDrivers, setSelectedLocalDrivers] = useState({});
  const [submittingId, setSubmittingId] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; // Updated to 5 items per page as requested

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [parcelsRes, driversRes] = await Promise.all([
        api.get('/parcels/admin/zone?deliveryType=inner-city'), 
        api.get('/drivers/available')    
      ]);
      setAllParcels(parcelsRes.data || []);
      setDrivers(driversRes.data || []);
      setSelectedDrivers({}); 
      setSelectedLocalDrivers({});
    } catch (err) {
      setToast({
        show: true,
        title: 'Failed to load data',
        message: 'Could not fetch inner city parcel and driver lists from the server.',
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const counts = useMemo(() => {
    const innerCityOnly = allParcels.filter(p => {
      const type = (p.deliveryType || p.zone || '').toLowerCase();
      return type === 'inner-city' || type === 'intra-city' || type === 'local';
    });

    return {
      total: innerCityOnly.length,
      pending: innerCityOnly.filter(p => p.status === 'PENDING').length,
      transit: innerCityOnly.filter(p => p.status === 'IN_TRANSIT' || p.status === 'PICKED_UP' || p.status === 'ASSIGNED').length,
      delivered: innerCityOnly.filter(p => p.status === 'DELIVERED').length,
      cancelled: innerCityOnly.filter(p => p.status === 'CANCELLED').length
    };
  }, [allParcels]);

  const filteredParcels = useMemo(() => {
    let result = allParcels.filter(p => {
      const type = (p.deliveryType || p.zone || '').toLowerCase();
      return type === 'inner-city' || type === 'intra-city' || type === 'local';
    });

    if (activeFilter === 'PENDING') {
      result = result.filter(p => p.status === 'PENDING');
    } else if (activeFilter === 'TRANSIT') {
      result = result.filter(p => p.status === 'IN_TRANSIT' || p.status === 'PICKED_UP' || p.status === 'ASSIGNED');
    } else if (activeFilter === 'DELIVERED') {
      result = result.filter(p => p.status === 'DELIVERED');
    } else if (activeFilter === 'CANCELLED') {
      result = result.filter(p => p.status === 'CANCELLED');
    }

    result.sort((a, b) => {
      const dateA = new Date(a.createdAt || a.id || 0).getTime();
      const dateB = new Date(b.createdAt || b.id || 0).getTime();
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [allParcels, activeFilter, sortOrder]);

  const totalPages = Math.ceil(filteredParcels.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  
  const currentParcels = useMemo(() => {
    return filteredParcels.slice(indexOfFirstItem, indexOfLastItem);
  }, [filteredParcels, indexOfFirstItem, indexOfLastItem]);

  const handleFilterChange = (filterType) => {
    setActiveFilter(filterType);
    setCurrentPage(1); 
    setSelectedDrivers({}); 
    setSelectedLocalDrivers({});
  };

  const toggleSortOrder = () => {
    setSortOrder(prev => (prev === 'desc' ? 'asc' : 'desc'));
    setCurrentPage(1);
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    setSelectedDrivers({}); 
    setSelectedLocalDrivers({});
  };

  const handleDriverSelectChange = useCallback((parcelId, driverId) => {
    setSelectedDrivers(prev => ({ ...prev, [parcelId]: driverId }));
  }, []);

  const handleLocalDriverSelectChange = useCallback((parcelId, driverId) => {
    setSelectedLocalDrivers(prev => ({ ...prev, [parcelId]: driverId }));
  }, []);
  
  const handleAssignDriver = async (parcelId) => {
    const driverProfileId = selectedDrivers[parcelId];
    if (!driverProfileId) return;

    try {
      setSubmittingId(parcelId);
      await api.put(`/parcels/${parcelId}/assign/${driverProfileId}`, {});

      setToast({
        show: true,
        title: 'Assignment Successful',
        message: 'The driver has been successfully assigned to this inner city parcel.',
        type: 'success'
      });
      
      fetchData(); 
      setTimeout(() => setToast(prev => ({ ...prev, show: false })), 3000);
    } catch (err) {
      setToast({
        show: true,
        title: 'Assignment Failed',
        message: err.response?.data?.message || 'Something went wrong while assigning the driver.',
        type: 'error'
      });
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="space-y-6 font-sans text-left max-w-7xl mx-auto w-full relative">
      
      {toast.show && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm transition-all">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-gray-100 text-center space-y-4">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto shadow-inner
              ${toast.type === 'success' ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-50 text-rose-500'}`}
            >
              {toast.type === 'success' ? <Check size={28} /> : <AlertTriangle size={28} />}
            </div>
            <div className="space-y-1">
              <h3 className="text-gray-950 font-black text-base">{toast.title}</h3>
              <p className="text-slate-600 text-xs leading-relaxed px-1">{toast.message}</p>
            </div>
            <button
              onClick={() => setToast({ ...toast, show: false })}
              className="w-full py-2.5 bg-slate-950 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer focus:outline-none"
            >
              Okay
            </button>
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl border border-amber-200 shadow-xs">
            <Building2 size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Inner City Control</h1>
            <p className="text-sm text-slate-600 mt-0.5 font-medium">Manage inner-city delivery tasks and assign drivers.</p>
          </div>
        </div>
        <button onClick={fetchData} className="px-3 py-1.5 text-xs font-bold bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>
	  
	   <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-amber-700 uppercase tracking-wider ml-2">Active Zone:</span>
          <span className="px-3 py-1.5 text-xs font-extrabold bg-amber-500 text-white rounded-lg shadow-sm inline-flex items-center gap-1.5">
            <Building2 size={13} /> Inner City / Intra-City Orders Only
          </span>
        </div>

        <button
          onClick={toggleSortOrder}
          className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs ml-auto"
        >
          <ArrowUpDown size={14} />
          {sortOrder === 'desc' ? 'Sort: Newest' : 'Sort: Oldest'}
        </button>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div onClick={() => handleFilterChange('ALL')} className={`p-5 rounded-xl border transition-all cursor-pointer shadow-sm relative ${activeFilter === 'ALL' ? 'bg-amber-50/50 border-amber-500 ring-2 ring-amber-500/20' : 'bg-white border-gray-200 hover:border-gray-300'}`}>
          <div className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase tracking-wider"><Layers size={14} /> Total Parcels</div>
          <div className="text-3xl font-black text-gray-900 mt-2">{counts.total}</div>
        </div>
        <div onClick={() => handleFilterChange('PENDING')} className={`p-5 rounded-xl border border-l-4 transition-all cursor-pointer shadow-sm relative ${activeFilter === 'PENDING' ? 'bg-amber-50/50 border-amber-500 ring-2 ring-amber-500/20' : 'bg-white border-gray-200 border-l-amber-500 hover:border-gray-300'}`}>
          <div className="flex items-center gap-2 text-xs font-black text-amber-600 uppercase tracking-wider"><Clock size={14} /> Pending</div>
          <div className="text-3xl font-black text-slate-900 mt-2">{counts.pending}</div>
        </div>
        <div onClick={() => handleFilterChange('TRANSIT')} className={`p-5 rounded-xl border border-l-4 transition-all cursor-pointer shadow-sm relative ${activeFilter === 'TRANSIT' ? 'bg-blue-50/30 border-blue-500 ring-2 ring-blue-500/20' : 'bg-white border-gray-200 border-l-blue-500 hover:border-gray-300'}`}>
          <div className="flex items-center gap-2 text-xs font-black text-blue-600 uppercase tracking-wider"><Truck size={14} /> In Transit</div>
          <div className="text-3xl font-black text-slate-900 mt-2">{counts.transit}</div>
        </div>
        <div onClick={() => handleFilterChange('DELIVERED')} className={`p-5 rounded-xl border border-l-4 transition-all cursor-pointer shadow-sm relative ${activeFilter === 'DELIVERED' ? 'bg-emerald-50/30 border-emerald-500 ring-2 ring-emerald-500/20' : 'bg-white border-gray-200 border-l-emerald-500 hover:border-gray-300'}`}>
          <div className="flex items-center gap-2 text-xs font-black text-emerald-600 uppercase tracking-wider"><CheckCircle2 size={14} /> Delivered</div>
          <div className="text-3xl font-black text-slate-900 mt-2">{counts.delivered}</div>
        </div>
        <div onClick={() => handleFilterChange('CANCELLED')} className={`p-5 rounded-xl border border-l-4 transition-all cursor-pointer shadow-sm relative ${activeFilter === 'CANCELLED' ? 'bg-rose-50/40 border-rose-500 ring-2 ring-rose-500/20' : 'bg-white border-gray-200 border-l-rose-500 hover:border-gray-300'}`}>
          <div className="flex items-center gap-2 text-xs font-black text-rose-600 uppercase tracking-wider"><XCircle size={14} /> Cancelled</div>
          <div className="text-3xl font-black text-rose-600 mt-2">{counts.cancelled}</div>
        </div>
      </div>

      {isLoading ? (
        <div className="p-12 flex justify-center items-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-gray-50/60 px-6 py-3 border-b border-gray-100 flex justify-between items-center">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
              Inner City {activeFilter === 'ALL' ? '' : activeFilter} List ({filteredParcels.length})
            </span>
            <span className="text-[11px] font-bold text-slate-400">
              Sorted by: {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
            </span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/40 border-b border-gray-100 text-slate-600 text-[11px] uppercase tracking-wider font-extrabold">
                  <th className="px-6 py-4">Tracking ID</th>
                  <th className="px-6 py-4">Parcel Info</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Driver Assignment</th>
                  <th className="px-6 py-4 text-center">Detail Box</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                {filteredParcels.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-slate-500 font-bold">
                      No matching inner city parcels found.
                    </td>
                  </tr>
                ) : (
                  currentParcels.map(parcel => (
                    <ParcelRow
                      key={parcel.id}
                      parcel={parcel}
                      drivers={drivers}
                      selectedDriverId={selectedDrivers[parcel.id]}
                      selectedLocalDriverId={selectedLocalDrivers[parcel.id]}
                      onDriverChange={handleDriverSelectChange}
                      onLocalDriverChange={handleLocalDriverSelectChange}
                      onAssign={handleAssignDriver}
                      isSubmitting={submittingId === parcel.id}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/50 px-6 py-4">
              <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs text-slate-600 font-medium">
                    Showing <span className="font-extrabold text-gray-900">{indexOfFirstItem + 1}</span> to <span className="font-extrabold text-gray-900">{Math.min(indexOfLastItem, filteredParcels.length)}</span> of <span className="font-extrabold text-gray-900">{filteredParcels.length}</span> entries
                  </p>
                </div>
                <div>
                  <nav className="inline-flex -space-x-px rounded-md shadow-xs bg-white border border-gray-200 overflow-hidden" aria-label="Pagination">
                    <button onClick={() => handlePageChange(Math.max(currentPage - 1, 1))} disabled={currentPage === 1} className="px-3 py-2 text-slate-500 hover:bg-gray-50 font-bold border-r border-gray-200 disabled:opacity-30 cursor-pointer">
                      <ArrowLeft size={12} />
                    </button>
                    {[...Array(totalPages)].map((_, index) => (
                      <button key={index + 1} onClick={() => handlePageChange(index + 1)} className={`px-4 py-2 text-xs font-extrabold border-r border-gray-200 cursor-pointer last:border-r-0 ${currentPage === index + 1 ? 'bg-amber-500 text-slate-950 font-black' : 'text-slate-700 hover:bg-gray-50'}`}>
                        {index + 1}
                      </button>
                    ))}
                    <button onClick={() => handlePageChange(Math.min(currentPage + 1, totalPages))} disabled={currentPage === totalPages} className="px-3 py-2 text-slate-500 hover:bg-gray-50 font-bold disabled:opacity-30 cursor-pointer">
                      <ArrowRight size={12} />
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default InnerCityAssignment;