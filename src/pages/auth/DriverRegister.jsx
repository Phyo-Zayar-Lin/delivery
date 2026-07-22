import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom'; 
import { 
  User, 
  Lock, 
  Mail, 
  UserCheck, 
  Phone, 
  Truck, 
  FileText, 
  ArrowLeft 
} from 'lucide-react';
import api from '../../services/api';

const DriverRegister = () => {
  const navigate = useNavigate();
  const [driverForm, setDriverForm] = useState({
    username: '',
    password: '',
    role: 'DRIVER',
    email: '',
    fullName: '',
    phoneNumber: '',
    vehicleNumber: '',
    vehicleType: ''
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // 🎯 State for handling local and API error feedback
  const [errors, setErrors] = useState({});
  // 🎯 State for handling in-UI success notifications
  const [successMessage, setSuccessMessage] = useState('');

  // 🛡️ Front-end Form Validation Handler
  const validateForm = () => {
    let currentErrors = {};
    let isValid = true;

    // 1. Username Validation (Required field)
    if (!driverForm.username.trim()) {
      currentErrors.username = 'Username is required.';
      isValid = false;
    }

    // 2. Password Validation Rules
    const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
    if (!passwordRegex.test(driverForm.password)) {
      currentErrors.password = 'Password must be at least 8 characters long and include an uppercase letter (A-Z), a lowercase letter (a-z), and a number (0-9).';
      isValid = false;
    }

    // 3. Email Validation
    if (!driverForm.email.trim()) {
      currentErrors.email = 'Email Address is required.';
      isValid = false;
    }

    // 4. Full Name Validation
    if (!driverForm.fullName.trim()) {
      currentErrors.fullName = 'Full Name is required.';
      isValid = false;
    }

    // 5. Phone Number Validation (Accepts 8 to 12 numerical digits)
    const phoneTrimmed = driverForm.phoneNumber.trim().replace(/\+/g, '');
    const phoneRegex = /^\d{8,12}$/;
    if (!phoneRegex.test(phoneTrimmed)) {
      currentErrors.phoneNumber = 'Phone number must be between 8 and 12 digits long.';
      isValid = false;
    }

    setErrors(currentErrors);
    return isValid;
  };

  const handleRegisterDriver = async (e) => {
    e.preventDefault();
    
    // Clear legacy validation states
    setErrors({});
    setSuccessMessage('');

    // Abort submission if validation conditions are unfulfilled
    if (!validateForm()) return;

    try {
      setFormSubmitting(true);

      const submissionData = {
        ...driverForm,
        vehicleNumber: driverForm.vehicleNumber.trim() || null,
        vehicleType: driverForm.vehicleNumber.trim() ? driverForm.vehicleType || 'MOTORCYCLE' : null
      };

      await api.post('/auth/register', submissionData);
      
      // UI State notification instead of browser window alert
      setSuccessMessage('New driver account registered successfully. Redirecting...');
      
      // Smooth delayed redirect to see the success state banner
      setTimeout(() => {
        navigate('/admin/drivers'); 
      }, 2000);

    } catch (err) {
      console.error('Driver registration validation failed:', err);
      // Catch and surface contextual backend server rejections cleanly in the UI
      setErrors({ apiError: err.response?.data?.message || 'Failed to register driver account.' });
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans text-left">
      <div className="sm:mx-auto w-full max-w-md">
        <h2 className="text-center text-2xl font-extrabold text-gray-900 tracking-tight">
          Driver Registration Form
        </h2>
        <p className="mt-2 text-center text-xs text-gray-500">
          Create new authenticated credentials for delivery fleet agents.
        </p>
      </div>

      <div className="mt-6 sm:mx-auto w-full max-w-md">
        <div className="bg-white py-8 px-6 shadow-sm rounded-xl border border-gray-200 space-y-4">
          
          {/* 🎯 API Failure feedback panel */}
          {errors.apiError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs font-semibold">
              ⚠️ {errors.apiError}
            </div>
          )}

          {/* 🎯 Success UI feedback panel */}
          {successMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-xs font-semibold">
              ✅ {successMessage}
            </div>
          )}

          <form onSubmit={handleRegisterDriver} className="space-y-3 text-xs">
            <div>
              <label className="block text-gray-600 font-semibold mb-1 flex items-center gap-1.5">
                <User size={13} className="text-blue-600" /> Username *
              </label>
              <input 
                type="text"
                value={driverForm.username}
                onChange={(e) => setDriverForm({...driverForm, username: e.target.value})}
                className={`w-full p-2.5 border rounded-lg focus:outline-none ${errors.username ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-gray-300 focus:border-blue-500'}`}
              />
              {errors.username && <p className="text-red-500 text-[11px] mt-1 font-medium">{errors.username}</p>}
            </div>

            <div>
              <label className="block text-gray-600 font-semibold mb-1 flex items-center gap-1.5">
                <Lock size={13} className="text-blue-600" /> Password *
              </label>
              <div className="relative flex items-center">
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={driverForm.password}
                  onChange={(e) => setDriverForm({...driverForm, password: e.target.value})}
                  className={`w-full pr-12 p-2.5 border rounded-lg focus:outline-none ${errors.password ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-gray-300 focus:border-blue-500'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-gray-400 hover:text-gray-600 focus:outline-none text-[10px] font-bold uppercase cursor-pointer select-none"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-[11px] mt-1 font-medium leading-relaxed">{errors.password}</p>}
            </div>

            <div>
              <label className="block text-gray-600 font-semibold mb-1 flex items-center gap-1.5">
                <Mail size={13} className="text-blue-600" /> Email Address *
              </label>
              <input 
                type="email"
                value={driverForm.email}
                onChange={(e) => setDriverForm({...driverForm, email: e.target.value})}
                className={`w-full p-2.5 border rounded-lg focus:outline-none ${errors.email ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-gray-300 focus:border-blue-500'}`}
              />
              {errors.email && <p className="text-red-500 text-[11px] mt-1 font-medium">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-gray-600 font-semibold mb-1 flex items-center gap-1.5">
                <UserCheck size={13} className="text-blue-600" /> Full Name *
              </label>
              <input 
                type="text"
                value={driverForm.fullName}
                onChange={(e) => setDriverForm({...driverForm, fullName: e.target.value})}
                className={`w-full p-2.5 border rounded-lg focus:outline-none ${errors.fullName ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-gray-300 focus:border-blue-500'}`}
              />
              {errors.fullName && <p className="text-red-500 text-[11px] mt-1 font-medium">{errors.fullName}</p>}
            </div>

            <div>
              <label className="block text-gray-600 font-semibold mb-1 flex items-center gap-1.5">
                <Phone size={13} className="text-blue-600" /> Phone Number *
              </label>
              <input 
                type="text"
                value={driverForm.phoneNumber}
                onChange={(e) => setDriverForm({...driverForm, phoneNumber: e.target.value})}
                className={`w-full p-2.5 border rounded-lg focus:outline-none ${errors.phoneNumber ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-gray-300 focus:border-blue-500'}`}
              />
              {errors.phoneNumber && <p className="text-red-500 text-[11px] mt-1 font-medium">{errors.phoneNumber}</p>}
            </div>

            <div className="p-4 bg-blue-50/50 border border-blue-200 rounded-xl space-y-3">
              <div>
                <label className="block text-blue-900 font-bold mb-1 flex items-center gap-1.5 text-xs">
                  <FileText size={13} className="text-blue-700" /> Vehicle Number (Optional)
                </label>
                <input 
                  type="text"
                  value={driverForm.vehicleNumber}
                  onChange={(e) => setDriverForm({...driverForm, vehicleNumber: e.target.value})}
                  className="w-full p-2.5 border border-blue-400 bg-white rounded-lg font-mono font-bold uppercase focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-blue-900 font-bold mb-1 flex items-center gap-1.5 text-xs">
                  <Truck size={13} className="text-blue-700" /> Vehicle Type (Optional)
                </label>
                <input 
                  type="text"
                  value={driverForm.vehicleType}
                  onChange={(e) => setDriverForm({...driverForm, vehicleType: e.target.value})}
                  className="w-full p-2.5 border border-blue-400 bg-white rounded-lg font-mono font-bold uppercase focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={formSubmitting}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-all shadow-sm mt-2 disabled:bg-gray-400 text-sm cursor-pointer"
            >
              {formSubmitting ? 'Registering System Member...' : 'Submit'}
            </button>
          </form>

          <div className="text-center pt-2 border-t border-gray-100">
            <Link to="/admin/drivers" className="text-blue-600 hover:text-blue-700 font-semibold text-xs inline-flex items-center gap-1">
              <ArrowLeft size={14} /> Back to Delivery Management
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DriverRegister;