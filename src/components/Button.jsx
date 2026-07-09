import React from 'react';

export const Button = ({
  children,
  onClick,
  variant = 'primary',
  isLoading = false,
  type = 'button',
  disabled = false,
  fullWidth = false, // Flexbility အတွက် Prop အသစ်ထည့်သွင်းခြင်း
  className = ''     // လိုအပ်ပါက အပြင်မှ Extra classes များလှမ်းထည့်နိုင်ရန်
}) => {
  
  // w-full ကို dynamic ပြောင်းလဲနိုင်အောင် သီးသန့်ခွဲထုတ်လိုက်သည်
  const baseStyle = "inline-flex items-center justify-center font-medium text-sm px-4 py-2.5 rounded-lg cursor-pointer transition-all duration-200 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 gap-2";
  
  const variants = {
    primary: "bg-brand-default text-white hover:bg-brand-dark shadow-sm",
    secondary: "bg-transparent border border-slate-200 text-slate-700 hover:bg-slate-50",
    danger: "bg-status-cancelled text-white hover:bg-red-700 shadow-sm"
  };

  const widthClass = fullWidth ? "w-full" : "w-auto";

  return (
    <button
      type={type}
      className={`${baseStyle} ${variants[variant]} ${widthClass} ${className}`}
      onClick={onClick}
      disabled={isLoading || disabled}
    >
      {isLoading ? (
        <>
          {/* SVG Loading Spinner Animation */}
          <svg className="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Processing...</span>
        </>
      ) : (
        children
      )}
    </button>
  );
};

export default Button;