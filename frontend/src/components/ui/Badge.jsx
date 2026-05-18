import React from 'react';

const Badge = ({ variant = 'draft', children, className = '' }) => {
  const normalizedVariant = (variant || 'draft').toLowerCase();

  const variants = {
    draft: 'bg-slate-150/60 text-slate-650 dark:bg-slate-800/40 dark:text-slate-400',
    confirmed: 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 border border-blue-100/50 dark:border-blue-900/30',
    paid: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-100/40 dark:border-emerald-900/30',
    partial: 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-100/40 dark:border-amber-900/30',
    cancelled: 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 border border-rose-100/40 dark:border-rose-900/30',
    pending: 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-100/40 dark:border-amber-900/30',
    overdue: 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-450 border border-rose-100/40 dark:border-rose-900/30',
  };

  const dotColors = {
    draft: 'bg-slate-450',
    confirmed: 'bg-blue-500',
    paid: 'bg-emerald-500',
    partial: 'bg-amber-500',
    cancelled: 'bg-rose-500',
    pending: 'bg-amber-500',
    overdue: 'bg-rose-500',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${variants[normalizedVariant] || variants.draft} ${className}`}>
      <span className={`size-1.5 rounded-full ${dotColors[normalizedVariant] || 'bg-slate-400'}`} />
      {children}
    </span>
  );
};

export default Badge;
