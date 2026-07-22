import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { 
  User, 
  Lock, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  Clock, 
  LogIn, 
  ArrowRight 
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/Input';
import Button from '../../components/Button';

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isExpired = searchParams.get('expired') === 'true';

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.username.trim()) newErrors.username = 'Username is required.';
    if (!formData.password) {
      newErrors.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);
    setApiError('');

    const result = await login(formData.username, formData.password);

    if (result.success) {
      if (result.role === 'ADMIN') navigate('/admin/dashboard', { replace: true });
      else if (result.role === 'DRIVER') navigate('/driver/dashboard', { replace: true });
      else navigate('/customer/dashboard', { replace: true });
    } else {
      setApiError(result.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Header section with icon context */}
      <div className="mb-6 text-left">
        
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Welcome Back</h2>
        <p className="text-xs text-slate-500 mt-1 font-medium">Please sign in to continue</p>
      </div>

      {/* Session Expired Banner */}
      {isExpired && !apiError && (
        <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200 text-amber-700 text-xs rounded-xl font-semibold text-left flex items-start gap-2.5 shadow-sm">
          <Clock size={16} className="shrink-0 mt-0.5 text-amber-500" />
          <span>Your session has expired. Please log in again.</span>
        </div>
      )}

      {/* API Error Banner */}
      {apiError && (
        <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-semibold text-left flex items-start gap-2.5 shadow-sm">
          <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-500" />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Username Input with Lucide Icon */}
        <div className="relative text-left">
          <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
            <User className="h-3.5 w-3.5 text-blue-600" /> Username *
          </label>
          <div className="relative flex items-center">
            <span className="absolute left-3 text-slate-400 pointer-events-none flex items-center">
              <User className="h-4 w-4" />
            </span>
            <div className="w-full [&_input]:pl-9 [&_input]:placeholder:text-slate-300">
              <Input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter your username"
                error={errors.username}
                disabled={isSubmitting}
              />
            </div>
          </div>
        </div>

        {/* Password Input with Lucide Icon & Show/Hide Toggle */}
        <div className="relative text-left">
          <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-blue-600" /> Password *
          </label>
          <div className="relative flex items-center">
            <span className="absolute left-3 text-slate-400 pointer-events-none flex items-center">
              <Lock className="h-4 w-4" />
            </span>
            <div className="w-full [&_input]:pl-9 [&_input]:pr-9 [&_input]:placeholder:text-slate-300">
              <Input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                error={errors.password}
                disabled={isSubmitting}
              />
            </div>
            <button
              type="button"
              tabIndex="-1"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="pt-2">
          <Button type="submit" variant="primary" isLoading={isSubmitting} className="w-full py-2.5 text-xs font-bold tracking-wide rounded-lg shadow-sm">
            Sign In
          </Button>
        </div>
      </form>

      <div className="mt-6 text-center text-xs text-slate-500 font-medium">
        Don't have an account?{' '}
        <Link to="/register" className="font-bold text-blue-600 hover:text-blue-700 transition-colors duration-200">
          Create an account
        </Link>
      </div>
    </div>
  );
};

export default Login;