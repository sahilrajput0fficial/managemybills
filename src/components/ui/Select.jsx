import React from 'react';

const Select = ({ label, options = [], className = '', required, ...props }) => {
  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <select
        className={`w-full px-4 py-2 bg-slate-100 dark:bg-slate-800 border-0 focus:ring-2 focus:ring-primary rounded-lg text-sm transition-all outline-none text-slate-900 dark:text-slate-100 ${className}`}
        {...props}
      >
        {options.map((option, index) => {
          const isObject = typeof option === 'object' && option !== null;
          const label = isObject ? option.label : option;
          const value = isObject ? option.value : option;
          
          return (
            <option key={index} value={value ?? ''}>
              {String(label ?? '')}
            </option>
          );
        })}
      </select>
    </div>
  );
};

export default Select;
