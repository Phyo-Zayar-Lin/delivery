import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/Input';
import Button from '../../components/Button';

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // URL Query တွင် Session သက်တမ်းကုန်ဆုံးကြောင်း ပါမပါ စစ်ဆေးခြင်း
  const isExpired = searchParams.get('expired') === 'true';

  // Form States - Backend Requirement အတိုင်း username အား တိုက်ရိုက်အသုံးပြုမည်
  const [formData, setFormData] = useState({
    username: '', // <-- Fix: email မှ username သို့ ပြောင်းလဲခြင်း
    password: '',
  });

  // UI Flow States
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Input တန်ဖိုးပြောင်းလဲမှုများကို ခြေရာခံခြင်း
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) setApiError('');
  };

  // Client-side ဖြည့်စွက်ချက်များ မှันကန်မှု ရှိမရှိ စစ်ဆေးခြင်း
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required.'; // <-- ပြင်ဆင်ချက်
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Form Submit လုပ်ပြီး Spring Boot API သို့ လှမ်းခေါ်ခြင်း
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    setApiError('');

    // AuthContext ထဲရှိ ဗဟို Login Request ဆီသို့ username နှင့် password တိုက်ရိုက်ပေးပို့ခြင်း
    const result = await login(formData.username, formData.password);

    if (result.success) {
      if (result.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else if (result.role === 'DRIVER') {
        navigate('/driver/dashboard', { replace: true });
      } else {
        navigate('/customer/dashboard', { replace: true });
      }
    } else {
      setApiError(result.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      {/* နှုတ်ခွန်းဆက် စာသား */}
      <div className="mb-6 text-left">
        <h2 className="text-xl font-bold text-slate-900">Welcome Back</h2>
        <p className="text-sm text-slate-500 mt-1">Please sign in to continue tracking your fleet.</p>
      </div>

      {/* Session Timeout UX Warning Notice Banner */}
      {isExpired && !apiError && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 text-status-pending text-sm rounded-lg font-medium text-left flex items-center gap-2">
          <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0x" />
          </svg>
          <span>Your session has expired. Please log in again.</span>
        </div>
      )}

      {/* Backend ကွန်ရက် သို့မဟုတ် အကောင့်အချက်အလက် မှားယွင်းမှု အသိပေးချက် */}
      {apiError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-status-cancelled text-sm rounded-lg font-medium text-left flex items-center gap-2">
          <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{apiError}</span>
        </div>
      )}

      {/* Login Interaction Form */}
      <form onSubmit={handleSubmit} noValidate>
        {/* Input အား Username ပုံစံသို့ ပြောင်းလဲခြင်း */}
        <Input
          label="Username"
          type="text"
          name="username"
          value={formData.username}
          onChange={handleChange}
          placeholder="Enter your username"
          error={errors.username}
          disabled={isSubmitting}
          required
        />

        <Input
          label="Password"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="••••••••"
          error={errors.password}
          disabled={isSubmitting}
          required
        />

        <div className="mt-6">
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            Sign In
          </Button>
        </div>
      </form>

      <div className="mt-6 text-center text-sm text-slate-500">
        Don't have an account?{' '}
        <Link to="/register" className="font-semibold text-brand-default hover:text-brand-dark transition-colors duration-200">
          Create an account
        </Link>
      </div>
    </div>
  );
};

export default Login;

/*import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/Input';
import Button from '../../components/Button';

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // URL Query တွင် Session သက်တမ်းကုန်ဆုံးကြောင်း ပါမပါ စစ်ဆေးခြင်း
  const isExpired = searchParams.get('expired') === 'true';

  // Form States - AuthContext နှင့် Backend Requirement အတိုင်း username အစား email အား အသုံးပြုမည်
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  // UI Flow States
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Input တန်ဖိုးပြောင်းလဲမှုများကို ခြေရာခံခြင်း
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Fix: [name] အား Dynamic computing variable အဖြစ် ပြောင်းလဲ၍ state update အမှားအား ပြင်ဆင်ခြင်း
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    // အသုံးပြုသူ စာရိုက်လိုက်ပါက ၎င်း Field ရှိ အမှားပြစာသားကို ဖျက်ထုတ်ပေးခြင်း
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) setApiError('');
  };

  // Client-side ဖြည့်စွက်ချက်များ မှန်ကန်မှု ရှိမရှိ စစ်ဆေးခြင်း
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address.';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Form Submit လုပ်ပြီး Spring Boot API သို့ လှမ်းခေါ်ခြင်း
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    setApiError('');

    // AuthContext ထဲရှိ ဗဟို Login Request ဆီသို့ email နှင့် password ပေးပို့ခြင်း
    const result = await login(formData.email, formData.password);

    if (result.success) {
      // User Role အပေါ်မူတည်၍ သက်ဆိုင်ရာ Dashboard လမ်းကြောင်းများသို့ လမ်းညွှန်ပေးခြင်း
      if (result.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else if (result.role === 'DRIVER') {
        navigate('/driver/dashboard', { replace: true });
      } else {
        navigate('/customer/dashboard', { replace: true });
      }
    } else {
      // API က ပြန်ပေးသော အမှားစာသားကို UI တွင် ပြသခြင်း
      setApiError(result.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      { နှုတ်ခွန်းဆက် စာသား }
      <div className="mb-6 text-left">
        <h2 className="text-xl font-bold text-slate-900">Welcome Back</h2>
        <p className="text-sm text-slate-500 mt-1">Please sign in to continue tracking your fleet.</p>
      </div>

      { Session Timeout UX Warning Notice Banner }
      {isExpired && !apiError && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 text-status-pending text-sm rounded-lg font-medium text-left flex items-center gap-2">
          <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0x" />
          </svg>
          <span>Your session has expired. Please log in again.</span>
        </div>
      )}

      { Backend ကွန်ရက် သို့မဟုတ် အကောင့်အချက်အလက် မှားယွင်းမှု အသိပေးချက် }
      {apiError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-status-cancelled text-sm rounded-lg font-medium text-left flex items-center gap-2 animate-in fade-in duration-200">
          <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{apiError}</span>
        </div>
      )}

      { Login Interaction Form }
      <form onSubmit={handleSubmit} noValidate>
        <Input
          label="Email Address"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter your email"
          error={errors.email}
          disabled={isSubmitting}
          required
        />

        <Input
          label="Password"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="••••••••"
          error={errors.password}
          disabled={isSubmitting}
          required
        />

        <div className="mt-6">
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            Sign In
          </Button>
        </div>
      </form>

      { အကောင့်အသစ်ဖွင့်ရန် လမ်းညွှန်ချက် (Customer Registration Link) }
      <div className="mt-6 text-center text-sm text-slate-500">
        Don't have an account?{' '}
        <Link to="/register" className="font-semibold text-brand-default hover:text-brand-dark transition-colors duration-200">
          Create an account
        </Link>
      </div>
    </div>
  );
};

export default Login;*/