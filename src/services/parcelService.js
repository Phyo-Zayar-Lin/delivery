import api from './api'; // 👈 အလုပ်လုပ်ပြီးသား ဗဟို api.js instance ကို ယူသုံးထားသည်

export const parcelService = {
  
  // 🎯 1. Guest/Public Tracking (Login မလိုဘဲ အပြင်ကနေ တိုက်ရိုက်ရှာဖွေရန်)
  trackParcelPublic: async (trackingNumber) => {
    try {
      // ဗဟို api instance ကိုပဲ သုံးမယ်၊ ဒါပေမဲ့ interceptor က ထည့်ပေးမယ့် Token ကြောင့် 
      // Error မတက်အောင် `skipAuth: true` သို့မဟုတ် custom header ပုံစံဖြင့် လှမ်းပို့ပြီး စိတ်ချရအောင် လုပ်ထားပါတယ်
      const response = await api.get(`/parcels/public/track/${encodeURIComponent(trackingNumber)}`, {
        headers: {
          // တကယ်လို့ ဗဟို api ရဲ့ interceptor ထဲမှာ token ပါနေရင် public api အတွက် ခဏဖယ်ခိုင်းဖို့ ဖြစ်ပါတယ်
          'Authorization': undefined 
        }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // ၂။ Customer အသစ်အော်ဒါတင်ရန်
  createParcel: async (parcelData) => {
    const response = await api.post('/parcels', parcelData);
    return response.data;
  },

  // ၃။ Customer မိမိတင်ထားသော အော်ဒါမှတ်တမ်းများ ပြန်ယူရန်
  getMyOrders: async () => {
    const response = await api.get('/parcels/customer/me');
    return response.data;
  },

  // ၄။ Driver မိမိထံ တာဝန်ပေးထားသော Delivery အလုပ်များ ပြန်ယူရန်
  getMyTasks: async () => {
    const response = await api.get('/parcels/driver/me');
    return response.data;
  },

  // ၅။ ID ဖြင့် ပါဆယ်အသေးစိတ်အချက်အလက်ကို ဆွဲယူရန်
  getParcelDetails: async (parcelId) => {
    const response = await api.get(`/parcels/${parcelId}`);
    return response.data;
  },

  // ၆။ Driver မှ ပါဆယ်၏ Status Milestone ကို ပြောင်းလဲရန်
  updateParcelStatus: async (parcelId, status) => {
    const response = await api.put(`/parcels/${parcelId}/status`, null, {
      params: { status }
    });
    return response.data;
  },

  // ၇။ Admin အတွက် စနစ်တစ်ခုလုံးရှိ ပါဆယ်အားလုံးကို စစ်ဆေးရန်
  getAllParcels: async () => {
    const response = await api.get('/parcels/admin/all');
    return response.data;
  },

 // ၈။ Admin မှ ပါဆယ်အော်ဒါအား ယာဉ်မောင်းထံ တာဝန်ပေးအပ်ရန်
  assignDriver: async (parcelId, driverProfileId) => {
    const response = await api.put(`/parcels/${parcelId}/assign/${driverProfileId}`);
    return response.data;
  },

  // 🆕 ၈.၁။ Admin မှ Inter-city ပါဆယ်များအတွက် နယ်ခံ Driver ချိတ်ပေးရန်
  assignLocalDriver: async (parcelId, localDriverProfileId) => {
    const response = await api.put(`/parcels/${parcelId}/assign-local/${localDriverProfileId}`);
    return response.data;
  },
  
  // ၉။ Admin အတွက် Zone (Inner City / Outer City) အလိုက် ပါဆယ်များ စစ်ဆေးရန်
  getParcelsByZone: async (deliveryType) => {
    const response = await api.get('/parcels/admin/zone', {
      params: { deliveryType }
    });
    return response.data;
  },

  // ၁၀။ Customer အတွက် Zone အလိုက် ကိုယ်ပိုင်ပါဆယ်များ စစ်ဆေးရန်
  getMyOrdersByZone: async (deliveryType) => {
    const response = await api.get('/parcels/customer/me/zone', {
      params: { deliveryType }
    });
    return response.data;
  }
};

export default parcelService;