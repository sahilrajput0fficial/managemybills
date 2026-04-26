import React from 'react';

const Card = ({ title, value, icon, trend, trendValue, iconColor = 'slate', className = '', children }) => {
  const iconColors = {
    primary: 'bg-primary/10 text-primary',
    amber: 'bg-amber-500/10 text-amber-500',
    blue: 'bg-blue-500/10 text-blue-500',
    emerald: 'bg-emerald-500/10 text-emerald-500',
    slate: 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400',
    rose: 'bg-rose-500/10 text-rose-500',
  };

  return (
    <div className={`relative bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col ${className}`}>
      {children ? (
        children
      ) : (
        <>
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">{title}</span>
          <div className="flex items-baseline justify-between">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">{value}</h3>
            {trend && (
              <span className={`flex items-center text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                trend === 'up' 
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' 
                  : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
              }`}>
                {trend === 'up' ? '+' : '-'}{trendValue}
              </span>
            )}
          </div>
          {icon && (
            <div className={`mt-2 w-8 h-8 ${iconColors[iconColor]} rounded-lg flex items-center justify-center self-start`}>
              <span className="material-symbols-outlined text-[18px]">{icon}</span>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Card;
