import React from 'react';

const EmptyState = ({ icon, title, description, action, className = '' }) => {
  return (
    <div className={`bg-white dark:bg-slate-900 p-12 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center text-center ${className}`}>
      <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
        <span className="material-icons text-slate-400 text-4xl">{icon}</span>
      </div>
      <h3 className="text-lg font-bold mb-2 text-slate-900 dark:text-slate-100">{title}</h3>
      <p className="text-slate-500 dark:text-slate-400 max-w-sm mb-8 text-sm">{description}</p>
      {action && <div className="flex gap-4">{action}</div>}
    </div>
  );
};

export default EmptyState;
