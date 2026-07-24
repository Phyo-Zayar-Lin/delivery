import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

import { 
  FileText, 
  XCircle, 
  CheckCircle, 
  AlertTriangle, 
  RefreshCw, 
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

const DriverOrderHistory = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [manifests, setManifests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [historyFilter, setHistoryFilter] = useState('DELIVERED'); // 'DELIVERED' or 'CANCELLED'
  const [zoneFilter, setZoneFilter] = useState('ALL'); // 'ALL', 'intra-city', 'inter-city'
  
  // 🔍 Sorting State ('NEWEST' | 'OLDEST')
  const [sortOrder, setSortOrder] = useState('NEWEST');

  // 📄 Pagination State Configuration (5 entries per page)
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedParcel, setSelectedParcel] = useState(null);

  const fetchDriverHistory = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const response = await api.get('/parcels/driver/me');
      setManifests(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load order history. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDriverHistory();
  }, []);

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

  // 🏙️ Zone Filtering logic
  const filteredByZone = manifests.filter(p => {
    if (zoneFilter === 'ALL') return true;
    const deliveryType = p.deliveryType || p.zone || 'intra-city';
    return deliveryType.toLowerCase() === zoneFilter.toLowerCase();
  });

  // Filter only completed (DELIVERED) or CANCELLED orders for history
  const completedManifests = filteredByZone.filter(p => p.status === 'DELIVERED');
  const cancelledManifests = filteredByZone.filter(p => p.status === 'CANCELLED');

  const displayManifests = historyFilter === 'DELIVERED' ? completedManifests : cancelledManifests;

  // ✨ Sorting Orders (Newest / Oldest)
  const sortedManifests = [...displayManifests].sort((a, b) => {
    const dateA = new Date(a.createdAt || a.assignedAt || a.orderDate || 0);
    const dateB = new Date(b.createdAt || b.assignedAt || b.orderDate || 0);
    if (sortOrder === 'NEWEST') {
      return dateB - dateA;
    } else {
      return dateA - dateB;
    }
  });

  // ✨ Pagination Logic to Segment Data Items by 5
  const totalPages = Math.ceil(sortedManifests.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentManifests = sortedManifests.slice(indexOfFirstItem, indexOfLastItem);

  // Helper actions to reset page index when filtering or sorting changes
  const handleHistoryFilterChange = (filterType) => {
    setHistoryFilter(filterType);
    setCurrentPage(1);
  };

  const handleZoneFilterChange = (zoneType) => {
    setZoneFilter(zoneType);
    setCurrentPage(1);
  };

  const handleSortChange = (e) => {
    setSortOrder(e.target.value);
    setCurrentPage(1);
  };

  const openParcelDetails = (parcel) => {
    setSelectedParcel(parcel);
    setIsDetailModalOpen(true);
  };

  return (
    <div className="space-y-6 font-sans w-full max-w-full overflow-hidden block text-left">
      
      {/* 🔍 DETAIL MODAL */}
      {isDetailModalOpen && selectedParcel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-slate-100 relative text-left space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold text-amber-600 font-mono">#{selectedParcel.trackingNumber}</span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">History Record Details</h3>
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

              {selectedParcel.status === 'CANCELLED' && selectedParcel.cancellationReason && (
                <div className="bg-rose-50 border border-rose-200 p-2.5 rounded-lg">
                  <span className="text-[10px] text-rose-600 block font-bold uppercase tracking-wider">Cancellation Reason</span>
                  <p className="text-rose-700 font-medium mt-0.5">{selectedParcel.cancellationReason}</p>
                </div>
              )}
            </div>
            
            <button onClick={() => setIsDetailModalOpen(false)} className="px-4 py-2 bg-slate-950 hover:bg-slate-900 text-white rounded-xl text-xs font-bold w-full text-center cursor-pointer">Close Details</button>
          </div>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-slate-100 text-slate-700 rounded-lg">
              <ClipboardList className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Order Histories Log</h2>
          </div>
          <p className="text-sm text-slate-600 mt-0.5">Review all your past completed deliveries and cancelled records.</p>
        </div>
        <button onClick={fetchDriverHistory} disabled={isLoading} className="inline-flex items-center justify-center font-bold rounded-lg text-xs px-4 py-2 border border-gray-300 bg-white text-slate-700 hover:bg-gray-50 transition-colors shadow-sm cursor-pointer disabled:opacity-50 whitespace-nowrap gap-1.5">
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Filter Row: Status Type, Zone Filter & Sorting Bar */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3 bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
        
        {/* Delivered vs Cancelled Toggle */}
        <div className="flex justify-start gap-1 bg-slate-100 p-1 rounded-xl border border-gray-200 w-full sm:w-auto">
          <button 
            onClick={() => handleHistoryFilterChange('DELIVERED')} 
            className={`flex-1 sm:flex-initial text-center py-1.5 px-4 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${historyFilter === 'DELIVERED' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <CheckCircle size={14} className="text-green-600" /> Delivered ({completedManifests.length})
          </button>
          <button 
            onClick={() => handleHistoryFilterChange('CANCELLED')} 
            className={`flex-1 sm:flex-initial text-center py-1.5 px-4 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${historyFilter === 'CANCELLED' ? 'bg-white text-red-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <XCircle size={14} className="text-red-600" /> Cancelled ({cancelledManifests.length})
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
          {/* Zone Selector Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-xs font-extrabold text-slate-500 whitespace-nowrap">Zone:</span>
            <button 
              onClick={() => handleZoneFilterChange('ALL')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${zoneFilter === 'ALL' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              All Zones
            </button>
            <button 
              onClick={() => handleZoneFilterChange('intra-city')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${zoneFilter === 'intra-city' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              🏙️ Inner City
            </button>
            <button 
              onClick={() => handleZoneFilterChange('inter-city')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${zoneFilter === 'inter-city' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              🛣️ Outer City
            </button>
          </div>

          {/* Sorting Dropdown */}
          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl shadow-xs">
            <ArrowUpDown size={14} className="text-slate-400" />
            <span className="text-xs font-semibold text-slate-500">Sort:</span>
            <select
              value={sortOrder}
              onChange={handleSortChange}
              className="text-xs font-bold text-slate-800 bg-transparent outline-none cursor-pointer pr-1"
            >
              <option value="NEWEST">Newest First</option>
              <option value="OLDEST">Oldest First</option>
            </select>
          </div>
        </div>

      </div>

      {error && <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg font-extrabold text-left flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> {error}</div>}

      {/* Table Data View */}
      {isLoading ? (
        <div className="p-12 flex justify-center items-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
        </div>
      ) : sortedManifests.length === 0 ? (
        <div className="p-16 bg-white rounded-xl border border-gray-200 shadow-sm text-center space-y-3">
          <div className="w-16 h-16 bg-gray-100 text-slate-400 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <Inbox className="w-8 h-8" />
          </div>
          <h3 className="text-sm font-extrabold text-gray-900">No History Records Found</h3>
          <p className="text-xs text-slate-500">There are no {historyFilter.toLowerCase()} tasks recorded under this filter.</p>
        </div>
      ) : (
        <div className="w-full bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-gray-50 text-slate-700 text-[11px] uppercase font-extrabold tracking-wider border-b border-gray-200">
                  <th className="px-6 py-3.5">
                    <div className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Date Logged</div>
                  </th>
                  <th className="px-6 py-3.5">Parcel Name</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-xs text-gray-900">
                {currentManifests.map((parcel) => (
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
                      <button
                        onClick={() => openParcelDetails(parcel)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-md shadow-xs cursor-pointer transition-colors inline-flex items-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5" /> View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controllers */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-6 py-4">
              {/* Mobile View Navigation Buttons */}
              <div className="flex flex-1 justify-between sm:hidden">
                <button
                  onClick={() => {
                    setCurrentPage(prev => Math.max(prev - 1, 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  disabled={currentPage === 1}
                  className="px-4 py-2 text-xs font-bold border border-slate-300 rounded-md bg-white text-slate-700 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
                >
                  <ChevronLeft size={14} /> Previous
                </button>
                <button
                  onClick={() => {
                    setCurrentPage(prev => Math.min(prev + 1, totalPages));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  disabled={currentPage === totalPages}
                  className="ml-3 px-4 py-2 text-xs font-bold border border-slate-300 rounded-md bg-white text-slate-700 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>

              {/* Desktop View Pagination Detail & Page Switcher */}
              <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs text-slate-600 font-medium">
                    Showing <span className="font-extrabold text-slate-900">{indexOfFirstItem + 1}</span> to <span className="font-extrabold text-slate-900">{Math.min(indexOfLastItem, sortedManifests.length)}</span> of <span className="font-extrabold text-slate-900">{sortedManifests.length}</span> records
                  </p>
                </div>
                <div>
                  <nav className="inline-flex -space-x-px rounded-md shadow-xs bg-white border border-slate-200 overflow-hidden" aria-label="Pagination">
                    {/* Backward Button */}
                    <button
                      onClick={() => {
                        setCurrentPage(prev => Math.max(prev - 1, 1));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      disabled={currentPage === 1}
                      className="px-3 py-2 text-slate-500 hover:bg-slate-50 font-bold border-r border-slate-200 disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    
                    {/* Number List */}
                    {[...Array(totalPages)].map((_, index) => (
                      <button
                        key={index + 1}
                        onClick={() => {
                          setCurrentPage(index + 1);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`px-4 py-2 text-xs font-extrabold border-r border-slate-200 cursor-pointer last:border-r-0 ${
                          currentPage === index + 1
                            ? 'bg-amber-500 text-slate-950 font-black'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {index + 1}
                      </button>
                    ))}

                    {/* Forward Button */}
                    <button
                      onClick={() => {
                        setCurrentPage(prev => Math.min(prev + 1, totalPages));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      disabled={currentPage === totalPages}
                      className="px-3 py-2 text-slate-500 hover:bg-slate-50 font-bold disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronRight size={14} />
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

export default DriverOrderHistory;