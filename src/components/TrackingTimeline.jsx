import React from 'react';

// 🎯 FIX: Destructured both 'timeline' and 'logs' props to allow flexible cross-compatibility
export const TrackingTimeline = ({ timeline = [], logs = [] }) => {
  
  // If active logs exist, replace baseline timeline arrays dynamically
  const activeTimeline = (logs && logs.length > 0) ? logs : timeline;

  // 1. Render empty state if there is no data
  if (!activeTimeline || activeTimeline.length === 0) {
    return (
      <div className="text-center py-8 text-slate-400 text-xs font-medium bg-white rounded-xl border border-slate-200">
        No tracking history details available yet.
      </div>
    );
  }

  // 2. Helper function to determine the status label and color styling based on text
  const getStatusConfig = (titleText = '', statusText = '') => {
    // Standardize input properties to clean uppercase strings
    const t = String(titleText || '');
    const s = String(statusText || '');
    const text = (t + ' ' + s).toUpperCase();
    
    // Check for Cancelled Status
    if (text.includes('CANCELLED') || text.includes('CANCEL')) {
      return { 
        label: 'Cancelled', 
        dotClass: 'bg-rose-600 ring-rose-100', 
        textClass: 'text-rose-600' 
      };
    }
    
    // Check for Picked Up Status
    if (text.includes('PICKED_UP') || text.includes('PICKED UP')) {
      return { 
        label: 'Picked Up', 
        dotClass: 'bg-blue-600 ring-blue-100', 
        textClass: 'text-blue-600' 
      };
    }
    
    // Check for Driver Assigned Status (Handles Myanmar "အဖွဲ့မှ ပါဆယ်အား လက်ခံ")
    if (text.includes('ASSIGNED') || text.includes('DRIVER') || text.includes('လက်ခံ')) {
      return { 
        label: 'Driver Assigned', 
        dotClass: 'bg-indigo-600 ring-indigo-100', 
        textClass: 'text-indigo-600' 
      };
    }
    
    // Check for Transit Status (Handles Myanmar "လမ်းကြောင်းအတိုင်း", "ပင်မဂိုဒေါင်", "စတင်ဖန်တီး")
    if (
      text.includes('ON WAY') || text.includes('DELIVERING') || 
      text.includes('IN_TRANSIT') || text.includes('TRANSIT') ||
      text.includes('လမ်းကြောင်းအတိုင်း') || text.includes('ပင်မဂိုဒေါင်') || text.includes('စတင်ဖန်တီး')
    ) {
      return { 
        label: 'In Transit', 
        dotClass: 'bg-orange-500 ring-orange-100', 
        textClass: 'text-orange-500' 
      };
    }

    // Check for Delivered Status
    if (text.includes('DELIVERED')) {
      return { 
        label: 'Delivered', 
        dotClass: 'bg-emerald-600 ring-emerald-100', 
        textClass: 'text-emerald-600' 
      };
    }

    // Default fallback status
    return { 
      label: 'Update Log', 
      dotClass: 'bg-slate-500 ring-slate-100', 
      textClass: 'text-slate-600' 
    };
  };

  // 3. Normalizes backend status descriptions into clean English UI headers
  const getCleanTitle = (titleText = '') => {
    const text = String(titleText || '');
    
    if (text.includes('ယာဉ်မောင်းသည် လူကြီးမင်းဆီသို့')) {
      return 'Deliver is route to your delivery location';
    }
    if (text.includes('ပါဆယ်သည် ပင်မဂိုဒေါင်မှ ထွက်ခွာ')) {
      return 'Parcel departed from central warehouse hub';
    }
    if (text.includes('Delivery အဖွဲ့မှ ပါဆယ်အား')) {
      // Strips original strings or appends fallback driver signatures cleanly
      return text.replace('Delivery အဖွဲ့မှ ပါဆယ်အား လက်ခံရယူလိုက်ပါပြီ', 'Parcel assigned to deliver agent');
    }
    if (text.includes('ဖြတ်ပိုင်းအော်ဒါ စတင်ဖန်တီး')) {
      return 'Delivery order successfully initialized';
    }
    return titleText;
  };

  // Safe Date & Time Formatter Helper
  const formatStepTime = (step) => {
    const rawTime = step.time || step.createdAt || step.timestamp;
    if (!rawTime) return 'N/A';
    
    try {
      const dateObj = new Date(rawTime);
      if (isNaN(dateObj.getTime())) return String(rawTime); 
      
      return dateObj.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch (e) {
      return String(rawTime);
    }
  };

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 p-6 md:p-8 text-left font-sans shadow-sm">
      {/* Component Header */}
      <h3 className="text-sm font-bold text-slate-800 mb-6 uppercase tracking-wide border-b border-slate-100 pb-3 flex items-center gap-2">
        📍 Shipment Progress Timeline
      </h3>

      {/* Timeline Container Line */}
      <div className="relative border-l-2 border-slate-200 ml-4 pl-6 space-y-8">
        {activeTimeline.map((step, index) => {
          // The first item (index 0) is treated as the active milestone checkpoint
          const isLatest = index === 0; 
          
          // Fallbacks for dynamic backend descriptions
          const currentStatus = step.status || step.parcelStatus || step.statusDescription || '';
          const rawTitle = step.title || step.description || step.statusDescription || currentStatus;
          
          // Convert database entries to readable English parameters
          const currentTitle = getCleanTitle(rawTitle);
          const config = getStatusConfig(rawTitle, currentStatus);

          return (
            <div key={index} className="relative group">
              {/* Dynamic Status Colored Node Indicator Pin */}
              <div className={`absolute -left-[31px] top-1 w-3 h-3 rounded-full ring-4 transition-all duration-200 ${config.dotClass}`} />
              
              {/* Timeline Content Block */}
              <div className="transition-all duration-200 rounded-lg p-1 -mt-1">
                <span className={`text-xs font-bold uppercase tracking-wide ${isLatest ? config.textClass : 'text-slate-400'}`}>
                  {config.label}
                </span>

                {/* Main Action Description Title */}
                <h4 className={`text-sm font-bold mt-0.5 tracking-tight ${isLatest ? 'text-slate-900 font-extrabold' : 'text-slate-700 font-semibold'}`}>
                  {currentTitle || config.label}
                </h4>

                {/* Timestamp Layer */}
                <p className="text-xs text-slate-400 font-mono mt-1 flex items-center gap-1">
                  🕒 {formatStepTime(step)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TrackingTimeline;
