import React from 'react';

const Radio = ({ label, name, value, checked, onChange, id }) => {
  return (
    <div className="flex items-center gap-3 py-2 cursor-pointer" onClick={() => onChange(value)}>
      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${checked ? 'border-primary bg-primary/10' : 'border-slate-300 dark:border-slate-600'}`}>
        {checked && <div className="w-2.5 h-2.5 rounded-full bg-primary animate-in zoom-in-50 duration-200" />}
      </div>
      {label && (
        <label htmlFor={id} className="text-sm font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
          {label}
        </label>
      )}
    </div>
  );
};

export default Radio;
