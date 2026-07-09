import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth'; // Fix: ဗဟိုချက် Hook လမ်းကြောင်းအား တစ်ပြေးညီဖြစ်စေရန် ချိန်ညှိခြင်း

// Layout Platforms
import AuthLayout from './layouts/AuthLayout';
import CustomerLayout from './layouts/CustomerLayout';
import DriverLayout from './layouts/DriverLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Landing Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Customer Protected Component Pages
import CreateOrder from './pages/customer/CreateOrder';
import OrdersList from './pages/customer/OrdersList';
import LiveTrack from './pages/customer/LiveTrack';

// Driver Fleet Component Pages
import DriverDashboard from './pages/driver/DriverDashboard';
import DeliveryMap from './pages/driver/DeliveryMap';

// Admin Operations Control Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import DriverManagement from './pages/admin/DriverManagement';
import OrderAssignment from './pages/admin/OrderAssignment';

// Core Route Guard Mechanism (Role-Based Access Control Encapsulation)
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();

  // Authentication Context အား Backend ဆီမှ ဖတ်ရှုနေစဉ် ပြသမည့် Loading Spine
  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50">
        {/* Fix: Brand Token ဖြစ်သော border-brand-default အား ပြောင်းလဲအသုံးပြုခြင်း */}
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-default border-t-transparent"></div>
      </div>
    );
  }

  // Token မရှိပါက ဧည့်သည်အဖြစ် သတ်မှတ်၍ ချက်ချင်း Login ဝင်ခိုင်းခြင်း
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Token ရှိသော်လည်း ၎င်းဝင်ရောက်ခွင့်မရှိသော Endpoint Area ဖြစ်ပါက Home သို့ ပြန်ကန်ထုတ်ခြင်း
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
          {/* Public Access Entry Gate */}
          <Route path="/" element={<Home />} />

          {/* Auth Gateways (Guest Restricted Context Area) */}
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
            <Route path="orders" element={<OrdersList />} />
            <Route path="create-order" element={<CreateOrder />} />
            <Route path="track/:orderId" element={<LiveTrack />} />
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
            <Route path="assignments" element={<OrderAssignment />} />
          </Route>

          {/* Fallback Catch-All Edge Route Protection */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;