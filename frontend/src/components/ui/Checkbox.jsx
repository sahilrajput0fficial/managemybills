import React from 'react';

const Checkbox = ({ label, id, className = '', ...props }) => {
  return (
    <div className="flex items-center gap-3 py-2">
      <input
        id={id}
        type="checkbox"
        className={`w-5 h-5 text-primary bg-slate-100 dark:bg-slate-800 border-0 rounded focus:ring-primary cursor-pointer ${className}`}
        {...props}
      />
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
          {label}
        </label>
      )}
    </div>
  );
};

export default Checkbox;
