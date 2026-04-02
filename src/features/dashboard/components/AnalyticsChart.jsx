import React from 'react';

const AnalyticsChart = () => {
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const values = [
    { sales: 70, purchases: 45 },
    { sales: 85, purchases: 60 },
    { sales: 55, purchases: 80 },
    { sales: 95, purchases: 35 },
    { sales: 65, purchases: 50 },
    { sales: 40, purchases: 30 },
  ];

  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col h-full">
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
      
      <div className="flex-1 flex items-end justify-between gap-4 min-h-[160px] px-2">
        {days.map((day, index) => (
          <div key={day} className="flex flex-col flex-1 items-center gap-3">
            <div className="w-full flex items-end gap-1.5 h-32">
              <div 
                className="flex-1 bg-primary rounded-t-sm transition-all duration-500 hover:opacity-80" 
                style={{ height: `${values[index].sales}%` }}
              ></div>
              <div 
                className="flex-1 bg-slate-100 dark:bg-slate-700 rounded-t-sm transition-all duration-500 hover:opacity-80" 
                style={{ height: `${values[index].purchases}%` }}
              ></div>
            </div>
            <span className="text-[10px] text-slate-400 font-bold">{day}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnalyticsChart;



