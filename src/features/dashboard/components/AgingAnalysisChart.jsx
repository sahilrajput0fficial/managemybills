import React from 'react';

const AgingAnalysisChart = ({ data = [], loading }) => {
  const totalBalance = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm h-full">
      <div className="flex items-center justify-between mb-6">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-lg">history</span>
          Receivables Aging
        </h4>
        <div className="text-right">
          <p className="text-[10px] text-slate-400 uppercase font-bold">Total Overdue</p>
          <p className="text-xs font-bold text-rose-600">₹{totalBalance.toLocaleString()}</p>
        </div>
      </div>

      <div className="space-y-4">
        {data.map((item, index) => {
          const percentage = totalBalance > 0 ? (item.value / totalBalance) * 100 : 0;
          const colors = [
            'bg-emerald-500', // 0-30
            'bg-amber-400',   // 31-60
            'bg-orange-500',  // 61-90
            'bg-rose-600'     // 90+
          ];

          return (
            <div key={item.label} className="space-y-1.5">
              <div className="flex justify-between items-center text-[11px] font-bold">
                <span className="text-slate-600 dark:text-slate-400 uppercase tracking-tight">{item.label}</span>
                <span className="text-slate-900 dark:text-white">₹{item.value.toLocaleString()}</span>
              </div>
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden flex">
                <div 
                  className={`h-full ${colors[index]} transition-all duration-1000`} 
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>

      {totalBalance === 0 && !loading && (
        <div className="h-40 flex flex-col items-center justify-center text-center">
          <span className="material-symbols-outlined text-slate-200 dark:text-slate-700 text-4xl mb-2">check_circle</span>
          <p className="text-xs text-slate-400 font-bold">Excellent! No overdue receivables.</p>
        </div>
      )}
    </div>
  );
};

export default AgingAnalysisChart;
