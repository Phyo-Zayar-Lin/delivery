import React from 'react';

export const Input = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  error,
  disabled = false,
  required = false,
  className = '', // Layout flexibility အတွက် အပြင်က Class လှမ်းယူနိုင်ရန် ထည့်သွင်းခြင်း
  ...rest
}) => {
  return (
    // mb-5 ကို ဖယ်ထုတ်ပြီး className ထဲ ပေါင်းထည့်ပေးလိုက်သဖြင့် အပြင်ကနေ ပုံဖော်ရလွယ်ကူသွားမည်
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {/* Field Label */}
      {label && (
        <label htmlFor={name} className="text-sm font-medium text-slate-800 text-left">
          {label} {required && <span className="text-status-cancelled">*</span>}
        </label>
      )}
      
      {/* Input Field Control */}
      <div className="relative flex items-center">
        <input
          id={name}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={`
            w-full font-sans text-sm px-3.5 py-2.5 rounded-lg border bg-white text-slate-900 outline-none transition-all duration-200
            disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed
            ${error 
              ? 'border-status-cancelled focus:ring-3 focus:ring-red-500/15' 
              : 'border-slate-200 focus:border-brand-default focus:ring-3 focus:ring-brand-default/15'
            }
          `}
          {...rest}
        />
      </div>

      {/* API သို့မဟုတ် Client-side Validation Error Message */}
      {error && (
        <span className="text-xs text-status-cancelled text-left font-medium mt-0.5 animate-in fade-in duration-200">
          {error}
        </span>
      )}
    </div>
  );
};

export default Input;