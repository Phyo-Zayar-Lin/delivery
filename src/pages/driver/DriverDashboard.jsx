import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

import { 
  FileText, 
  XCircle, 
  Map, 
  CheckCircle, 
  AlertTriangle, 
  RefreshCw, 
  Power, 
  Truck, 
  ClipboardList, 
  Inbox,
  Clock,
  User,
  Phone,
  MapPin,
  X,
  Tag,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const DriverDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const searchParams = new URLSearchParams(location.search);
  const currentView = searchParams.get('view') === 'history' ? 'history' : 'active';

  const [manifests, setManifests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  // Sorting and Pagination States
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest' | 'oldest'
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5; // တစ်မျက်နှာလျှင် ၅ ခု

  const [isOnline, setIsOnline] = useState(() => {
    return localStorage.getItem('driver_is_online') === 'true';
  });

  const [historyFilter, setHistoryFilter] = useState('DELIVERED');
  const [alertModal, setAlertModal] = useState({ show: false, title: '', message: '', type: 'error' });
  const [cancelModal, setCancelModal] = useState({ show: false, parcelId: null, reason: '' });

  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedParcel, setSelectedParcel] = useState(null);

  const fetchDriverManifests = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const response = await api.get('/parcels/driver/me');
      setManifests(response.data || []);

      if (response.data && response.data.length > 0 && response.data[0].driver) {
        const backendOnline = response.data[0].driver.available;
        setIsOnline(backendOnline);
        localStorage.setItem('driver_is_online', backendOnline);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load driver tasks. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDriverManifests();
  }, []);
  
  // ဇယားတာဝန်များ filter လုပ်ခြင်း၊ sorting စီခြင်း
  const activeManifests = manifests.filter(p => p.status !== 'DELIVERED' && p.status !== 'CANCELLED');
  const completedManifests = manifests.filter(p => p.status === 'DELIVERED');
  const cancelledManifests = manifests.filter(p => p.status === 'CANCELLED');

  const rawDisplayManifests = currentView === 'active' 
    ? activeManifests 
    : (historyFilter === 'DELIVERED' ? completedManifests : cancelledManifests);

  // Sorting Logic (Newest / Oldest)
  const sortedManifests = [...rawDisplayManifests].sort((a, b) => {
    const dateA = new Date(a.createdAt || a.assignedAt || a.orderDate || 0);
    const dateB = new Date(b.createdAt || b.assignedAt || b.orderDate || 0);
    return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
  });

  // Pagination Logic (5 items per page)
  const totalPages = Math.ceil(sortedManifests.length / pageSize) || 1;
  const paginatedManifests = sortedManifests.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // မျက်နှာစာပြောင်းသည့်အခါ page ကန့်သတ်ချက်ကျော်မသွားစေရန်
  useEffect(() => {
    setCurrentPage(1);
  }, [currentView, sortOrder, manifests.length]);

  const toggleAvailability = async () => {
    const nextState = !isOnline;
    setIsOnline(nextState);
    localStorage.setItem('driver_is_online', nextState);

    try {
      await api.put(`/drivers/availability?isAvailable=${nextState}`);
    } catch (err) {
      console.warn('First availability payload failed, trying alternative syntax...');
      try {
        await api.put('/drivers/availability', null, { params: { isAvailable: nextState } });
      } catch (retryErr) {
        console.error('Network endpoint background notice:', retryErr);
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    if (amount === undefined || amount === null) return '0 MMK';
    return `${Number(amount).toLocaleString('en-US')} MMK`;
  };

  const handleStatusUpdate = async (parcelId, nextStatus, reason = null) => {
    try {
      setActionLoading(parcelId);
      const requestParams = { status: nextStatus };
      if (reason) requestParams.reason = reason;

      await api.put(`/parcels/${parcelId}/status`, null, { params: requestParams });
      await fetchDriverManifests();
      
      if (selectedParcel && selectedParcel.id === parcelId) {
        setSelectedParcel(prev => ({ ...prev, status: nextStatus }));
      }
    } catch (err) {
      setAlertModal({
        show: true,
        title: 'Action Failed',
        message: err.response?.data?.message || 'Failed to update parcel status.',
        type: 'error'
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancelClick = (parcelId) => {
    setCancelModal({ show: true, parcelId, reason: '' });
  };

  const handleExecuteCancel = () => {
    if (!cancelModal.reason.trim()) {
      setAlertModal({ show: true, title: 'Required', message: 'Please write down the reason for cancellation.', type: 'warning' });
      return;
    }
    const targetId = cancelModal.parcelId;
    const cancelReason = cancelModal.reason.trim();
    setCancelModal({ show: false, parcelId: null, reason: '' });
    handleStatusUpdate(targetId, 'CANCELLED', cancelReason);
  };

  const openParcelDetails = (parcel) => {
    setSelectedParcel(parcel);
    setIsDetailModalOpen(true);
  };

  const renderActionButtons = (parcel) => {
    const isAnyActionRunning = actionLoading !== null;
    const isCurrentAction = actionLoading === parcel.id;

    const deliveryType = parcel.deliveryType || parcel.zone || '';
    const isInterCity = deliveryType.toLowerCase() === 'inter-city' || deliveryType.toLowerCase() === 'outer-city';

    return (
      <div className="flex flex-wrap gap-1.5 justify-end items-center min-w-[280px]">
        <button
          onClick={() => openParcelDetails(parcel)}
          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-md shadow-xs cursor-pointer transition-colors whitespace-nowrap flex items-center gap-1"
        >
          <FileText className="w-3.5 h-3.5" /> Details
        </button>

        {['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'ARRIVED_AT_GATE', 'LOCAL_DRIVER_ASSIGNED', 'OUT_FOR_DELIVERY'].includes(parcel.status) && (
          <button 
            onClick={() => handleCancelClick(parcel.id)} 
            disabled={isAnyActionRunning} 
            className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold text-xs rounded-md cursor-pointer transition-colors whitespace-nowrap flex items-center gap-1"
          >
            <XCircle className="w-3.5 h-3.5" /> Cancel
          </button>
        )}

        {['PICKED_UP', 'IN_TRANSIT', 'ARRIVED_AT_GATE', 'LOCAL_DRIVER_ASSIGNED', 'OUT_FOR_DELIVERY'].includes(parcel.status) && (
          <button 
            onClick={() => navigate(`/driver/delivery/${parcel.id}?tab=map`)} 
            disabled={isAnyActionRunning} 
            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs rounded-md shadow-xs cursor-pointer transition-colors whitespace-nowrap flex items-center gap-1"
          >
            <Map className="w-3.5 h-3.5" />Map
          </button>
        )}
    
        {isInterCity ? (
          <>
            {parcel.status === 'ASSIGNED' && (
              <button onClick={() => handleStatusUpdate(parcel.id, 'PICKED_UP')} disabled={isAnyActionRunning} className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-md shadow-xs cursor-pointer transition-all whitespace-nowrap">
                {isCurrentAction ? '...' : 'Mark Picked Up'}
              </button>
            )}
            {(parcel.status === 'ARRIVED_AT_GATE' || parcel.status === 'LOCAL_DRIVER_ASSIGNED') && (
              <button onClick={() => handleStatusUpdate(parcel.id, 'OUT_FOR_DELIVERY')} disabled={isAnyActionRunning} className="px-2.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-md shadow-xs cursor-pointer transition-all whitespace-nowrap">
                {isCurrentAction ? '...' : 'Start Local Delivery'}
              </button>
            )}
            {parcel.status === 'OUT_FOR_DELIVERY' && (
              <button onClick={() => handleStatusUpdate(parcel.id, 'DELIVERED')} disabled={isAnyActionRunning} className="px-2.5 py-1.5 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-md shadow-xs cursor-pointer transition-all whitespace-nowrap">
                {isCurrentAction ? '...' : 'Set Delivered'}
              </button>
            )}
          </>
        ) : (
          <>
            {parcel.status === 'ASSIGNED' && (
              <button onClick={() => handleStatusUpdate(parcel.id, 'PICKED_UP')} disabled={isAnyActionRunning} className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-md shadow-xs cursor-pointer transition-all whitespace-nowrap">{isCurrentAction ? '...' : 'Confirm Pickup'}</button>
            )}
            {parcel.status === 'PICKED_UP' && (
              <button onClick={() => handleStatusUpdate(parcel.id, 'IN_TRANSIT')} disabled={isAnyActionRunning} className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs rounded-md shadow-xs cursor-pointer transition-all whitespace-nowrap">{isCurrentAction ? '...' : 'Start Transit'}</button>
            )}
            {parcel.status === 'IN_TRANSIT' && (
              <button onClick={() => handleStatusUpdate(parcel.id, 'DELIVERED')} disabled={isAnyActionRunning} className="px-2.5 py-1.5 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-md shadow-xs cursor-pointer transition-all whitespace-nowrap">{isCurrentAction ? '...' : 'Set Delivered'}</button>
            )}
          </>
        )}

        {parcel.status === 'DELIVERED' && (
          <span className="text-xs font-bold text-green-700 bg-green-50 px-2.5 py-1 rounded-md border border-green-200 whitespace-nowrap flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5 text-green-600" /> Completed
          </span>
        )}
        {parcel.status === 'CANCELLED' && (
          <span className="text-xs font-bold text-red-700 bg-red-50 px-2.5 py-1 rounded-md border border-red-200 whitespace-nowrap flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5 text-red-600" /> Cancelled
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 font-sans w-full max-w-full overflow-hidden block text-left">
      
      {alertModal.show && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-gray-100 text-center space-y-4">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto shadow-inner ${alertModal.type === 'warning' ? 'bg-amber-50 text-amber-500' : 'bg-rose-50 text-rose-500'}`}>
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-gray-950 font-black text-base">{alertModal.title}</h3>
              <p className="text-slate-600 text-xs leading-relaxed px-1">{alertModal.message}</p>
            </div>
            <button onClick={() => setAlertModal({ ...alertModal, show: false })} className="w-full py-2.5 bg-slate-950 hover:bg-slate-900 text-white font-bold rounded-xl text-xs cursor-pointer">OK</button>
          </div>
        </div>
      )}

      {cancelModal.show && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-gray-100 space-y-4 text-left">
            <div className="flex items-center gap-3 border-b pb-3">
              <div className="w-10 h-10 bg-red-50 text-red-600 rounded-full flex items-center justify-center shadow-inner">
                <Tag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-gray-950 font-black text-sm">Cancel Parcel Order</h3>
                <p className="text-xs text-slate-500">Please provide the reason for cancellation.</p>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-extrabold text-slate-700">Cancellation Reason</label>
              <textarea rows="3" value={cancelModal.reason} onChange={(e) => setCancelModal({ ...cancelModal, reason: e.target.value })} placeholder="Example - Unable to contact customer..." className="w-full px-3 py-2 border border-gray-200 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 bg-gray-50/50 text-gray-800 placeholder-slate-400" />
            </div>
            <div className="flex gap-2 pt-2 border-t">
              <button onClick={() => setCancelModal({ show: false, parcelId: null, reason: '' })} className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl text-xs cursor-pointer">Cancel</button>
              <button onClick={handleExecuteCancel} className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs shadow-sm shadow-red-600/10 cursor-pointer">Confirm Cancel</button>
            </div>
          </div>
        </div>
      )}

      {isDetailModalOpen && selectedParcel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-slate-100 relative text-left space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold text-amber-600 font-mono">#{selectedParcel.trackingNumber}</span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">Task Order Details</h3>
              </div>
              <button onClick={() => setIsDetailModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-50 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5 text-blue-600" /> Parcel Title
                  </span>
                  <span className="text-sm font-extrabold text-slate-900 block">{selectedParcel.title || selectedParcel.name || 'Unnamed Order'}</span>
                </div>
                <div className="text-right bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-xl">
                  <span className="text-[9px] text-emerald-600 block font-bold uppercase tracking-wider">Delivery Fee</span>
                  <span className="text-xs font-black text-emerald-700">{formatCurrency(selectedParcel.deliveryFee || selectedParcel.fee)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-b border-slate-100 py-3 bg-slate-50/70 p-3 rounded-xl">
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider flex items-center gap-1"><User className="w-3.5 h-3.5" /> Sender Name</span>
                  <span className="text-xs font-bold text-slate-900">{selectedParcel.senderName || selectedParcel.user?.fullName || '-'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> Sender Phone</span>
                  <span className="text-xs font-bold text-slate-900 text-slate-800">{selectedParcel.senderPhone || selectedParcel.user?.phoneNumber || '-'}</span>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-amber-500" /> Pickup Address</span>
                <p className="text-slate-800 bg-amber-50/40 border border-amber-100 p-2.5 rounded-lg mt-1 font-medium">{selectedParcel.pickupAddress || '-'}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t pt-3">
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider flex items-center gap-1"><User className="w-3.5 h-3.5" /> Receiver</span>
                  <span className="text-xs font-bold text-slate-900">{selectedParcel.receiverName || '-'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> Phone</span>
                  <span className="text-xs font-bold text-slate-900 text-blue-600">{selectedParcel.receiverPhone || '-'}</span>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-blue-500" /> Destination</span>
                <p className="text-slate-800 bg-blue-50/50 p-2.5 rounded-lg mt-1 font-medium">{selectedParcel.deliveryAddress || '-'}</p>
              </div>
            </div>
            
            <button onClick={() => setIsDetailModalOpen(false)} className="px-4 py-2 bg-slate-950 hover:bg-slate-900 text-white rounded-xl text-xs font-bold w-full text-center cursor-pointer">Close Details</button>
          </div>
        </div>
      )}

      {/* Dashboard Top Banner */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">Deliver Active Orders</h2>
          <p className="text-sm text-slate-600 mt-0.5">Overview of all assigned active parcel tasks across zones.</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-lg border border-gray-200">
            {/* Go Online Button */}
            <button 
              onClick={() => {
                if (!isOnline) toggleAvailability();
              }}
              className={`font-bold rounded-md text-xs px-3 py-1.5 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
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
              className={`font-bold rounded-md text-xs px-3 py-1.5 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                !isOnline 
                  ? 'bg-rose-600 text-white shadow-sm' 
                  : 'bg-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Offline
            </button>
          </div>
          <button onClick={fetchDriverManifests} disabled={isLoading} className="flex-1 sm:flex-initial inline-flex items-center justify-center font-bold rounded-lg text-xs px-4 py-2 border border-gray-300 bg-white text-slate-700 hover:bg-gray-50 transition-colors shadow-sm cursor-pointer disabled:opacity-50 whitespace-nowrap gap-1.5">
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </div>

      {error && <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg font-extrabold text-left flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> {error}</div>}

      {/* Sorting & Stats Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-3 px-4 rounded-xl border border-gray-200 shadow-sm gap-3">
        <div className="text-xs font-bold text-slate-600">
          Total Tasks: <span className="text-amber-600 font-black">{sortedManifests.length}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
            <ArrowUpDown className="w-3.5 h-3.5" /> Sort By:
          </span>
          <select 
            value={sortOrder} 
            onChange={(e) => setSortOrder(e.target.value)}
            className="bg-gray-50 border border-gray-200 text-xs font-bold text-slate-800 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="p-12 flex justify-center items-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
        </div>
      ) : sortedManifests.length === 0 ? (
        <div className="p-16 bg-white rounded-xl border border-gray-200 shadow-sm text-center space-y-3">
          <div className="w-16 h-16 bg-gray-100 text-slate-400 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <Inbox className="w-8 h-8" />
          </div>
          <h3 className="text-sm font-extrabold text-gray-900">No Active Tasks Found</h3>
        </div>
      ) : (
        <div className="w-full space-y-3">
          <div className="w-full block overflow-x-auto bg-white rounded-xl border border-gray-200 shadow-sm">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-gray-50 text-slate-700 text-[11px] uppercase font-extrabold tracking-wider border-b border-gray-200">
                  <th className="px-6 py-3.5">
                    <div className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Assigned Date</div>
                  </th>
                  <th className="px-6 py-3.5">Parcel Name</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-xs text-gray-900">
                {paginatedManifests.map((parcel) => (
                  <tr key={parcel.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-600 whitespace-nowrap">
                      {formatDate(parcel.createdAt || parcel.assignedAt || parcel.orderDate)}
                    </td>
                    <td className="px-6 py-4 text-left">
                      <div className="font-extrabold text-gray-950 text-sm max-w-[280px] truncate flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>{parcel.title || parcel.name || parcel.parcelName || 'Unnamed Order'}</span>
                      </div>
                      {parcel.description && (
                        <div className="text-[11px] font-medium text-slate-500 mt-0.5 max-w-[280px] truncate">
                          {parcel.description}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-left whitespace-nowrap">
                      <StatusBadge status={parcel.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      {renderActionButtons(parcel)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-gray-200 shadow-sm">
              <div className="text-xs font-semibold text-slate-500">
                Showing <span className="font-bold text-slate-800">{((currentPage - 1) * pageSize) + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * pageSize, sortedManifests.length)}</span> of <span className="font-bold text-slate-800">{sortedManifests.length}</span> tasks
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="p-2 border border-gray-200 rounded-lg text-slate-600 hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-slate-700 px-3">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="p-2 border border-gray-200 rounded-lg text-slate-600 hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DriverDashboard;