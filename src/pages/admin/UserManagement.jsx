import React, { useState, useEffect } from 'react';
import { 
  RefreshCw, 
  Check, 
  AlertTriangle, 
  Trash2, 
  Inbox, 
  CreditCard, 
  ChevronLeft, 
  ChevronRight, 
  X,
  Edit,
  UserCheck,
  ArrowUpDown
} from 'lucide-react';
import api from '../../services/api';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateSortOrder, setDateSortOrder] = useState('NEWEST'); // 'NEWEST' or 'OLDEST'
  
  // Pagination State Configuration
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; // Entries per page
  
  // Modals Controlling States
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  
  // Update/Edit Form State
  const [editFormData, setEditFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    vehicleNumber: ''
  });

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Custom Toast/Alert Modal State
  const [notification, setNotification] = useState({ show: false, title: '', desc: '', type: 'success' });
  
  // Custom Delete Confirmation Modal State
  const [deleteConfirm, setDeleteConfirm] = useState({ show: false, id: null, name: '' });

  // Fetch initial user list
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/users'); 
      setUsers(response?.data || []);
    } catch (err) {
      console.error('🔴 Detailed Fetch Error:', err);
      if (err.response) {
        const serverMessage = err.response.data?.message || err.response.data;
        setError(`Backend Error (${err.response.status}): ${typeof serverMessage === 'string' ? serverMessage : 'Access denied or data error.'}`);
      } else if (err.request) {
        setError('Network Error: Cannot connect to the backend server. Check the port number or network security.');
      } else {
        setError(`Error: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Open Edit Modal
  const openEditModal = (user) => {
    setEditingUser(user);
    setEditFormData({
      fullName: user.fullName || '',
      email: user.email || '',
      phoneNumber: user.phoneNumber || '',
      vehicleNumber: user.vehicleNumber || ''
    });
    setFormError('');
    setShowEditModal(true);
  };

  // Save updated data to the system (PUT /users/{id})
  const handleUpdateUser = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await api.put(`/users/${editingUser.id}`, editFormData);
      setShowEditModal(false);
      
      setNotification({
        show: true,
        title: 'Update Successful',
        desc: 'User details have been successfully updated in the system.',
        type: 'success'
      });
      fetchUsers();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save changes.');
    } finally {
      setSubmitting(false);
    }
  };

  // Open dialog to ask for delete confirmation
  const openDeleteConfirmation = (id, name) => {
    setDeleteConfirm({ show: true, id, name });
  };

  // Permanently delete account from the system (DELETE /users/{id})
  const handleExecuteDelete = async () => {
    const { id } = deleteConfirm;
    setDeleteConfirm({ show: false, id: null, name: '' });
    
    try {
      await api.delete(`/users/${id}`);
      setNotification({
        show: true,
        title: 'Deleted Successfully',
        desc: 'The user account has been permanently deleted from the system.',
        type: 'success'
      });
      fetchUsers();
    } catch (err) {
      setNotification({
        show: true,
        title: 'Failed',
        desc: err.response?.data?.message || 'Account deletion failed.',
        type: 'error'
      });
    }
  };

  // Calculate counts for each role across all users
  const roleCounts = {
    ALL: users.length,
    ADMIN: users.filter(u => u.role === 'ADMIN').length,
    DRIVER: users.filter(u => u.role === 'DRIVER').length,
    CUSTOMER: users.filter(u => u.role === 'CUSTOMER').length,
  };

  // Client-Side Dynamic Filtering and Search Engine
  const filteredUsers = users.filter(user => {
    const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
    const nameStr = user.fullName || '';
    const nameUser = user.username || '';
    const emailStr = user.email || '';
    
    return matchesRole && (
      nameStr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      nameUser.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emailStr.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  // Sorting Logic by Date (assumes properties like createdAt, dateJoined, or falling back to ID/index if missing)
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    const dateA = new Date(a.createdAt || a.dateJoined || a.updatedAt || 0);
    const dateB = new Date(b.createdAt || b.dateJoined || b.updatedAt || 0);

    // Fallback comparison using ID if dates are identical or missing
    if (dateA.getTime() === dateB.getTime()) {
      return dateSortOrder === 'NEWEST' ? b.id - a.id : a.id - b.id;
    }

    return dateSortOrder === 'NEWEST' ? dateB - dateA : dateA - dateB;
  });

  // Pagination Logic to Segment Data Items by 5
  const totalPages = Math.ceil(sortedUsers.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  
  // Stores the active 5 datasets currently displayed inside the table view
  const currentUsers = sortedUsers.slice(indexOfFirstItem, indexOfLastItem);

  // Helper actions to automatically reset page view index when running new filters or keywords
  const handleRoleFilterChange = (role) => {
    setRoleFilter(role);
    setCurrentPage(1);
  };

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const toggleDateSort = () => {
    setDateSortOrder(prev => prev === 'NEWEST' ? 'OLDEST' : 'NEWEST');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 font-sans text-left max-w-7xl mx-auto w-full relative">
      
      {/* 1. CUSTOM NOTIFICATION ALERT MODAL */}
      {notification.show && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm transition-all">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-gray-100 text-center space-y-4">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto shadow-inner
              ${notification.type === 'success' ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-50 text-rose-500'}`}
            >
              {notification.type === 'success' ? <Check size={24} /> : <AlertTriangle size={24} />}
            </div>
            <div className="space-y-1">
              <h3 className="text-gray-900 font-extrabold text-base">{notification.title}</h3>
              <p className="text-slate-600 text-xs leading-relaxed px-1">{notification.desc}</p>
            </div>
            <button
              onClick={() => setNotification({ ...notification, show: false })}
              className="w-full py-2.5 bg-slate-950 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer focus:outline-none"
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* 2. CUSTOM CONFIRMATION MODAL (DELETE BLOCK) */}
      {deleteConfirm.show && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm transition-all">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-gray-100 space-y-4 text-center">
            <div className="w-14 h-14 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <Trash2 size={24} />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-gray-955 font-black text-base">Are you sure?</h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Are you sure you want to permanently delete user <span className="font-extrabold text-slate-900">"{deleteConfirm.name}"</span> from the system? This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirm({ show: false, id: null, name: '' })}
                className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl text-xs transition-colors cursor-pointer focus:outline-none"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteDelete}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition-colors shadow-sm shadow-rose-600/10 cursor-pointer focus:outline-none"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Controller Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">User Accounts Management</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            A place to manage the accounts of all users and drivers in the system.
          </p>
        </div>
        
        <button 
          onClick={fetchUsers}
          disabled={loading}
          className="px-4 py-1.5 text-xs font-bold bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-700 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
        </button>
      </div>

      {/* Real-time Query Filters & Date Sort Layout */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="w-full md:w-1/3">
          <input
            type="text"
            placeholder="Search by name, username, or email..."
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full px-4 py-2 border border-gray-200 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-gray-50/50 text-gray-800 placeholder-slate-500"
          />
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end overflow-x-auto pb-1 md:pb-0">
          <button
            onClick={toggleDateSort}
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
            title="Sort by creation date"
          >
            <ArrowUpDown size={13} className="text-amber-600" />
            <span>Date: {dateSortOrder === 'NEWEST' ? 'Newest First' : 'Oldest First'}</span>
          </button>

          <div className="flex gap-2 shrink-0">
            {['ALL', 'ADMIN', 'DRIVER', 'CUSTOMER'].map((role) => (
              <button
                key={role}
                onClick={() => handleRoleFilterChange(role)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  roleFilter === role 
                    ? 'bg-amber-600 border-amber-700 text-white shadow-sm' 
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Count Summary Cards Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div 
          onClick={() => handleRoleFilterChange('ALL')} 
          className={`p-5 rounded-xl border cursor-pointer transition-all ${roleFilter === 'ALL' ? 'bg-amber-50/50 border-amber-500 shadow-sm' : 'bg-white border-gray-200 hover:border-gray-300'}`}
        >
          <div className="text-xs font-black text-slate-500 uppercase tracking-wider">Total Users</div>
          <div className="text-3xl font-black text-gray-900 mt-2">{roleCounts.ALL}</div>
        </div>
        <div 
          onClick={() => handleRoleFilterChange('ADMIN')} 
          className={`p-5 rounded-xl border cursor-pointer transition-all ${roleFilter === 'ADMIN' ? 'bg-purple-50/50 border-purple-500 shadow-sm' : 'bg-white border-gray-200 hover:border-gray-300'}`}
        >
          <div className="text-xs font-black text-purple-600 uppercase tracking-wider">Admins</div>
          <div className="text-3xl font-black text-slate-900 mt-2">{roleCounts.ADMIN}</div>
        </div>
        <div 
          onClick={() => handleRoleFilterChange('DRIVER')} 
          className={`p-5 rounded-xl border cursor-pointer transition-all ${roleFilter === 'DRIVER' ? 'bg-blue-50/50 border-blue-500 shadow-sm' : 'bg-white border-gray-200 hover:border-gray-300'}`}
        >
          <div className="text-xs font-black text-blue-600 uppercase tracking-wider">Drivers</div>
          <div className="text-3xl font-black text-slate-900 mt-2">{roleCounts.DRIVER}</div>
        </div>
        <div 
          onClick={() => handleRoleFilterChange('CUSTOMER')} 
          className={`p-5 rounded-xl border cursor-pointer transition-all ${roleFilter === 'CUSTOMER' ? 'bg-slate-100 border-slate-400 shadow-sm' : 'bg-white border-gray-200 hover:border-gray-300'}`}
        >
          <div className="text-xs font-black text-slate-600 uppercase tracking-wider">Customers</div>
          <div className="text-3xl font-black text-slate-900 mt-2">{roleCounts.CUSTOMER}</div>
        </div>
      </div>

      {/* Grid Rendering Layout */}
      {loading ? (
        <div className="p-12 flex justify-center items-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 text-xs font-semibold flex justify-between items-center">
          <span className="flex items-center gap-1.5"><AlertTriangle size={14} /> {error}</span>
          <button onClick={fetchUsers} className="bg-red-100 hover:bg-red-200 px-3 py-1.5 rounded-md transition-all text-[11px] text-red-950 font-bold cursor-pointer flex items-center gap-1">
            <RefreshCw size={12} /> Retry
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-slate-600 text-[11px] uppercase tracking-wider font-extrabold">
                  <th className="p-4">ID</th>
                  <th className="p-4">Full Name</th>
                  <th className="p-4">Email Address</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Role</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs text-gray-800">
                {sortedUsers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-500 font-bold">
                      <div className="flex flex-col items-center justify-center gap-1 text-slate-400">
                        <Inbox size={24} />
                        <span>No users found in this category.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  /* Map structure loop rendering exclusively the active 5 datasets matching pagination config */
                  currentUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 font-mono font-bold text-slate-500">#{user.id}</td>
                      <td className="p-4">
                        <div className="font-extrabold text-gray-900 text-sm">{user.fullName || user.username}</div>
                        <div className="text-slate-500 font-mono text-[11px] mt-0.5">@{user.username}</div>
                      </td>
                      <td className="p-4 font-bold text-slate-700">{user.email}</td>
                      <td className="p-4">
                        <div className="font-mono font-bold text-gray-700">{user.phoneNumber || 'N/A'}</div>
                        {user.role === 'DRIVER' && (
                          <div className="text-[10px] text-amber-700 font-black mt-0.5 flex items-center gap-1">
                            <CreditCard size={11} /> {user.vehicleNumber || 'No Plate'} ({user.vehicleType || 'MOTORCYCLE'})
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-black tracking-wide uppercase ${
                          user.role === 'ADMIN' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                          user.role === 'DRIVER' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                          'bg-slate-50 text-slate-700 border border-slate-200'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4 text-center flex justify-center gap-1.5 items-center">
                        {user.role !== 'ADMIN' ? (
                          <>
                            <button 
                              onClick={() => openEditModal(user)} 
                              className="px-2.5 py-1.5 bg-sky-50 text-sky-700 border border-sky-200 rounded-lg hover:bg-sky-100 font-extrabold transition-all cursor-pointer flex items-center gap-1"
                            >
                              <Edit size={12} /> Edit
                            </button>
                            <button 
                              onClick={() => openDeleteConfirmation(user.id, user.fullName || user.username)} 
                              className="px-2.5 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-100 font-extrabold transition-all cursor-pointer flex items-center gap-1"
                            >
                              <Trash2 size={12} /> Delete
                            </button>
                          </>
                        ) : (
                          <span className="text-slate-500 font-bold italic select-none flex items-center gap-1"><UserCheck size={12} /> Protected</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Active Navigation Controllers Embedded for Managing Pagination Toggles */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/50 px-6 py-4">
              {/* Mobile View Responsive Button */}
              <div className="flex flex-1 justify-between sm:hidden">
                <button
                  onClick={() => {
                    setCurrentPage(prev => Math.max(prev - 1, 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  disabled={currentPage === 1}
                  className="px-4 py-2 text-xs font-bold border border-gray-300 rounded-md bg-white text-gray-700 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
                >
                  <ChevronLeft size={14} /> Previous
                </button>
                <button
                  onClick={() => {
                    setCurrentPage(prev => Math.min(prev + 1, totalPages));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  disabled={currentPage === totalPages}
                  className="ml-3 px-4 py-2 text-xs font-bold border border-gray-300 rounded-md bg-white text-gray-700 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>

              {/* Desktop View Pagination Detail & Indicator Buttons */}
              <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs text-slate-600 font-medium">
                    Showing <span className="font-extrabold text-gray-900">{indexOfFirstItem + 1}</span> to <span className="font-extrabold text-gray-900">{Math.min(indexOfLastItem, sortedUsers.length)}</span> of <span className="font-extrabold text-gray-900">{sortedUsers.length}</span> users
                  </p>
                </div>
                <div>
                  <nav className="inline-flex -space-x-px rounded-md shadow-xs bg-white border border-gray-200 overflow-hidden" aria-label="Pagination">
                    {/* Backward Button */}
                    <button
                      onClick={() => {
                        setCurrentPage(prev => Math.max(prev - 1, 1));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      disabled={currentPage === 1}
                      className="px-3 py-2 text-slate-500 hover:bg-gray-50 font-bold border-r border-gray-200 disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    
                    {/* Number List */}
                    {[...Array(totalPages)].map((_, index) => (
                      <button
                        key={index + 1}
                        onClick={() => {
                          setCurrentPage(index + 1);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`px-4 py-2 text-xs font-extrabold border-r border-gray-200 cursor-pointer last:border-r-0 ${
                          currentPage === index + 1
                            ? 'bg-amber-500 text-slate-950 font-black'
                            : 'text-slate-700 hover:bg-gray-50'
                        }`}
                      >
                        {index + 1}
                      </button>
                    ))}

                    {/* Forward Button */}
                    <button
                      onClick={() => {
                        setCurrentPage(prev => Math.min(prev + 1, totalPages));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      disabled={currentPage === totalPages}
                      className="px-3 py-2 text-slate-500 hover:bg-gray-50 font-bold disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* EDIT ACCOUNT MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4 transition-all">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl p-6 space-y-4 transition-all transform scale-100">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="text-sm font-black text-gray-900">Edit Details (ID: #{editingUser?.id})</h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-600 font-bold hover:text-gray-800 cursor-pointer"><X size={16} /></button>
            </div>
            
            <form onSubmit={handleUpdateUser} className="space-y-4 text-xs">
              {formError && <div className="bg-red-50 text-red-700 p-2.5 rounded-lg border font-medium">{formError}</div>}
              <div className="space-y-1">
                <label className="font-extrabold text-slate-700">Full Name</label>
                <input type="text" required value={editFormData.fullName} onChange={(e) => { setEditFormData({...editFormData, fullName: e.target.value}); if(formError) setFormError(''); }} className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-amber-500 focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="font-extrabold text-slate-700">Email Address</label>
                <input type="email" required value={editFormData.email} onChange={(e) => { setEditFormData({...editFormData, email: e.target.value}); if(formError) setFormError(''); }} className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-amber-500 focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="font-extrabold text-slate-700">Phone Number</label>
                <input type="text" required value={editFormData.phoneNumber} onChange={(e) => { setEditFormData({...editFormData, phoneNumber: e.target.value}); if(formError) setFormError(''); }} className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-amber-500 focus:outline-none" />
              </div>

              {editingUser?.role === 'DRIVER' && (
                <div className="space-y-1 p-3 bg-amber-50/50 border border-amber-100 rounded-lg">
                  <label className="font-extrabold text-amber-800">Vehicle Plate Number</label>
                  <input type="text" value={editFormData.vehicleNumber} onChange={(e) => { setEditFormData({...editFormData, vehicleNumber: e.target.value}); if(formError) setFormError(''); }} className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-amber-500" />
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2 border-t">
                <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2 border rounded-lg text-slate-700 font-bold hover:bg-gray-50 cursor-pointer">Cancel</button>
                <button type="submit" disabled={submitting} className="px-5 py-2 bg-sky-600 text-white font-bold rounded-lg hover:bg-sky-700 disabled:opacity-50 cursor-pointer">{submitting ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;