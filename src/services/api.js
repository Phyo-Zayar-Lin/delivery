import axios from 'axios';

// Backend Base Endpoint targeting Spring Boot API Router
// Controller configuration ရှိ @RequestMapping("/api/auth") နှင့် တိုက်ရိုက်ချိတ်ဆက်နိုင်ရန် ချိန်ညှိထားသည်
const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request Interceptor: Inject JWT Bearer Token into outbound packets automatically
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('parcelflow_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor: Global Exception Handler for 401 Unauthorized Session Expired
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear compromised/expired tokens safely
      localStorage.removeItem('parcelflow_token');
      localStorage.removeItem('parcelflow_user');
      
      // Force push user to authentication gate with expired flag for better UX notice
      window.location.href = '/login?expired=true';
    }
    return Promise.reject(error);
  }
);

export default api;