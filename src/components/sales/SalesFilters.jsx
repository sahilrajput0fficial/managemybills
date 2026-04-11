import React from 'react';
import Input from '../ui/Input';
import DateRangePicker from '../ui/DateRangePicker';

const SalesFilters = ({ 
  search, 
  onSearchChange, 
  status, 
  onStatusChange, 
  dateRange = { start: '', end: '' }, 
  onDateRangeChange = () => {},
  onReset,
  statuses = ['All', 'Draft', 'Partial', 'Paid', 'Cancelled'],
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
        
        <DateRangePicker 
          value={dateRange} 
          onChange={onDateRangeChange} 
        />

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
