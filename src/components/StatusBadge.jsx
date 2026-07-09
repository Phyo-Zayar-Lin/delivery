import React from 'react';

// Memory allocation သက်သာစေရန်နှင့် Render တိုင်း Object အသစ်မဆောက်စေရန် Component ပြင်ပတွင် ထားရှိခြင်း
const STATUS_CONFIG = {
  PENDING: { bg: 'bg-orange-100', text: 'text-orange-800 border-orange-200', label: 'Pending' },
  ASSIGNED: { bg: 'bg-blue-100', text: 'text-blue-800 border-blue-200', label: 'Assigned' },
  PICKED_UP: { bg: 'bg-indigo-100', text: 'text-indigo-800 border-indigo-200', label: 'Picked Up' }, // ထည့်သွင်းရန် ကျန်ခဲ့သော အဆင့်
  IN_TRANSIT: { bg: 'bg-purple-100', text: 'text-purple-800 border-purple-200', label: 'In Transit' },
  DELIVERED: { bg: 'bg-emerald-100', text: 'text-emerald-800 border-emerald-200', label: 'Delivered' },
  CANCELLED: { bg: 'bg-red-100', text: 'text-red-800 border-red-200', label: 'Cancelled' }
};

const DEFAULT_CONFIG = { bg: 'bg-gray-100', text: 'text-gray-800 border-gray-200', label: 'Unknown' };

const StatusBadge = ({ status }) => {
  // Safe lookup: အကယ်၍ status က fallback ဖြစ်ခဲ့လျှင်လည်း label နေရာတွင် parameter အတိုင်းပြပေးမည်
  const current = STATUS_CONFIG[status] || { ...DEFAULT_CONFIG, label: status };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${current.bg} ${current.text}`}>
      <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-current"></span>
      {current.label}
    </span>
  );
};

export default StatusBadge;