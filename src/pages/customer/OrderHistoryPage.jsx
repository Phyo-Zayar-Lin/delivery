import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, X, XCircle, ArrowUpDown, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import api from '../../services/api';

export const OrderHistoryPage = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // 🔍 Filter & Sorting States
  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL' | 'DELIVERED' | 'CANCELLED'
  const [sortOrder, setSortOrder] = useState('NEWEST'); // 'NEWEST' | 'OLDEST'

  // Pagination State Configuration (5 entries per page)
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // 🔍 Detail Modal အတွက် state
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        const response = await api.get('/parcels/customer/me');
        setOrders(response.data);
      } catch (err) {
        setError('ပါဆယ်ပို့ဆောင်မှုမှတ်တမ်းများအား ဆွဲယူရာတွင် အမှားအယွင်းရှိနေပါသည်။');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMyOrders();
  }, []);

  // ✨ DELIVERED သို့မဟုတ် CANCELLED ဖြစ်သွားသော Completed Orders များကို စစ်ထုတ်ခြင်း
  const completedOrders = orders.filter(
    (parcel) => parcel.status === 'DELIVERED' || parcel.status === 'CANCELLED'
  );

  // ✨ Tab အလိုက် Filtering လုပ်ခြင်း (All, Delivered, Cancelled)
  const filteredOrders = completedOrders.filter((parcel) => {
    if (activeTab === 'DELIVERED') return parcel.status === 'DELIVERED';
    if (activeTab === 'CANCELLED') return parcel.status === 'CANCELLED';
    return true; // 'ALL'
  });

  // ✨ Sorting လုပ်ခြင်း (Newest / Oldest)
  const historyOrders = [...filteredOrders].sort((a, b) => {
    const dateA = new Date(a.createdAt || 0);
    const dateB = new Date(b.createdAt || 0);
    if (sortOrder === 'NEWEST') {
      return dateB - dateA; // အသစ်ဆုံး အပေါ်ရောက်
    } else {
      return dateA - dateB; // အဟောင်းဆုံး အပေါ်ရောက်
    }
  });

  // ✨ Pagination Logic to Segment Data Items by 5
  const totalPages = Math.ceil(historyOrders.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentOrders = historyOrders.slice(indexOfFirstItem, indexOfLastItem);

  // Helper actions to reset page index when filtering or sorting changes
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  const handleSortChange = (e) => {
    setSortOrder(e.target.value);
    setCurrentPage(1);
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      DELIVERED: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Delivered ✓' },
      CANCELLED: { bg: 'bg-red-50 text-red-700 border-red-200', label: 'Cancelled ✕' },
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

  return (
    <div className="w-full p-4 md:p-6 mx-auto max-w-7xl relative text-left">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 md:text-2xl">My Order History</h1>
          <p className="text-sm text-slate-500 mt-1">History of your completed or cancelled delivery orders</p>
        </div>
      </div>

      {/* ✨ Filter Tabs & Sorting Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-100/80 p-1 rounded-xl w-fit border border-slate-200/60">
          <button
            onClick={() => handleTabChange('ALL')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'ALL'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            All ({completedOrders.length})
          </button>
          <button
            onClick={() => handleTabChange('DELIVERED')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'DELIVERED'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Delivered ({completedOrders.filter(o => o.status === 'DELIVERED').length})
          </button>
          <button
            onClick={() => handleTabChange('CANCELLED')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'CANCELLED'
                ? 'bg-white text-red-700 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Cancelled ({completedOrders.filter(o => o.status === 'CANCELLED').length})
          </button>
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-xs">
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

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl font-medium flex items-center gap-2">
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-xs flex flex-col items-center justify-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
          <span className="text-sm font-medium text-slate-500">စနစ်တွင်းမှ ပါဆယ်မှတ်တမ်းများအား ဆွဲယူနေပါသည်...</span>
        </div>
      ) : historyOrders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-xs max-w-md mx-auto mt-8">
          <div className="w-12 h-12 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <Inbox size={24} />
          </div>
          <h3 className="text-base font-bold text-slate-900">မှတ်တမ်းမရှိသေးပါ</h3>
          <p className="text-sm text-slate-500 mt-1">ရွေးချယ်ထားသော အချက်အလက်အပေါ် မူတည်၍ ပါဆယ်မှတ်တမ်းများ မရှိသေးပါ။</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-600">
              <thead className="text-xs text-slate-700 bg-slate-50 border-b border-slate-200 uppercase tracking-wider font-semibold">
                <tr>
                  <th scope="col" className="px-6 py-4">Tracking ID</th>
                  <th scope="col" className="px-6 py-4">Parcel Title</th>
                  <th scope="col" className="px-6 py-4">Receiver</th>
                  <th scope="col" className="px-6 py-4">Ordered Date</th>
                  <th scope="col" className="px-6 py-4">Status</th>
                  <th scope="col" className="px-6 py-4 text-center">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {currentOrders.map((parcel) => (
                  <tr key={parcel.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-amber-600">#{parcel.trackingNumber || parcel.id}</td>
                    <td className="px-6 py-4 font-medium text-slate-900 max-w-[180px] truncate">{parcel.title}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{parcel.receiverName}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{parcel.receiverPhone}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 whitespace-nowrap">{formatDate(parcel.createdAt)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(parcel.status)}</td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <button
                        onClick={() => setSelectedOrder(parcel)}
                        className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-md transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Eye size={13} /> Detail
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
                    Showing <span className="font-extrabold text-slate-900">{indexOfFirstItem + 1}</span> to <span className="font-extrabold text-slate-900">{Math.min(indexOfLastItem, historyOrders.length)}</span> of <span className="font-extrabold text-slate-900">{historyOrders.length}</span> orders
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

      {/* 📦 ORDER DETAIL MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-xs transition-all">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-gray-100 overflow-hidden text-left relative p-6 space-y-4 animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
            
            {/* Top Tracking & Close */}
            <div className="flex justify-between items-start">
              <div>
                <span className="font-mono font-bold text-xs text-slate-400 tracking-wider">
                  #{selectedOrder.trackingNumber || selectedOrder.id}
                </span>
                <h3 className="text-lg font-black text-gray-900 mt-0.5">Order Detail</h3>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Parcel Title */}
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Parcel Title</span>
              <div className="text-sm font-extrabold text-gray-900">{selectedOrder.title || 'N/A'}</div>
            </div>

            {/* Status & Cancel Reason if applicable */}
            {selectedOrder.status === 'CANCELLED' && selectedOrder.reason && (
              <div className="bg-rose-50/70 p-3.5 rounded-xl border border-rose-200 space-y-1.5">
                <span className="text-[10px] font-black text-rose-700 uppercase tracking-widest block flex items-center gap-1">
                  <XCircle size={13} className="text-rose-600" /> Cancellation Reason
                </span>
                <p className="text-xs font-semibold text-rose-900 leading-relaxed bg-white/60 p-2.5 rounded-lg border border-rose-100">
                  {selectedOrder.reason}
                </p>
              </div>
            )}

            {/* Receiver Information Box */}
            <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100 space-y-3">
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest block">Receiver Information</span>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Receiver Name</span>
                  <div className="text-xs font-bold text-gray-900">{selectedOrder.receiverName || 'N/A'}</div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Receiver Phone</span>
                  <div className="text-xs font-bold text-gray-900">{selectedOrder.receiverPhone || selectedOrder.phone || 'N/A'}</div>
                </div>
              </div>
            </div>

            {/* Addresses */}
            <div className="space-y-3">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Pickup Address (From)</span>
                <div className="text-xs font-medium text-slate-700 leading-relaxed bg-slate-50/60 p-2.5 rounded-lg border border-gray-100">{selectedOrder.pickupAddress || 'N/A'}</div>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Drop-off Address (To)</span>
                <div className="text-xs font-medium text-slate-700 leading-relaxed bg-slate-50/60 p-2.5 rounded-lg border border-gray-100">{selectedOrder.deliveryAddress || 'N/A'}</div>
              </div>
            </div>

            {/* Date & Fee */}
            <div className="grid grid-cols-2 gap-4 pt-1 border-t border-gray-100">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Order Date</span>
                <div className="text-xs font-bold text-gray-800">
                  {formatDate(selectedOrder.createdAt)}
                </div>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Delivery Fee</span>
                <div className="text-xs font-black text-emerald-700">
                  {selectedOrder.deliveryFee ? selectedOrder.deliveryFee.toLocaleString() : (selectedOrder.fee || selectedOrder.price || '0')} Ks
                </div>
              </div>
            </div>

            {/* Close Button */}
            <div className="pt-2">
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer shadow-sm"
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

export default OrderHistoryPage;