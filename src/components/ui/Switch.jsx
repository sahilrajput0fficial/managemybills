import React from 'react';

const Switch = ({ checked, onChange, label, id }) => {
  const handleToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onChange(!checked);
  };

  return (
    <div 
      className="flex items-center gap-3 py-2 cursor-pointer select-none" 
      onClick={handleToggle}
    >
      <div
        role="switch"
        aria-checked={checked}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${checked ? 'bg-primary' : 'bg-slate-200 dark:bg-slate-700'}`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-all shadow-md ${checked ? 'translate-x-6' : 'translate-x-1'}`}
        />
      </div>
      {label && (
        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
          {label}
        </span>
      )}
    </div>
  );
};

export default Switch;
