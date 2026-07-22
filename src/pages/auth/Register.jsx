import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  User, 
  AtSign, 
  Mail, 
  Phone, 
  Lock, 
  Shield, 
  Eye, 
  EyeOff, 
  ArrowLeft, 
  Loader2 
} from 'lucide-react';
import Input from '../../components/Input';
import Button from '../../components/Button';

export const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    phoneNumber: '',
    password: '',
    role: 'CUSTOMER'
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [apiSuccess, setApiSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Required.';
    if (!formData.username.trim()) newErrors.username = 'Required.';
    if (!formData.email.trim()) {
      newErrors.email = 'Required.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email.';
    }
    const phoneRegex = /^\d{9,12}$/;
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Required.';
    } else if (!phoneRegex.test(formData.phoneNumber.trim().replace(/\+/g, ''))) {
      newErrors.phoneNumber = '9-12 digits required.';
    }
    if (!formData.password) {
      newErrors.password = 'Required.';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Min 8 characters.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);

    try {
      const response = await fetch('http://localhost:8080/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (response.ok || data.success) {
        setApiSuccess('Redirecting to sign in...');
        setTimeout(() => navigate('/login'), 1500);
      } else {
        setApiError(data.message || 'Registration failed.');
        setIsSubmitting(false);
      }
    } catch (error) {
      setApiError('Server connection error.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 p-6 sm:p-8">
        
        {/* Header */}
        <div className="mb-6 text-left">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Create your account</h2>
          <p className="text-xs text-slate-400 mt-0.5">Please fill in your details to register.</p>
        </div>

        {/* Alert Messages */}
        {apiError && <div className="mb-4 p-2.5 bg-red-50 text-red-700 text-xs rounded-lg font-medium">{apiError}</div>}
        {apiSuccess && <div className="mb-4 p-2.5 bg-emerald-50 text-emerald-700 text-xs rounded-lg font-medium">{apiSuccess}</div>}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          
          {/* Row 1: Full Name & Username */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-blue-600" /> Full Name *
              </label>
              <Input
                type="text"
                name="fullName"
                
                value={formData.fullName}
                onChange={handleChange}
                error={errors.fullName}
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                <AtSign className="h-3.5 w-3.5 text-blue-600" /> Username *
              </label>
              <Input
                type="text"
                name="username"
                
                value={formData.username}
                onChange={handleChange}
                error={errors.username}
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Row 2: Email & Phone Number */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-blue-600" /> Email Address *
              </label>
              <Input
                type="email"
                name="email"
                
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-blue-600" /> Phone Number *
              </label>
              <Input
                type="text"
                name="phoneNumber"
                
                value={formData.phoneNumber}
                onChange={handleChange}
                error={errors.phoneNumber}
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Row 3: Account Type Option Selector */}
          <div className="text-left mb-1">
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-blue-600" /> Account Type (Role) *
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              disabled={isSubmitting}
              className="block w-full border border-slate-200 rounded-xl p-2.5 text-sm bg-slate-50 text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all outline-none"
            >
              <option value="CUSTOMER">Customer</option>
            </select>
          </div>

          {/* Row 4: Password Field */}
          <div className="relative text-left">
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-blue-600" /> Password *
            </label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                name="password"
                
                value={formData.password}
                onChange={handleChange}
                error={errors.password}
                disabled={isSubmitting}
              />
              <button
                type="button"
                tabIndex="-1"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <Button 
              type="submit" 
              variant="primary" 
              className="w-full h-10 flex items-center justify-center font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all text-sm"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Processing...
                </span>
              ) : (
                'Create Free Account'
              )}
            </Button>
          </div>
        </form>

        {/* Footer Links */}
        <div className="mt-5 text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700 underline-offset-4 hover:underline">
            Sign In
          </Link>
        </div>
        
        <div className="mt-4 pt-3 text-center border-t border-slate-100">
          <Link to="/" className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-600 font-medium transition-colors">
            <ArrowLeft className="h-3 w-3" /> Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
