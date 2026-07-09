/* src/pages/customer/OrdersList.jsx */
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';

export const OrdersList = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Backend ထံမှ သက်ဆိုင်ရာ Customer ၏ ပါဆယ်ဒေတာများကို ဆွဲယူခြင်း
  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        // Backend Endpoint: GET /api/parcels/customer/me
        const response = await api.get('/parcels/customer/me');
        setOrders(response.data);
      } catch (err) {
        setError('ပါဆယ်ပို့ဆောင်မှုမှတ်တမ်းများအား ဆွဲယူရာတွင် အမှားအယွင်းရှိနေပါသည်။ ကျေးဇူးပြု၍ Refresh ပြုလုပ်ပေးပါ။');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMyOrders();
  }, []);

  // Backend ParcelStatus Enum အလိုက် အရောင်များနှင့် UI Indicators များကို သတ်မှတ်ခြင်း
  const getStatusBadge = (status) => {
    const statusMap = {
      PENDING: { bg: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Pending' },
      ASSIGNED: { bg: 'bg-purple-50 text-purple-700 border-purple-200', label: 'Driver Assigned' },
      PICKED_UP: { bg: 'bg-blue-50 text-blue-700 border-blue-200', label: 'Picked Up' },
      IN_TRANSIT: { bg: 'bg-indigo-50 text-indigo-700 border-indigo-200', label: 'In Transit 🚀' },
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

  // နေ့စွဲအချိန် ပုံစံများကို ဖတ်ရလွယ်ကူအောင် ပြောင်းလဲပေးသည့် Helper
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="w-full p-4 md:p-6 mx-auto max-w-7xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 border-b border-slate-100 pb-5 text-left">
        <div>
          <h1 className="text-xl font-bold text-slate-900 md:text-2xl">My Delivery Orders</h1>
          <p className="text-sm text-slate-500 mt-1">သင်တင်သွင်းထားသော ပါဆယ်အော်ဒါများနှင့် ၎င်းတို့၏ လက်ရှိအခြေအနေများ</p>
        </div>
        
        {/* အော်ဒါအသစ်တင်ရန် အမြန်သွားခလုတ် */}
        <Link 
          to="/customer/create-order"
          className="inline-flex items-center justify-center gap-2 font-medium text-sm px-4 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-all duration-200 active:scale-95 shadow-sm self-start sm:self-center cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Ship New Parcel
        </Link>
      </div>

      {/* Error Bar */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl font-medium text-left flex items-center gap-2">
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* LOADING STATE VIEW */}
      {isLoading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-xs flex flex-col items-center justify-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
          <span className="text-sm font-medium text-slate-500">စနစ်တွင်းမှ ပါဆယ်မှတ်တမ်းများအား ဆွဲယူနေပါသည်...</span>
        </div>
      ) : orders.length === 0 ? (
        
        /* EMPTY STATE VIEW */
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-xs max-w-md mx-auto mt-8">
          <div className="w-12 h-12 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <h3 className="text-base font-bold text-slate-900">ပါဆယ်အော်ဒါ မရှိသေးပါ</h3>
          <p className="text-sm text-slate-500 mt-1 mb-6">သင်သည် စနစ်အတွင်းသို့ မည်သည့်ပါဆယ်ပို့ဆောင်မှုအော်ဒါမှ တင်သွင်းထားခြင်း မရှိသေးပါ။</p>
          <Link to="/customer/create-order">
            <span className="inline-flex items-center justify-center font-medium text-sm px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-all cursor-pointer">
              ပထမဆုံးအော်ဒါ တင်မည်
            </span>
          </Link>
        </div>
      ) : (
        
        /* DATA TABLE MANIFEST ROSTER */
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-600">
              <thead className="text-xs text-slate-700 bg-slate-50 border-b border-slate-200 uppercase tracking-wider font-semibold">
                <tr>
                  <th scope="col" className="px-6 py-4">Tracking ID</th>
                  <th scope="col" className="px-6 py-4">Parcel Title</th>
                  <th scope="col" className="px-6 py-4">Recipient</th>
                  <th scope="col" className="px-6 py-4">Drop-off Address</th>
                  <th scope="col" className="px-6 py-4">Date Logged</th>
                  <th scope="col" className="px-6 py-4">Status</th>
                  <th scope="col" className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {orders.map((parcel) => (
                  <tr key={parcel.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-blue-600">
                      #{parcel.trackingNumber}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900 max-w-[180px] truncate">
                      {parcel.title}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{parcel.receiverName}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{parcel.receiverPhone}</div>
                    </td>
                    <td className="px-6 py-4 max-w-[220px] truncate" title={parcel.deliveryAddress}>
                      {parcel.deliveryAddress}
                    </td>
                    <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                      {formatDate(parcel.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(parcel.status)}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => navigate(`/customer/track/${parcel.trackingNumber}`)}
                        className="text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-md transition-colors cursor-pointer"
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
    </div>
  );
};

export default OrdersList;