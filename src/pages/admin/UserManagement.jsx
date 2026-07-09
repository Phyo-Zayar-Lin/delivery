import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form Registration State (RegisterRequest Specification နှင့် ကွက်တိကိုက်ညီစေရန်)
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    fullName: '',
    phoneNumber: '',
    role: 'CUSTOMER',
    vehicleNumber: '',
    vehicleType: 'MOTORCYCLE'
  });
  
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // ၁။ ကနဦး Users စာရင်းအား ဆွဲယူခြင်း
  // (မှတ်ချက် - အကယ်၍ Backend တွင် GET /api/users သီးသန့်မရှိသေးပါက ယာယီ Mock Data ဖြင့် fallback လုပ်ပေးထားမည်)
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/api/users'); // Admin role ဖြင့် သိမ်းဆည်းထားသော user lookup route
      setUsers(response.data);
    } catch (err) {
      console.warn('Direct GET /api/users endpoint missing, falling back to aggregate driver data...', err);
      try {
        // Fallback: စနစ်ထဲမှ အွန်လိုင်းဒရိုင်ဘာများနှင့် ပါဆယ်လ်ပါ ဒေတာများမှတစ်ဆင့် user profile များကို စုစည်းပြသခြင်း
        const driversRes = await api.get('/api/drivers/available');
        const fallbackUsers = driversRes.data.map(d => ({
          id: d.id,
          username: d.user?.username || 'driver_' + d.id,
          fullName: d.user?.fullName || 'Fleet Driver',
          email: d.user?.email || 'N/A',
          phoneNumber: d.phoneNumber || 'N/A',
          role: 'DRIVER',
          createdAt: d.user?.createdAt || new Date().toISOString()
        }));
        setUsers(fallbackUsers);
      } catch (fallbackErr) {
        setError('အသုံးပြုသူစာရင်း ဆွဲယူရန် ပျက်ကွက်ခဲ့ပါသည်။');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ၂။ အကောင့်အသစ် ဖွင့်လှစ်ပေးခြင်း လုပ်ငန်းစဉ် (Create User)
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    // Validation Checks
    if (formData.username.length < 4 || formData.username.length > 20) {
      setFormError('Username သည် စာလုံးရေ ၄ လုံးမှ ၂၀ လုံးအတွင်း ဖြစ်ရပါမည်။');
      setSubmitting(false);
      return;
    }
    if (formData.password.length < 6) {
      setFormError('စကားဝှက်သည် အနည်းဆုံး စာလုံးရေ ၆ လုံး ရှိရပါမည်။');
      setSubmitting(false);
      return;
    }

    // Backend specification အတိုင်း payload တည်ဆောက်ခြင်း
    const registrationPayload = {
      username: formData.username,
      password: formData.password,
      email: formData.email,
      fullName: formData.fullName,
      phoneNumber: formData.phoneNumber,
      role: formData.role,
      ...(formData.role === 'DRIVER' && {
        vehicleNumber: formData.vehicleNumber,
        vehicleType: formData.vehicleType
      })
    };

    try {
      // AuthController ၏ /api/auth/register endpoint သို့ ပို့လွှတ်ခြင်း
      await api.post('/api/auth/register', registrationPayload);
      
      // အောင်မြင်ပါက Form နှင့် UI အား Reset ချခြင်း
      setShowCreateModal(false);
      setFormData({
        username: '',
        password: '',
        email: '',
        fullName: '',
        phoneNumber: '',
        role: 'CUSTOMER',
        vehicleNumber: '',
        vehicleType: 'MOTORCYCLE'
      });
      alert('အသုံးပြုသူအသစ်အား စနစ်အတွင်းသို့ အောင်မြင်စွာ ထည့်သွင်းပြီးပါပြီ။');
      fetchUsers(); // စာရင်းအား refresh ပြုလုပ်ခြင်း
    } catch (err) {
      console.error('Account generation error:', err);
      setFormError(err.response?.data?.message || 'အကောင့်ဆောက်ရန် ကြိုးပမ်းမှု မအောင်မြင်ပါ။');
    } finally {
      setSubmitting(false);
    }
  };

  // ၃။ Client-side Filtering & Search Logic
  const filteredUsers = users.filter(user => {
    const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
    const matchesSearch = 
      user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesRole && matchesSearch;
  });

  return (
    <div className="space-y-6 font-sans text-left max-w-7xl mx-auto p-4">
      {/* Top Banner Control Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">User Accounts Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">စနစ်အတွင်းရှိ အသုံးပြုသူများနှင့် ဒရိုင်ဘာများအားလုံး၏ အကောင့်များကို စီမံခန့်ခွဲရာနေရာ</p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm rounded-xl shadow-sm transition-all"
        >
          ➕ Create New Account
        </button>
      </div>

      {/* Filter and Query Input Section */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="w-full md:w-1/3">
          <input
            type="text"
            placeholder="အမည်၊ username သို့မဟုတ် email ဖြင့် ရှာဖွေရန်..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-200 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-gray-50/50"
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {['ALL', 'ADMIN', 'DRIVER', 'CUSTOMER'].map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                roleFilter === role 
                  ? 'bg-amber-600 border-amber-700 text-white shadow-sm' 
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {role === 'ALL' ? 'All Roles' : role}
            </button>
          ))}
        </div>
      </div>

      {/* Primary Data Grid / Table Content */}
      {loading ? (
        <div className="p-12 flex justify-center items-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 text-xs font-semibold">{error}</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 text-[11px] uppercase tracking-wider font-bold">
                  <th className="p-4">Full Name / Username</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Phone Number</th>
                  <th className="p-4">Account Type (Role)</th>
                  <th className="p-4">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-gray-400 font-medium">ကိုက်ညီသော သုံးစွဲသူ မရှိပါ။</td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-gray-900 text-sm">{user.fullName}</div>
                        <div className="text-gray-400 font-mono text-[11px] mt-0.5">@{user.username}</div>
                      </td>
                      <td className="p-4 font-medium">{user.email}</td>
                      <td className="p-4 font-mono text-gray-600">{user.phoneNumber || 'N/A'}</td>
                      <td className="p-4">
                        <StatusBadge status={user.role} />
                      </td>
                      <td className="p-4 text-gray-400 font-mono">
                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Account Creation Modal Section */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-xl w-full shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-md font-bold text-gray-900">အကောင့်အသစ် ဖန်တီးပေးခြင်း</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-gray-600 font-bold text-sm">✕</button>
            </div>
            
            <form onSubmit={handleCreateUser} className="p-6 overflow-y-auto space-y-4 text-xs flex-1">
              {formError && (
                <div className="bg-red-50 text-red-700 p-3 rounded-lg border border-red-100 font-medium">{formError}</div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-600">Username *</label>
                  <input type="text" name="username" required value={formData.username} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"/>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-600">Password *</label>
                  <input type="password" name="password" required value={formData.password} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"/>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-600">Full Name *</label>
                <input type="text" name="fullName" required value={formData.fullName} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"/>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-600">Email Address *</label>
                  <input type="email" name="email" required value={formData.email} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"/>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-600">Phone Number *</label>
                  <input type="text" name="phoneNumber" required value={formData.phoneNumber} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"/>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-600">System Privilege Role *</label>
                <select name="role" value={formData.role} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white">
                  <option value="CUSTOMER">CUSTOMER</option>
                  <option value="DRIVER">DRIVER (Fleet Agent)</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>

              {/* Fleet Metadata Fields: Role က DRIVER ဖြစ်မှသာ Dynamic ပေါ်လာမည် */}
              {formData.role === 'DRIVER' && (
                <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-xl space-y-3 animate-in slide-in-from-top-2 duration-200">
                  <h4 className="font-bold text-amber-800 text-sm border-b border-amber-100 pb-1">ယာဉ်မောင်း သတ်မှတ်ချက်များ (Fleet Metadata)</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-bold text-gray-600">Vehicle Number (ယာဉ်အမှတ်)</label>
                      <input type="text" name="vehicleNumber" placeholder="e.g., YGN-2W/1234" value={formData.vehicleNumber} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white"/>
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-gray-600">Vehicle Type (ယာဉ်အမျိုးအစား)</label>
                      <select name="vehicleType" value={formData.vehicleType} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white">
                        <option value="MOTORCYCLE">MOTORCYCLE (ဆိုင်ကယ်)</option>
                        <option value="VAN">VAN (အသေးစား ကုန်တင်ယာဉ်)</option>
                        <option value="TRUCK">TRUCK (တွဲကားကြီး)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-gray-100 flex justify-end gap-2">
                <button 
                  type="button" 
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-600 font-bold rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={submitting}
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shadow-sm disabled:opacity-50"
                >
                  {submitting ? 'Creating Account...' : 'Confirm & Register'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;