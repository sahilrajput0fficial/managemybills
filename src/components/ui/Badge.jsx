import React from 'react';

const Badge = ({ variant = 'draft', children, className = '' }) => {
  const variants = {
    draft: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
    confirmed: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
    paid: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400',
    partial: 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400',
    cancelled: 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400',
    pending: 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400',
    overdue: 'bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-400',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
