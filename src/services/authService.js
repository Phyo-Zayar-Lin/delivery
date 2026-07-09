import api from './api';

export const authService = {
  /**
   * ✨ Fix: Parameter အား email မှ username သို့ ပြောင်းလဲ၍ Backend ကိုက်ညီအောင် ပြင်ဆင်ခြင်း
   * @param {string} username 
   * @param {string} password 
   * @returns {Promise<Object>} AuthResponse data capsule from Spring Boot
   */
  login: async (username, password) => {
    // Backend AuthController ၏ @PostMapping("/login") သို့ { username, password } တိုက်ရိုက် ပေးပို့ခြင်း
    const response = await api.post('/auth/login', { username, password });
    
    // AuthResponse ထဲတွင် token နှင့် အချက်အလက်များ ပါဝင်လာပါက Session အား LocalStorage တွင် တည်ဆောက်မည်
    if (response.data && response.data.token) {
      localStorage.setItem('parcelflow_token', response.data.token);
      
      // User context အား ကာကွယ်ရန် ပိုမိုသန့်ရှင်းသော capsule ပုံစံဖြင့် စုစည်းသိမ်းဆည်းခြင်း
      const userPayload = {
        username: response.data.username,
        email: response.data.email,
        role: response.data.role
      };
      localStorage.setItem('parcelflow_user', JSON.stringify(userPayload));
    }
    return response.data;
  },

  /**
   * ✨ Fix: Backend RegisterRequest DTO နှင့် ကိုက်ညီစေရန် Parameter ၆ ခုလုံး အစုံအလင် ပြောင်းလဲခြင်း
   * @param {string} username 
   * @param {string} email 
   * @param {string} fullName 
   * @param {string} password 
   * @param {string} phoneNumber 
   * @param {string} role (ADMIN, DRIVER, CUSTOMER)
   * @returns {Promise<Object>} AuthResponse data capsule from Spring Boot
   */
  register: async (username, email, fullName, password, phoneNumber, role = 'CUSTOMER') => {
    // Backend AuthController ၏ @PostMapping("/register") သို့ ဒေတာအစုံအလင် ပေးပို့ခြင်း
    const response = await api.post('/auth/register', { 
      username, 
      email, 
      fullName, 
      password, 
      phoneNumber, 
      role 
    });
    
    if (response.data && response.data.token) {
      localStorage.setItem('parcelflow_token', response.data.token);
      
      const userPayload = {
        username: response.data.username,
        email: response.data.email,
        role: response.data.role
      };
      localStorage.setItem('parcelflow_user', JSON.stringify(userPayload));
    }
    return response.data;
  },

  /**
   * Local Session အား ဘေးကင်းစွာ ဖျက်သိမ်းပြီး အကောင့်အပြင်သို့ ထွက်ခွာခြင်း
   */
  logout: () => {
    localStorage.removeItem('parcelflow_token');
    localStorage.removeItem('parcelflow_user');
  },

  /**
   * LocalStorage အတွင်းရှိ လက်ရှိဝင်ရောက်ထားသော User data အား ခွဲခြမ်းစိတ်ဖြာပြီး ပြန်လည်ထုတ်ပေးခြင်း
   * @returns {Object|null} User account details or null if unauthenticated
   */
  getCurrentUser: () => {
    const userJson = localStorage.getItem('parcelflow_user');
    try {
      return userJson ? JSON.parse(userJson) : null;
    } catch (error) {
      // JSON Parse Error ဖြစ်ပေါ်ပါက data corruption အား ကာကွယ်ရန် session အား ရှင်းလင်းပစ်မည်
      localStorage.removeItem('parcelflow_token');
      localStorage.removeItem('parcelflow_user');
      return null;
    }
  }
};

/*import api from './api';

export const authService = {
  *
   * @param {string} email 
   * @param {string} password 
   * @returns {Promise<Object>} AuthResponse data capsule from Spring Boot
   
  login: async (email, password) => {
    // Backend AuthController ၏ @PostMapping("/login") သို့ တိုက်ရိုက် ချိတ်ဆက်ခြင်း
    const response = await api.post('/auth/login', { email, password });
    
    // AuthResponse ထဲတွင် token နှင့် အချက်အလက်များ ပါဝင်လာပါက Session အား LocalStorage တွင် တည်ဆောက်မည်
    if (response.data && response.data.token) {
      localStorage.setItem('parcelflow_token', response.data.token);
      
      // User context အား ကာကွယ်ရန် ပိုမိုသန့်ရှင်းသော capsule ပုံစံဖြင့် စုစည်းသိမ်းဆည်းခြင်း
      const userPayload = {
        username: response.data.username,
        email: response.data.email,
        role: response.data.role
      };
      localStorage.setItem('parcelflow_user', JSON.stringify(userPayload));
    }
    return response.data;
  },

  *
   * @param {string} name 
   * @param {string} email 
   * @param {string} password 
   * @param {string} role (ADMIN, DRIVER, CUSTOMER)
   * @returns {Promise<Object>} AuthResponse data capsule from Spring Boot
   
  register: async (name, email, password, role) => {
    // Backend AuthController ၏ @PostMapping("/register") သို့ RegisterRequest Payload ပေးပို့ခြင်း
    const response = await api.post('/auth/register', { name, email, password, role });
    
    if (response.data && response.data.token) {
      localStorage.setItem('parcelflow_token', response.data.token);
      
      const userPayload = {
        username: response.data.username,
        email: response.data.email,
        role: response.data.role
      };
      localStorage.setItem('parcelflow_user', JSON.stringify(userPayload));
    }
    return response.data;
  },

  *
   * Local Session အား ဘေးကင်းစွာ ဖျက်သိမ်းပြီး အကောင့်အပြင်သို့ ထွက်ခွာခြင်း
   
  logout: () => {
    localStorage.removeItem('parcelflow_token');
    localStorage.removeItem('parcelflow_user');
  },

  *
   * LocalStorage အတွင်းရှိ လက်ရှိဝင်ရောက်ထားသော User data အား ခွဲခြမ်းစိတ်ဖြာပြီး ပြန်လည်ထုတ်ပေးခြင်း
   * @returns {Object|null} User account details or null if unauthenticated
   
  getCurrentUser: () => {
    const userJson = localStorage.getItem('parcelflow_user');
    try {
      return userJson ? JSON.parse(userJson) : null;
    } catch (error) {
      // JSON Parse Error ဖြစ်ပေါ်ပါက data corruption အား ကာကွယ်ရန် session အား ရှင်းလင်းပစ်မည်
      localStorage.removeItem('parcelflow_token');
      localStorage.removeItem('parcelflow_user');
      return null;
    }
  }
};*/