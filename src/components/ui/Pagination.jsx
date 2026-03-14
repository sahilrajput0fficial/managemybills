import React from 'react';
import Button from './Button';

const Pagination = ({ 
  currentPage, 
  totalItems, 
  itemsPerPage, 
  onPageChange 
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const start = totalItems > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const end = Math.min(currentPage * itemsPerPage, totalItems);

  if (totalPages <= 1 && totalItems <= itemsPerPage) {
    if (totalItems === 0) return null;
    return (
      <div className="p-4 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          Showing <span className="text-slate-900 dark:text-white">{start}-{end}</span> of <span className="text-slate-900 dark:text-white">{totalItems}</span>
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
        Showing <span className="text-slate-900 dark:text-white">{start}-{end}</span> of <span className="text-slate-900 dark:text-white">{totalItems}</span>
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          className="px-3 py-1.5 text-[10px] font-bold flex items-center gap-1 bg-white dark:bg-slate-800 uppercase tracking-widest h-9"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
        >
          <span className="material-symbols-outlined text-sm font-bold">chevron_left</span> Previous
        </Button>
        <div className="flex items-center gap-1 px-2">
          <span className="text-[10px] font-black text-slate-400 uppercase">Page</span>
          <span className="text-xs font-bold text-primary bg-primary/5 px-2 py-1 rounded border border-primary/10">{currentPage}</span>
          <span className="text-[10px] font-black text-slate-400 uppercase text-[8px]">of</span>
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{totalPages}</span>
        </div>
        <Button
          variant="outline"
          className="px-3 py-1.5 text-[10px] font-bold flex items-center gap-1 bg-white dark:bg-slate-800 uppercase tracking-widest h-9"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages || totalPages === 0}
        >
          Next <span className="material-symbols-outlined text-sm font-bold">chevron_right</span>
        </Button>
      </div>
    </div>
  );
};

export default Pagination;
