import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { WebSocketProvider } from './context/WebSocketContext'; // 🎯 NEW: WebSocket Context ယူလာခြင်း
import { useAuth } from './hooks/useAuth'; 

// Layout Platforms
import AuthLayout from './layouts/AuthLayout';
import CustomerLayout from './layouts/CustomerLayout';
import DriverLayout from './layouts/DriverLayout';
import AdminLayout from './layouts/AdminLayout';

// Component Pages
import PriceCalculator from './components/PriceCalculator';
import About from './components/About';
import Contact from './components/Contact';

// Public Landing Pages
import Home from './pages/Home';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import DriverRegister from './pages/auth/DriverRegister';

// Customer Protected Component Pages
import OrderHistoryPage from './pages/customer/OrderHistoryPage';
import CustomerProfile from './pages/customer/CustomerProfile';
import CustomerCalculator from './pages/customer/CustomerCalculator';
import CreateOrder from './pages/customer/CreateOrder';
import OrdersList from './pages/customer/OrdersList';
import LiveTrack from './pages/customer/LiveTrack';
import CustomerTrackOrder from './pages/customer/CustomerTrackOrder';

// Public Sub-Folder Pages
import PriceCalculatorPage from './pages/calculator/PriceCalculatorPage';
import GuestTrackingPage from './pages/tracking/GuestTrackingPage';

// Driver Fleet Component Pages
import DriverDashboard from './pages/driver/DriverDashboard';
import DeliveryMap from './pages/driver/DeliveryMap';

// Admin Operations Control Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import DriverManagement from './pages/admin/DriverManagement';
import OrderAssignment from './pages/admin/OrderAssignment'; 

// Core Route Guard Mechanism
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      {/* 
        🎯 CRITICAL WRAPPER: 
        WebSocket Engine အား ဤနေရာတွင် ထားရှိခြင်းဖြင့် Authenticated ဖြစ်ပြီးသား 
        User Context နှင့် LocalStorage Token များကို WebSocket လက်ဆွဲနှုတ်ဆက်ခြင်း (Handshake Header) တွင် အဆင်သင့် လှမ်းဖတ်နိုင်မည် ဖြစ်သည်။
      */}
      <WebSocketProvider>
        <Router>
          <Routes>
            {/* Public Access Entry Gate */}
            <Route path="/" element={<Home />} />
            <Route path="/calculator" element={<PriceCalculator />} />
            <Route path="/calculator-page" element={<PriceCalculatorPage />} />
            <Route path="/tracking" element={<GuestTrackingPage />} />	
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
              
            {/* Auth Gateways */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>

            {/* Customer Operations Domain */}
            <Route
              path="/customer"
              element={
                <ProtectedRoute allowedRoles={['CUSTOMER']}>
                  <CustomerLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="orders" replace />} />
              <Route path='order-history' element={<OrderHistoryPage />} />
              <Route path='calculator' element={<CustomerCalculator />} />
              <Route path='profile' element={<CustomerProfile />} />
              <Route path="orders" element={<OrdersList />} />
              <Route path="create-order" element={<CreateOrder />} />
              {/* 💡 ဆရာကြီး ရေးထားသော `:orderId` parameter ဖြင့် ကွက်တိ ချိတ်ဆက်ပြီး ဖြစ်သည် */}
              <Route path="track/:orderId" element={<LiveTrack />} />
              <Route path='trackParcel' element={<CustomerTrackOrder />} />
            </Route>

            {/* Driver Fleet Execution Domain */}
            <Route
              path="/driver"
              element={
                <ProtectedRoute allowedRoles={['DRIVER']}>
                  <DriverLayout /> 
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<DriverDashboard />} />
              {/* 💡 Driver လမ်းကြောင်းကိုလည်း /driver/delivery/:orderId အဖြစ် သတ်မှတ်ပြီး ဖြစ်သည် */}
              <Route path="delivery/:orderId" element={<DeliveryMap />} />
            </Route>

            {/* System Admin Control Management Domain */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="drivers" element={<DriverManagement />} />
              <Route path="drivers/register" element={<DriverRegister />} />
              <Route path="dispatch" element={<OrderAssignment />} />
            </Route>
              
            {/* Fallback Catch-All Edge Route Protection */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </WebSocketProvider>
    </AuthProvider>
  );
}

export default App;
/*import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth'; 

// Layout Platforms
import AuthLayout from './layouts/AuthLayout';
import CustomerLayout from './layouts/CustomerLayout';
import DriverLayout from './layouts/DriverLayout';
import AdminLayout from './layouts/AdminLayout';

//Component Pages
import PriceCalculator from './components/PriceCalculator';


// Public Landing Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import DriverRegister from './pages/auth/DriverRegister';

// Customer Protected Component Pages
import CreateOrder from './pages/customer/CreateOrder';
import OrdersList from './pages/customer/OrdersList';
import LiveTrack from './pages/customer/LiveTrack';

//Public Sub-Folder Pages
import PriceCalculatorPage from './pages/calculator/PriceCalculatorPage';
import GuestTrackingPage from './pages/tracking/GuestTrackingPage';

// Driver Fleet Component Pages
import DriverDashboard from './pages/driver/DriverDashboard';
import DeliveryMap from './pages/driver/DeliveryMap';

// Admin Operations Control Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import DriverManagement from './pages/admin/DriverManagement';
// 🎯 FIXED: ထပ်နေသော ဒုတိယမြောက် OrderAssignment Import အား ဖယ်ရှားလိုက်ပါပြီ
import OrderAssignment from './pages/admin/OrderAssignment'; 

// Core Route Guard Mechanism
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          { Public Access Entry Gate }
          <Route path="/" element={<Home />} />
		  <Route path="/calculator" element={<PriceCalculator />} />
		  <Route path="/calculator-page" element={<PriceCalculatorPage />} />
		  <Route path="/tracking" element={<GuestTrackingPage />} />	
		  	
          { Auth Gateways }
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
          </Route>

          { Customer Operations Domain }
          <Route
            path="/customer"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER']}>
                <CustomerLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="orders" replace />} />
            <Route path="orders" element={<OrdersList />} />
            <Route path="create-order" element={<CreateOrder />} />
            <Route path="track/:orderId" element={<LiveTrack />} />
          </Route>

          { Driver Fleet Execution Domain }
          <Route
            path="/driver"
            element={
              <ProtectedRoute allowedRoles={['DRIVER']}>
                <DriverLayout /> 
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DriverDashboard />} />
            <Route path="delivery/:orderId" element={<DeliveryMap />} />
          </Route>

          { System Admin Control Management Domain }
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="drivers" element={<DriverManagement />} />
            
            <Route path="drivers/register" element={<DriverRegister />} />
            
            { 🎯 FIXED: Sidebar ရှိ to="/admin/dispatch" နှင့် ကိုက်ညီစေရန် path အား 'dispatch' သို့ ပြောင်းလဲခြင်း }
            <Route path="dispatch" element={<OrderAssignment />} />
          </Route>
			
          { Fallback Catch-All Edge Route Protection }
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;*/