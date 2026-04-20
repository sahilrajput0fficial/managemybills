import React from 'react';

const AnalyticsChart = ({ data = [], loading }) => {
  // If no data, show a few placeholders
  const displayData = data.length > 0 ? data.slice(-7) : [
    { label: '...', salesPct: 10, purchasesPct: 10 },
    { label: '...', salesPct: 10, purchasesPct: 10 },
    { label: '...', salesPct: 10, purchasesPct: 10 },
    { label: '...', salesPct: 10, purchasesPct: 10 },
    { label: '...', salesPct: 10, purchasesPct: 10 },
    { label: '...', salesPct: 10, purchasesPct: 10 },
    { label: '...', salesPct: 10, purchasesPct: 10 },
  ];

  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col h-full min-h-[250px]">
      <div className="flex items-center justify-between mb-6">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">Sales vs Purchases</h4>
        <div className="flex items-center gap-4 text-[10px] font-bold">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm bg-primary"></div>
            <span className="text-slate-500 uppercase">Sales</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm bg-slate-200 dark:bg-slate-600"></div>
            <span className="text-slate-500 uppercase">Purchases</span>
          </div>
        </div>
      </div>
      
      <div className="flex-1 flex items-end justify-between gap-2 sm:gap-4 px-2">
        {displayData.map((item, index) => (
          <div key={`${item.label}-${index}`} className="flex flex-col flex-1 items-center gap-3">
            <div className="w-full flex items-end gap-1 sm:gap-1.5 h-32">
              <div 
                className={`flex-1 bg-primary rounded-t-sm transition-all duration-500 hover:opacity-80 ${loading ? 'animate-pulse bg-slate-200 dark:bg-slate-700' : ''}`} 
                style={{ height: `${item.salesPct}%` }}
                title={`Sales: ₹${parseFloat(item.sales || 0).toLocaleString()}`}
              ></div>
              <div 
                className={`flex-1 bg-slate-100 dark:bg-slate-700 rounded-t-sm transition-all duration-500 hover:opacity-80 ${loading ? 'animate-pulse' : ''}`} 
                style={{ height: `${item.purchasesPct}%` }}
                title={`Purchases: ₹${parseFloat(item.purchases || 0).toLocaleString()}`}
              ></div>
            </div>
            <span className="text-[10px] text-slate-400 font-bold truncate w-full text-center">{item.label}</span>
          </div>
        ))}
      </div>
      
      {data.length === 0 && !loading && (
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center pointer-events-none">
          <p className="text-xs text-slate-400 font-medium">No trend data available for this period</p>
        </div>
      )}
    </div>
  );
};

export default AnalyticsChart;



