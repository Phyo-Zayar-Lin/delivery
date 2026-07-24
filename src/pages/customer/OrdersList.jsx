import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpDown, ChevronLeft, ChevronRight, Eye, X, Plus } from 'lucide-react';
import api from '../../services/api';

export const OrdersList = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Active Filter Tab: 'intra-city' | 'inter-city'
  const [deliveryFilter, setDeliveryFilter] = useState('intra-city');
  
  // Sorting State ('NEWEST' | 'OLDEST')
  const [sortOrder, setSortOrder] = useState('NEWEST');

  // Pagination State Configuration (5 entries per page)
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedParcel, setSelectedParcel] = useState(null);

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        const response = await api.get('/parcels/customer/me');
        setOrders(response.data || []);
      } catch (err) {
        setError('Failed to retrieve your parcel records. Please refresh the page or try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMyOrders();
  }, []);

  // Filter out non-active orders
  const activeOrders = orders.filter(
    (parcel) => parcel.status !== 'DELIVERED' && parcel.status !== 'CANCELLED'
  );

  /**
   * Helper method to determine if a parcel is intra-city or inter-city.
   */
  const getZoneType = (parcel) => {
    const rawType = parcel.deliveryType || parcel.zone || parcel.zoneType;
    if (rawType) {
      const lowerType = rawType.toLowerCase().trim();
      if (lowerType.includes('intra') || lowerType.includes('inner')) return 'intra-city';
      if (lowerType.includes('inter') || lowerType.includes('outer')) return 'inter-city';
    }

    // Fallback Address Checker
    const address = (parcel.deliveryAddress || '').toLowerCase();
    const innerCityKeywords = ['yangon', 'pathein', 'ရန်ကုန်', 'ပုသိမ်'];
    const isInner = innerCityKeywords.some((keyword) => address.includes(keyword));

    return isInner ? 'intra-city' : 'inter-city';
  };

  // Counts for tabs
  const intraCityCount = activeOrders.filter((p) => getZoneType(p) === 'intra-city').length;
  const interCityCount = activeOrders.filter((p) => getZoneType(p) === 'inter-city').length;

  // Active filtered list
  const filteredOrders = activeOrders.filter((parcel) => {
    return getZoneType(parcel) === deliveryFilter;
  });

  // Sorting Orders (Newest / Oldest)
  const sortedOrders = [...filteredOrders].sort((a, b) => {
    const dateA = new Date(a.createdAt || a.id || 0);
    const dateB = new Date(b.createdAt || b.id || 0);
    if (sortOrder === 'NEWEST') {
      return dateB - dateA;
    } else {
      return dateA - dateB;
    }
  });

  // Pagination Logic to Segment Data Items by 5
  const totalPages = Math.ceil(sortedOrders.length / itemsPerPage) || 1;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentOrders = sortedOrders.slice(indexOfFirstItem, indexOfLastItem);

  // Helper actions to reset page index when filtering or sorting changes
  const handleTabChange = (filterType) => {
    setDeliveryFilter(filterType);
    setCurrentPage(1);
  };

  const handleSortChange = (e) => {
    setSortOrder(e.target.value);
    setCurrentPage(1);
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      PENDING: { bg: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Pending' },
      ASSIGNED: { bg: 'bg-purple-50 text-purple-700 border-purple-200', label: 'Driver Assigned' },
      PICKED_UP: { bg: 'bg-blue-50 text-blue-700 border-blue-200', label: 'Picked Up' },
      IN_TRANSIT: { bg: 'bg-indigo-50 text-indigo-700 border-indigo-200', label: 'In Transit' },
    };
    const current = statusMap[status] || { bg: 'bg-slate-50 text-slate-700 border-slate-200', label: status };
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${current.bg}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
        {current.label}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const openDetails = (parcel) => {
    setSelectedParcel(parcel);
    setIsModalOpen(true);
  };

  return (
    <div className="w-full p-4 md:p-6 mx-auto max-w-7xl font-sans text-left">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 md:text-2xl">My Delivery Orders</h1>
          <p className="text-sm text-slate-500 mt-1">Active parcel orders currently in progress</p>
        </div>
        <Link 
          to="/customer/create-order"
          className="inline-flex items-center justify-center gap-2 font-medium text-sm px-4 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-all duration-200 active:scale-95 shadow-sm self-start sm:self-center cursor-pointer"
        >
          <Plus size={16} />
          Create New Order
        </Link>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl font-medium flex items-center gap-2">
          <span>{error}</span>
        </div>
      )}

      {/* Dynamic Zone Filter Tabs & Sorting Bar */}
      {!isLoading && activeOrders.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleTabChange('intra-city')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                deliveryFilter === 'intra-city'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>Inner-City Orders</span>
              <span className={`text-xs px-2 py-0.5 rounded-md font-bold ${
                deliveryFilter === 'intra-city' ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-700'
              }`}>
                {intraCityCount}
              </span>
            </button>

            <button
              onClick={() => handleTabChange('inter-city')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                deliveryFilter === 'inter-city'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>Outer-City Orders</span>
              <span className={`text-xs px-2 py-0.5 rounded-md font-bold ${
                deliveryFilter === 'inter-city' ? 'bg-white/20 text-white' : 'bg-blue-50 text-blue-700'
              }`}>
                {interCityCount}
              </span>
            </button>
          </div>

          {/* Sorting Dropdown */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-2 rounded-xl shadow-xs">
              <ArrowUpDown size={14} className="text-slate-400" />
              <span className="text-xs font-semibold text-slate-500">Sort by:</span>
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
      )}

      {/* Main Content Area */}
      {isLoading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-xs flex flex-col items-center justify-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
          <span className="text-sm font-medium text-slate-500">Retrieving order manifests from system database...</span>
        </div>
      ) : activeOrders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-xs max-w-md mx-auto mt-8">
          <h3 className="text-base font-bold text-slate-900">No Active Parcels Found</h3>
          <p className="text-sm text-slate-500 mt-1 mb-6">You do not have any pending or dispatch-ready delivery manifests at this time.</p>
          <Link to="/customer/create-order">
            <span className="inline-flex items-center justify-center font-medium text-sm px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-all cursor-pointer">
              Place an Order
            </span>
          </Link>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-xs mt-4">
          <p className="text-sm text-slate-500 font-medium">
            No order manifests match the currently selected category ({deliveryFilter === 'intra-city' ? 'Inner-City' : 'Outer-City'}).
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-600">
              <thead className="text-xs text-slate-700 bg-slate-50 border-b border-slate-200 uppercase tracking-wider font-semibold">
                <tr>
                  <th scope="col" className="px-6 py-4">Tracking ID</th>
                  <th scope="col" className="px-6 py-4">Parcel Title</th>
                  <th scope="col" className="px-6 py-4">Delivery Fee</th>
                  <th scope="col" className="px-6 py-4">Status</th>
                  <th scope="col" className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {currentOrders.map((parcel) => (
                  <tr key={parcel.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-blue-600">#{parcel.trackingNumber || parcel.id}</td>
                    <td className="px-6 py-4 font-medium text-slate-900 truncate max-w-[200px]">{parcel.title}</td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-bold text-emerald-600">
                        {parcel.deliveryFee ? parcel.deliveryFee.toLocaleString() : (parcel.fee || '0')} MMK
                      </span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(parcel.status)}</td>
                    
                    <td className="px-6 py-4 text-center whitespace-nowrap flex items-center justify-center gap-2">
                      <button
                        onClick={() => openDetails(parcel)}
                        className="text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-md transition-colors cursor-pointer inline-flex items-center gap-1"
                      >
                        <Eye size={13} /> Details
                      </button>
                      <button
                        onClick={() => navigate(`/customer/track/${parcel.trackingNumber || parcel.id}`)}
                        className="text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-md transition-colors cursor-pointer shadow-xs"
                      >
                        Track Live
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

              <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs text-slate-600 font-medium">
                    Showing <span className="font-extrabold text-slate-900">{indexOfFirstItem + 1}</span> to <span className="font-extrabold text-slate-900">{Math.min(indexOfLastItem, sortedOrders.length)}</span> of <span className="font-extrabold text-slate-900">{sortedOrders.length}</span> orders
                  </p>
                </div>
                <div>
                  <nav className="inline-flex -space-x-px rounded-md shadow-xs bg-white border border-slate-200 overflow-hidden" aria-label="Pagination">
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

      {/* Details Pop-Up Modal Interface */}
      {isModalOpen && selectedParcel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl border border-slate-100 relative text-left space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold text-blue-600 font-mono">#{selectedParcel.trackingNumber || selectedParcel.id}</span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">Parcel Details</h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <span className="text-slate-400 block font-medium uppercase tracking-wider">Parcel Title</span>
                <span className="text-sm font-semibold text-slate-900">{selectedParcel.title}</span>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-b border-slate-50 py-3">
                <div>
                  <span className="text-slate-400 block font-medium uppercase tracking-wider">Receiver Name</span>
                  <span className="text-sm font-semibold text-slate-900">{selectedParcel.receiverName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium uppercase tracking-wider">Receiver Phone</span>
                  <span className="text-sm font-semibold text-slate-900">{selectedParcel.receiverPhone || selectedParcel.phone}</span>
                </div>
              </div>

              <div>
                <span className="text-slate-400 block font-medium uppercase tracking-wider">Drop-off Address</span>
                <p className="text-sm font-medium text-slate-800 bg-slate-50 p-3 rounded-xl mt-1 leading-relaxed border border-slate-100">
                  {selectedParcel.deliveryAddress}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <span className="text-slate-400 block font-medium uppercase tracking-wider">Order Date</span>
                  <span className="text-sm font-semibold text-slate-700">{formatDate(selectedParcel.createdAt)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium uppercase tracking-wider">Delivery Zone</span>
                  <span className={`text-xs px-2 py-0.5 rounded-md font-bold inline-block mt-0.5 ${
                    getZoneType(selectedParcel) === 'intra-city' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'
                  }`}>
                    {getZoneType(selectedParcel) === 'intra-city' ? 'Inner-City' : 'Outer-City'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition-all cursor-pointer shadow-sm w-full text-center"
              >
                Close Details
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default OrdersList;