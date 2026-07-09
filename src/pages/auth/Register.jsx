import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Input from '../../components/Input';
import Button from '../../components/Button';

export const Register = () => {
  const navigate = useNavigate();

  // Form States - Backend Requirement JSON တိုင်း ကွက်တိပြင်ဆင်ခြင်း
  const [formData, setFormData] = useState({
    fullName: '',      // Backend: fullName
    username: '',      // Backend: username
    email: '',         // Backend: email
    phoneNumber: '',   // Backend: phoneNumber
    password: '',      // Backend: password
    role: 'CUSTOMER'   // Backend: role (Default အနေဖြင့် CUSTOMER ထားရှိမည်)
  });

  // UI Flow States
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [apiSuccess, setApiSuccess] = useState('');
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

  // Client-side Validation စစ်ဆေးခြင်း
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.fullName.trim()) newErrors.fullName = 'Full Name is required.';
    if (!formData.username.trim()) newErrors.username = 'Username is required.';
    if (!formData.phoneNumber.trim()) newErrors.phoneNumber = 'Phone number is required.';
    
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

  // Form Submit လုပ်ပြီး Backend API သို့ ချိတ်ဆက်ခြင်း
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setApiError('');
    setApiSuccess('');

    try {
      // သင့်ရဲ့ Backend Context Path သို့မဟုတ် API Port အတိုင်း ချိန်ညှိပါ 
      // (ဥပမာ- http://localhost:8080/api/auth/register)
      const response = await fetch('http://localhost:8080/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData), // Backend စမ်းသပ်ထားသော JSON Format အတိုင်း ကွက်တိထွက်မည်
      });

      const data = await response.json();

      if (response.ok || data.success) {
        setApiSuccess('Account created successfully! Redirecting to sign in...');
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setApiError(data.message || 'Registration failed. Username or Email might already exist.');
        setIsSubmitting(false);
      }
    } catch (error) {
      setApiError('Cannot connect to Backend Server. Please make sure Port 8080 is running.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-6 text-left">
        <h2 className="text-xl font-bold text-slate-900">Create Account</h2>
        <p className="text-sm text-slate-500 mt-1">Join ParcelFlow to experience real-time parcel delivery mapping.</p>
      </div>

      {/* Error Message Alert */}
      {apiError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-status-cancelled text-sm rounded-lg font-medium text-left">
          {apiError}
        </div>
      )}

      {/* Success Message Alert */}
      {apiSuccess && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 text-status-delivered text-sm rounded-lg font-medium text-left">
          {apiSuccess}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <Input
          label="Full Name"
          type="text"
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          placeholder="Enter your full name"
          error={errors.fullName}
          disabled={isSubmitting}
          required
        />

        <Input
          label="Username"
          type="text"
          name="username"
          value={formData.username}
          onChange={handleChange}
          placeholder="Enter username"
          error={errors.username}
          disabled={isSubmitting}
          required
        />

        <Input
          label="Email Address"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="name@example.com"
          error={errors.email}
          disabled={isSubmitting}
          required
        />

        <Input
          label="Phone Number"
          type="text"
          name="phoneNumber"
          value={formData.phoneNumber}
          onChange={handleChange}
          placeholder="09xxxxxxxxx"
          error={errors.phoneNumber}
          disabled={isSubmitting}
          required
        />

        {/* Dynamic Role Selection Dropdown */}
        <div className="mb-4 text-left">
          <label className="block text-sm font-medium text-slate-700 mb-1">Account Type (Role) *</label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            disabled={isSubmitting}
            className="block w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-slate-50 text-slate-900 focus:ring-brand-light focus:border-brand-light"
          >
            <option value="CUSTOMER">Customer (ပါဆယ်အပ်သူ/လက်ခံသူ)</option>
            <option value="DRIVER">Driver (ကုန်ပို့ဆောင်သူ မောင်းသူ)</option>
            <option value="ADMIN">Admin (အဖွဲ့အစည်း စီမံခန့်ခွဲသူ)</option>
          </select>
        </div>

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
            Sign Up
          </Button>
        </div>
      </form>

      <div className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-default hover:text-brand-dark transition-colors duration-200">
          Sign In
        </Link>
      </div>
    </div>
  );
};

export default Register;

/*import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/Input';
import Button from '../../components/Button';

export const Register = () => {
  // Fix: api တိုက်ရိုက်ခေါ်မည့်အစား ဗဟိုချက်လုံခြုံရေးအတွက် useAuth hook အား ပြောင်းလဲအသုံးပြုခြင်း
  const { register } = useAuth();
  const navigate = useNavigate();

  // Backend RegisterRequest DTO နှင့် AuthContext Parameter များနှင့် ကိုက်ညီသော ဖောင် States
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    phoneNumber: '',
    password: '',
  });

  // UI Processing States
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Input fields ပြောင်းလဲမှုများကို ကိုင်တွယ်ခြင်း
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // User စာရိုက်လိုက်လျှင် ၎င်းအကွက်ရှိ Error စာသားကို ချက်ချင်း ဖျက်ပေးခြင်း
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) setApiError('');
  };

  // Client-side Input Validation Logic
  const validateForm = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full Name is required.';
    }
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required.';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Sign-up Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    setApiError('');

    try {
      // Fix: AuthContext ၏ register structure (name, email, password, role) အတိုင်း သန့်ရှင်းစွာ ချိတ်ဆက်ခြင်း
      // အများပြည်သူသုံး register ဖြစ်သဖြင့် role အား 'CUSTOMER' ဟု တိုက်ရိုက်သတ်မှတ်ပေးလိုက်သည်
      await register(
        formData.fullName,
        formData.email,
        formData.password,
        'CUSTOMER'
      );

      // စာရင်းသွင်းခြင်း အောင်မြင်ပါက Customer Dashboard သို့ Page Force Reload မလုပ်ဘဲ SPA စံနှုန်းအတိုင်း သွားရောက်ခြင်း
      navigate('/customer/dashboard', { replace: true });
    } catch (error) {
      // AuthContext သို့မဟုတ် API layer မှ တက်လာသော သီးခြား error စာသားများကို ဖမ်းယူပြသခြင်း
      setApiError(
        error.response?.data?.message || 'Registration failed. Username or Email might already exist.'
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      { ခေါင်းစဉ် စာသား }
      <div className="mb-6 text-left">
        <h2 className="text-xl font-bold text-slate-900">Create Account</h2>
        <p className="text-sm text-slate-500 mt-1">Join ParcelFlow to experience real-time parcel delivery mapping.</p>
      </div>

      { API Exception Error Alert Display }
      {apiError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-status-cancelled text-sm rounded-lg font-medium text-left flex items-center gap-2 animate-in fade-in duration-200">
          <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{apiError}</span>
        </div>
      )}

      { Registration Process Form }
      <form onSubmit={handleSubmit} noValidate>
        <Input
          label="Full Name"
          type="text"
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          placeholder="John Doe"
          error={errors.fullName}
          disabled={isSubmitting}
          required
        />

        <Input
          label="Username"
          type="text"
          name="username"
          value={formData.username}
          onChange={handleChange}
          placeholder="johndoe123"
          error={errors.username}
          disabled={isSubmitting}
          required
        />

        <Input
          label="Email Address"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="johndoe@example.com"
          error={errors.email}
          disabled={isSubmitting}
          required
        />

        <Input
          label="Phone Number"
          type="tel"
          name="phoneNumber"
          value={formData.phoneNumber}
          onChange={handleChange}
          placeholder="09123456789"
          error={errors.phoneNumber}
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
            Sign Up
          </Button>
        </div>
      </form>

      { ပြန်လည်ဝင်ရောက်ရန် လမ်းညွှန်ချက် Link }
      <div className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-default hover:text-brand-dark transition-colors duration-200">
          Sign In
        </Link>
      </div>
    </div>
  );
};

export default Register;*/