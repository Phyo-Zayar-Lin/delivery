import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';

// 🎯 Modern Lucide Icons Integration
import { 
  Users, 
  UserCheck, 
  Search, 
  RefreshCw, 
  UserPlus, 
  MapPin, 
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  ArrowUpDown
} from 'lucide-react';

const DriverManagement = () => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // ACTIVE FILTER STATE: To handle interactive card selection (ALL vs AVAILABLE)
  const [statusFilter, setStatusFilter] = useState('ALL'); 
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('desc'); // Sorting state: Newest vs Oldest based on ID/Creation

  // PAGINATION STATE (၅ ခုစီပြရန် - Updated to split 5 items per page)
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Drivers စာရင်းအား Backend မှ ဆွဲယူခြင်း
  const fetchDrivers = async () => {
    try {
      setLoading(true);
      setError('');
      
      const availableRes = await api.get('/drivers/available');
      let fetchedDrivers = [...availableRes.data];

      try {
        const allDriversRes = await api.get('/drivers');
        if (allDriversRes.data && Array.isArray(allDriversRes.data)) {
          fetchedDrivers = allDriversRes.data;
        }
      } catch (e) {
        console.warn("All-drivers route not built yet, using active list fallback.");
      }

      setDrivers(fetchedDrivers);
    } catch (err) {
      console.error('Error fetching fleet metadata:', err);
      setError('Failed to fetch fleet metadata and courier records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  // Availability Status အား Admin မှ တိုက်ရိုက် ပြောင်းလဲပေးခြင်း
  const handleToggleAvailability = async (username, currentStatus) => {
    if (!username) {
      alert('Cannot update status: No valid driver username found.');
      return;
    }

    try {
      await api.put(`/drivers/${username}/availability`, null, {
        params: { isAvailable: !currentStatus }
      });
      
      setDrivers(prev => prev.map(d => 
        d.user?.username === username ? { ...d, available: !currentStatus } : d
      ));
      
      alert(`Duty status for @${username} has been successfully updated.`);
    } catch (err) {
      console.error('Failed to change status:', err);
      alert(err.response?.data?.message || 'An error occurred while attempting to change driver status.');
    }
  };

  // ကိန်းဂဏန်း Metrics များ တွက်ချက်ခြင်း
  const totalCount = drivers.length;
  const availableCount = drivers.filter(d => d.available).length;

  // Client-side Filtering, Search & Date/ID Sorting Logic (Memoized for performance)
  const filteredDrivers = useMemo(() => {
    let result = drivers.filter(driver => {
      const matchesStatus = 
        statusFilter === 'ALL' || 
        (statusFilter === 'AVAILABLE' && driver.available);

      const nameQuery = driver.driverName || driver.user?.fullName || '';
      const usernameQuery = driver.user?.username || '';
      const plateQuery = driver.vehicleNumber || '';
      const matchesSearch = 
        nameQuery.toLowerCase().includes(searchTerm.toLowerCase()) ||
        usernameQuery.toLowerCase().includes(searchTerm.toLowerCase()) ||
        plateQuery.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesStatus && matchesSearch;
    });

    // Sorting logic based on date / ID (Newest vs Oldest)
    result.sort((a, b) => {
      const dateA = new Date(a.createdAt || a.id || 0).getTime();
      const dateB = new Date(b.createdAt || b.id || 0).getTime();
      
      if (sortOrder === 'desc') {
        return dateB - dateA; // Newest first
      } else {
        return dateA - dateB; // Oldest first
      }
    });

    return result;
  }, [drivers, statusFilter, searchTerm, sortOrder]);

  // Toggle sorting order
  const toggleSortOrder = () => {
    setSortOrder(prev => (prev === 'desc' ? 'asc' : 'desc'));
    setCurrentPage(1);
  };

  // PAGINATION LOGIC တွက်ချက်ခြင်း
  const totalPages = Math.ceil(filteredDrivers.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentDrivers = filteredDrivers.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div className="space-y-6 font-sans text-left max-w-7xl mx-auto p-4 w-full">
      
      {/* Upper Bar */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">Delivers Management</h1>
          <p className="text-xs text-gray-500 mt-0.5">Monitor operational delivers availability, vehicle details, and live GPS metrics.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          
          {/* Search Bar */}
          <div className="relative w-full sm:w-64">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="w-3.5 h-3.5 text-gray-400" />
            </span>
            <input
              type="text"
              placeholder="Search name or plate..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full text-xs pl-9 pr-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 font-medium text-slate-800"
            />
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={fetchDrivers} 
              className="px-3 py-2 text-xs font-bold bg-white hover:bg-slate-50 border border-gray-200 text-slate-700 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap active:scale-95 shadow-xs"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-500" /> Refresh
            </button>

            <Link to="/admin/drivers/register" className="w-full sm:w-auto">
              <button className="w-full px-4 py-2 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-amber-500 rounded-lg flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer whitespace-nowrap active:scale-95">
                <UserPlus className="w-3.5 h-3.5" /> Add Deliver
              </button>
            </Link>
          </div>

        </div>
      </div>

      {/* Sorting & Filter Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-2 ml-2">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Filter Status:</span>
          <span className="text-xs font-extrabold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
            {statusFilter === 'ALL' ? 'Showing All Records' : 'Showing Available Only'}
          </span>
        </div>

        <button
          onClick={toggleSortOrder}
          className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs ml-auto"
        >
          <ArrowUpDown size={14} />
          {sortOrder === 'desc' ? 'Sort: Newest First' : 'Sort: Oldest First'}
        </button>
      </div>

      {/* Fleet Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        {/* Card 1: Total Delivers */}
        <div 
          onClick={() => { setStatusFilter('ALL'); setCurrentPage(1); }}
          className={`p-5 rounded-xl border transition-all cursor-pointer shadow-sm relative ${
            statusFilter === 'ALL' 
              ? 'bg-amber-50/40 border-amber-500 ring-2 ring-amber-500/10' 
              : 'bg-white border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-gray-400 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Total Delivers
            </span>
            {statusFilter === 'ALL' && <span className="text-amber-500 text-[10px] bg-amber-100/60 px-1.5 py-0.5 rounded font-bold">Active</span>}
          </div>
          <div className="text-3xl font-extrabold text-gray-900 mt-2">{totalCount}</div>
        </div>

        {/* Card 2: Available */}
        <div 
          onClick={() => { setStatusFilter('AVAILABLE'); setCurrentPage(1); }}
          className={`p-5 rounded-xl border border-l-4 transition-all cursor-pointer shadow-sm relative ${
            statusFilter === 'AVAILABLE' 
              ? 'bg-green-50/30 border-green-500 ring-2 ring-green-500/10' 
              : 'bg-white border-gray-200 border-l-green-500 hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-green-600 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5" /> Available
            </span>
            {statusFilter === 'AVAILABLE' && <span className="text-green-600 text-[10px] bg-green-100/60 px-1.5 py-0.5 rounded font-bold">Active</span>}
          </div>
          <div className="text-3xl font-extrabold text-green-600 mt-2">{availableCount}</div>
        </div>

      </div>

      {/* Main Table Content */}
      {loading ? (
        <div className="p-12 flex justify-center items-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 text-xs font-semibold flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" /> {error}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-gray-50/60 px-6 py-3.5 border-b border-gray-100 flex justify-between items-center">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-4 h-4 text-slate-400" />
              {statusFilter === 'ALL' ? 'All Delivers' : 'Available/Online'} List ({filteredDrivers.length})
            </span>
            <span className="text-[11px] font-bold text-slate-400">
              Sorted by: {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
            </span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 text-[11px] uppercase tracking-wider font-bold">
                  <th className="p-4">Deliver Information</th>
                  <th className="p-4">Vehicle Details</th>
                  <th className="p-4">Current GPS Location</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                {filteredDrivers.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="p-8 text-center text-gray-400 font-medium">No couriers match the selected parameters.</td>
                  </tr>
                ) : (
                  currentDrivers.map((driver) => (
                    <tr key={driver.id} className="hover:bg-gray-50/40 transition-colors">
                      {/* Driver Metadata */}
                      <td className="p-4">
                        <div className="font-extrabold text-gray-900 text-sm">{driver.driverName || driver.user?.fullName || 'Unknown Driver'}</div>
                        <div className="text-gray-500 font-mono text-[11px] mt-0.5">@{driver.user?.username || 'No Handle'}</div>
                      </td>
                      
                      {/* Vehicle Specifications */}
                      <td className="p-4">
                        <div className="font-bold text-gray-900">{driver.vehicleNumber || 'N/A'}</div>
                        <div className="mt-1">
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-bold tracking-wider uppercase">
                            {driver.vehicleType || 'MOTORCYCLE'}
                          </span>
                        </div>
                      </td>

                      {/* Live Telemetry Coordinates */}
                      <td className="p-4 font-mono">
                        {driver.currentLatitude && driver.currentLongitude ? (
                          <div className="flex flex-col text-[11px] text-gray-950 font-semibold bg-slate-50 border border-slate-100 p-2 rounded-lg w-fit">
                            <div className="flex items-center gap-1"><span className="text-slate-400 text-[10px]">LAT:</span> {driver.currentLatitude.toFixed(5)}</div>
                            <div className="flex items-center gap-1"><span className="text-slate-400 text-[10px]">LNG:</span> {driver.currentLongitude.toFixed(5)}</div>
                          </div>
                        ) : (
                          <span className="text-rose-600 bg-rose-50/50 border border-rose-100 font-bold text-[10px] px-2 py-1 rounded flex items-center gap-1 w-fit">
                            <AlertCircle className="w-3.5 h-3.5" /> No GPS Signal
                          </span>
                        )}
                      </td>

                      {/* Fleet Ready Status Badge */}
                      <td className="p-4">
                        {driver.available ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide bg-emerald-50 text-emerald-700 border border-emerald-100">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                            AVAILABLE
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide bg-rose-50 text-rose-700 border border-rose-100">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-600"></span>
                            UNAVAILABLE
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION CONTROLS (5 items per page) */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/50 px-6 py-4">
              <div className="flex flex-1 justify-between sm:hidden">
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} 
                  disabled={currentPage === 1} 
                  className="px-4 py-2 border rounded-md bg-white text-gray-700 text-xs font-bold disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button 
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} 
                  disabled={currentPage === totalPages} 
                  className="px-4 py-2 border rounded-md bg-white text-gray-700 text-xs font-bold disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
              
              <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs text-slate-600">
                    Showing <span className="font-bold text-gray-900">{indexOfFirstItem + 1}</span> to <span className="font-bold text-gray-900">{Math.min(indexOfLastItem, filteredDrivers.length)}</span> of <span className="font-bold text-gray-900">{filteredDrivers.length}</span> records
                  </p>
                </div>
                <nav className="inline-flex -space-x-px rounded-md shadow-sm bg-white border border-gray-200 overflow-hidden">
                  <button 
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} 
                    disabled={currentPage === 1} 
                    className="p-2 text-slate-500 hover:bg-slate-50 font-bold border-r disabled:opacity-30 cursor-pointer active:bg-slate-100 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {[...Array(totalPages)].map((_, i) => (
                    <button 
                      key={i} 
                      onClick={() => setCurrentPage(i + 1)} 
                      className={`px-3.5 py-2 text-xs font-bold border-r last:border-r-0 cursor-pointer transition-colors ${
                        currentPage === i + 1 ? 'bg-amber-500 text-slate-950 font-black border-amber-500' : 'text-slate-700 hover:bg-gray-50'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button 
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} 
                    disabled={currentPage === totalPages} 
                    className="p-2 text-slate-500 hover:bg-slate-50 font-bold disabled:opacity-30 cursor-pointer active:bg-slate-100 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </nav>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default DriverManagement;