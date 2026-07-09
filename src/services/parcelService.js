import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api';

const parcelApi = axios.create({
  baseURL: BASE_URL,
});

// Request Interceptor: LocalStorage ရော SessionStorage ပါ ရှာဖွေပေးမည့် စနစ်သစ်
parcelApi.interceptors.request.use(
  (config) => {
    let token = null;

    // 🔍 ၁။ SessionStorage ထဲတွင် အရင်ဆုံး လိုက်ရှာခြင်း (အဖြစ်နိုင်ဆုံး)
    try {
      const sessionUser = sessionStorage.getItem('user');
      if (sessionUser) {
        const parsed = JSON.parse(sessionUser);
        token = parsed.token || parsed.accessToken || parsed.jwtToken || parsed;
      }
    } catch (e) {}

    if (!token) {
      token = sessionStorage.getItem('token') || 
              sessionStorage.getItem('accessToken') || 
              sessionStorage.getItem('jwtToken') || 
              sessionStorage.getItem('jwt');
    }

    // 🔍 ၂။ အကယ်၍ SessionStorage တွင်မရှိပါက LocalStorage ထဲတွင် ထပ်မံရှာဖွေခြင်း
    try {
      // 💡 parcelflow_user သို့မဟုတ် user Object ထဲကနေ ရှာကြည့်မယ်
      const localUser = localStorage.getItem('parcelflow_user') || localStorage.getItem('user');
      if (localUser) {
        const parsed = JSON.parse(localUser);
        token = parsed.token || parsed.accessToken || parsed.jwtToken || parsed;
      }
    } catch (e) {}

    if (!token) {
      // ✨ [ဒီနေရာလေးမှာ အဓိကပြင်လိုက်တာပါဗျာ] 
      // မန်ဘာ့စနစ်ရဲ့ Key အမှန်ဖြစ်တဲ့ 'parcelflow_token' ကိုပါ စစ်ဆေးခိုင်းထားပါတယ်
      token = localStorage.getItem('parcelflow_token') || 
              localStorage.getItem('token') || 
              localStorage.getItem('accessToken') || 
              localStorage.getItem('jwtToken') || 
              localStorage.getItem('jwt');
    }

    // 🎯 Token ကို ရရှိပါက Header ထဲသို့ ထည့်သွင်းပေးမည်
    if (token) {
      // Token အရှေ့မှာ Bearer ပါပြီးသားဖြစ်နေရင် ထပ်မပေါင်းမိအောင် ရှင်းထုတ်ပြီး သန့်စင်ပေးပါတယ်
      const cleanToken = token.replace(/^Bearer\s+/i, '').trim();
      console.log("🎯 Dynamic Token Sync Success:", cleanToken.substring(0, 15) + "...");
      config.headers.Authorization = `Bearer ${cleanToken}`;
    } else {
      console.error("🚨 Warning: JWT Token could not be found in both storage systems!");
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const parcelService = {
  // ၁။ Customer အသစ်အော်ဒါတင်ရန်
  createParcel: async (parcelData) => {
    const response = await parcelApi.post('/parcels', parcelData);
    return response.data;
  },

  // ၂။ Customer မိမိတင်ထားသော အော်ဒါမှတ်တမ်းများ ပြန်ယူရန်
  getMyOrders: async () => {
    const response = await parcelApi.get('/parcels/customer/me');
    return response.data;
  },

  // ၃။ Driver မိမိထံ တာဝန်ပေးထားသော Delivery အလုပ်များ ပြန်ယူရန်
  getMyTasks: async () => {
    const response = await parcelApi.get('/parcels/driver/me');
    return response.data;
  },

  // ၄။ ID ဖြင့် ပါဆယ်အသေးစိတ်အချက်အလက်ကို ဆွဲယူရန်
  getParcelDetails: async (parcelId) => {
    const response = await parcelApi.get(`/parcels/${parcelId}`);
    return response.data;
  },

  // ၅။ Driver မှ ပါဆယ်၏ Status Milestone ကို ပြောင်းလဲရန်
  updateParcelStatus: async (parcelId, status) => {
    const response = await parcelApi.put(`/parcels/${parcelId}/status`, null, {
      params: { status }
    });
    return response.data;
  },

  // ၆။ Admin အတွက် စနစ်တစ်ခုလုံးရှိ ပါဆယ်အားလုံးကို စစ်ဆေးရန်
  getAllParcels: async () => {
    const response = await parcelApi.get('/parcels/admin/all');
    return response.data;
  },

  // ၇။ Admin မှ ပါဆယ်အော်ဒါအား ယာဉ်မောင်းထံ တာဝန်ပေးအပ်ရန်
  assignDriver: async (parcelId, driverProfileId) => {
    const response = await parcelApi.put(`/parcels/${parcelId}/assign/${driverProfileId}`);
    return response.data;
  }
};

export default parcelService;