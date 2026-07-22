import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';

export const OrdersList = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Active Filter Tab: 'intra-city' | 'inter-city' (Backend ပုံစံအတိုင်း အသေးဖြင့် ညှိထားသည်)
  const [deliveryFilter, setDeliveryFilter] = useState('intra-city');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedParcel, setSelectedParcel] = useState(null);

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        const response = await api.get('/parcels/customer/me');
        setOrders(response.data);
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
   * Backend နှင့် 100% ကိုက်ညီစေရန် Lowercase ('intra-city' / 'inter-city') ဖြင့် စစ်ဆေးပေးခြင်း။
   */
  const getZoneType = (parcel) => {
    const rawType = parcel.deliveryType || parcel.zoneType;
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
    <div className="w-full p-4 md:p-6 mx-auto max-w-7xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 border-b border-slate-100 pb-5 text-left">
        <div>
          <h1 className="text-xl font-bold text-slate-900 md:text-2xl">My Delivery Orders</h1>
          <p className="text-sm text-slate-500 mt-1">Active parcel orders currently in progress</p>
        </div>
        <Link 
          to="/customer/create-order"
          className="inline-flex items-center justify-center gap-2 font-medium text-sm px-4 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-all duration-200 active:scale-95 shadow-sm self-start sm:self-center cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Create New Order
        </Link>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl font-medium text-left flex items-center gap-2">
          <span>{error}</span>
        </div>
      )}

      {/* Dynamic Zone Filter Tabs */}
      {!isLoading && activeOrders.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-6">
          <button
            onClick={() => setDeliveryFilter('intra-city')}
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
            onClick={() => setDeliveryFilter('inter-city')}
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
                {filteredOrders.map((parcel) => (
                  <tr key={parcel.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-blue-600">#{parcel.trackingNumber}</td>
                    <td className="px-6 py-4 font-medium text-slate-900 truncate max-w-[200px]">{parcel.title}</td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-bold text-emerald-600">
                        {parcel.deliveryFee ? parcel.deliveryFee.toLocaleString() : '0'} MMK
                      </span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(parcel.status)}</td>
                    
                    <td className="px-6 py-4 text-center whitespace-nowrap flex items-center justify-center gap-2">
                      <button
                        onClick={() => openDetails(parcel)}
                        className="text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-md transition-colors cursor-pointer"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => navigate(`/customer/track/${parcel.trackingNumber}`)}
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
        </div>
      )}

      {/* Details Pop-Up Modal Interface */}
      {isModalOpen && selectedParcel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-fadeIn">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl border border-slate-100 relative text-left">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div>
                <span className="text-xs font-bold text-blue-600 font-mono">#{selectedParcel.trackingNumber}</span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">Parcel Details</h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body Info */}
            <div className="space-y-4">
              <div>
                <span className="text-xs text-slate-400 block font-medium uppercase tracking-wider">Parcel Title</span>
                <span className="text-sm font-semibold text-slate-900">{selectedParcel.title}</span>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-b border-slate-50 py-3">
                <div>
                  <span className="text-xs text-slate-400 block font-medium uppercase tracking-wider">Receiver Name</span>
                  <span className="text-sm font-semibold text-slate-900">{selectedParcel.receiverName}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block font-medium uppercase tracking-wider">Receiver Phone</span>
                  <span className="text-sm font-semibold text-slate-900">{selectedParcel.receiverPhone}</span>
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 block font-medium uppercase tracking-wider">Drop-off Address</span>
                <p className="text-sm font-medium text-slate-800 bg-slate-50 p-3 rounded-xl mt-1 leading-relaxed border border-slate-100">
                  {selectedParcel.deliveryAddress}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <span className="text-xs text-slate-400 block font-medium uppercase tracking-wider">Order Date</span>
                  <span className="text-sm font-semibold text-slate-700">{formatDate(selectedParcel.createdAt)}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block font-medium uppercase tracking-wider">Delivery Zone</span>
                  <span className={`text-xs px-2 py-0.5 rounded-md font-bold inline-block mt-0.5 ${
                    getZoneType(selectedParcel) === 'intra-city' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'
                  }`}>
                    {getZoneType(selectedParcel) === 'intra-city' ? 'Inner-City' : 'Outer-City'}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition-all cursor-pointer shadow-sm w-full sm:w-auto text-center"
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