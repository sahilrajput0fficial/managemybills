import React from 'react';
import Input from '../ui/Input';

const SalesFilters = ({ 
  search, 
  onSearchChange, 
  status, 
  onStatusChange, 
  dateRange, 
  onDateRangeChange,
  onReset,
  statuses = ['All', 'Draft', 'Confirmed', 'Paid', 'Cancelled'],
  placeholder = "Search by number or customer...",
  children
}) => {
  return (
    <div className="flex flex-col gap-4 bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-all mb-6">
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Input 
            icon="search" 
            placeholder={placeholder}
            className="w-full"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        
        <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg p-1 bg-slate-50 dark:bg-slate-900/50 overflow-x-auto custom-scrollbar no-scrollbar">
          {statuses.map((s) => (
            <button 
              key={s}
              type="button"
              onClick={() => onStatusChange(s)}
              className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all whitespace-nowrap ${
                status === s 
                  ? 'bg-white dark:bg-slate-700 shadow-sm text-primary dark:text-primary-light' 
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
              }`}
            >
              {s.toUpperCase()}
            </button>
          ))}
        </div>
        
        <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 bg-white dark:bg-slate-800 transition-colors">
          <span className="material-symbols-outlined text-sm text-slate-400">calendar_today</span>
          <div className="flex items-center gap-1">
            <input 
              type="date" 
              className="text-[10px] bg-transparent border-none focus:ring-0 p-0 w-24 text-slate-600 dark:text-slate-400 font-bold uppercase"
              value={dateRange?.start || ''}
              onChange={(e) => onDateRangeChange({ ...dateRange, start: e.target.value })}
            />
            <span className="text-slate-300">-</span>
            <input 
              type="date" 
              className="text-[10px] bg-transparent border-none focus:ring-0 p-0 w-24 text-slate-600 dark:text-slate-400 font-bold uppercase"
              value={dateRange?.end || ''}
              onChange={(e) => onDateRangeChange({ ...dateRange, end: e.target.value })}
            />
          </div>
        </div>

        {children}
        
        <button 
          type="button"
          onClick={onReset}
          className="text-[10px] font-black text-primary hover:underline transition-all uppercase tracking-widest"
        >
          Reset filters
        </button>
      </div>
    </div>
  );
};

export default SalesFilters;
