import React, { useState } from 'react';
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
  const [isOpen, setIsOpen] = useState(false);

  // Detect if any active filters are applied (excluding default 'All' state)
  const hasActiveFilters = (status && status !== 'All' && status !== 'ALL') || (dateRange && (dateRange.start || dateRange.end));

  return (
    <>
      {/* Mobile-Only Filter Triggers */}
      <div className="flex md:hidden gap-3 w-full mb-6">
        <div className="flex-1">
          <Input 
            icon="search" 
            placeholder={placeholder}
            className="w-full animate-in fade-in duration-300"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        <button 
          type="button"
          onClick={() => setIsOpen(true)}
          className={`relative size-12 rounded-xl border flex items-center justify-center transition-all shrink-0 shadow-sm ${
            hasActiveFilters 
              ? 'border-primary bg-primary/5 text-primary dark:border-primary-light dark:bg-primary/10 dark:text-primary-light' 
              : 'border-slate-200 bg-white text-slate-500 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
          }`}
        >
          <span className="material-symbols-outlined text-[20px] font-bold">filter_list</span>
          {hasActiveFilters && (
            <span className="absolute -top-1 -right-1 size-3.5 bg-primary dark:bg-primary-light rounded-full border-2 border-slate-50 dark:border-slate-900 flex items-center justify-center text-[8px] text-white font-black animate-pulse">
              !
            </span>
          )}
        </button>
      </div>

      {/* Desktop-Only Row Filters */}
      <div className="hidden md:flex flex-col gap-4 bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-all mb-6">
        <div className="flex flex-wrap items-center gap-4 w-full">
          <div className="relative w-full md:flex-1 md:min-w-[240px]">
            <Input 
              icon="search" 
              placeholder={placeholder}
              className="w-full"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          
          <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg p-1 bg-slate-50 dark:bg-slate-900/50 overflow-x-auto custom-scrollbar no-scrollbar w-full sm:w-auto justify-between sm:justify-start">
            {statuses.map((s) => (
              <button 
                key={s}
                type="button"
                onClick={() => onStatusChange(s)}
                className={`flex-1 sm:flex-none text-center px-4 py-1.5 text-xs font-bold rounded-md transition-all whitespace-nowrap ${
                  status === s 
                    ? 'bg-white dark:bg-slate-700 shadow-sm text-primary dark:text-primary-light' 
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
                }`}
              >
                {s.toUpperCase()}
              </button>
            ))}
          </div>
          
          <div className="w-full sm:w-auto">
            <DateRangePicker 
              value={dateRange} 
              onChange={onDateRangeChange} 
            />
          </div>

          {children}
          
          <button 
            type="button"
            onClick={onReset}
            className="text-[10px] font-black text-primary hover:underline transition-all uppercase tracking-widest w-full sm:w-auto text-center sm:text-left mt-1 sm:mt-0"
          >
            Reset filters
          </button>
        </div>
      </div>

      {/* Mobile Bottom Filter Drawer Sheet */}
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-end justify-center md:hidden">
          {/* Blur Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-all duration-300 animate-in fade-in"
            onClick={() => setIsOpen(false)}
          />

          {/* Drawer Sheet Container */}
          <div className="relative bg-white dark:bg-slate-900 w-full max-h-[85vh] rounded-t-3xl p-6 shadow-[0_-8px_30px_rgb(0,0,0,0.12)] border-t border-slate-200 dark:border-slate-800 animate-in slide-in-from-bottom duration-300 flex flex-col gap-5 overflow-y-auto custom-scrollbar z-[10000]">
            {/* Drag Handle Top Bar */}
            <div className="w-12 h-1 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto" />

            {/* Title & Close Row */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-black text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-primary">filter_alt</span>
                Refine List
              </h3>
              <button 
                onClick={() => setIsOpen(false)}
                className="size-8 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-rose-500 transition-colors"
              >
                <span className="material-symbols-outlined text-lg font-bold">close</span>
              </button>
            </div>

            {/* Filter Content */}
            <div className="flex flex-col gap-6 py-2">
              {/* Status Section */}
              {statuses && statuses.length > 0 && (
                <div className="flex flex-col gap-2.5">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Status Filter
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {statuses.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => onStatusChange(s)}
                        className={`py-3 px-4 text-xs font-bold rounded-xl text-center border-2 transition-all uppercase tracking-wider ${
                          status === s
                            ? 'bg-primary border-primary text-white shadow-md shadow-primary/20'
                            : 'bg-white border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Date Range Picker */}
              <div className="flex flex-col gap-2.5">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Date Range
                </span>
                <div className="w-full">
                  <DateRangePicker 
                    value={dateRange} 
                    onChange={onDateRangeChange} 
                  />
                </div>
              </div>

              {/* Injected Children Filters */}
              {children && (
                <div className="flex flex-col gap-2.5 border-t border-slate-100 dark:border-slate-800 pt-4">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    Advanced Filters
                  </span>
                  <div className="flex flex-col gap-4">
                    {children}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions Footer */}
            <div className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 mt-auto bg-white dark:bg-slate-900 sticky bottom-0">
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setIsOpen(false);
                }}
                className="flex-1 h-12 text-[10px] font-black uppercase tracking-widest border-2 border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all text-center flex items-center justify-center"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex-1 h-12 text-[10px] font-black uppercase tracking-[0.2em] bg-primary text-white rounded-xl shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all text-center flex items-center justify-center"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SalesFilters;
