import React, { useState } from 'react';

const AlertItem = ({ icon, label, count, colorClass, items = [], isOpen, onToggle, actionLabel, loading }) => {
  return (
    <div className="border border-slate-100 dark:border-slate-700 rounded-xl overflow-hidden transition-all duration-300">
      <button 
        onClick={onToggle}
        className="w-full flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className={`material-symbols-outlined text-xl ${colorClass} ${loading ? 'animate-pulse' : ''}`}>{icon}</span>
          <span className="font-bold text-xs text-slate-700 dark:text-slate-300">{label}</span>
          {!loading && count > 0 && (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${colorClass.replace('text-', 'bg-').replace('-500', '-100 text-') + '500'} dark:bg-opacity-20`}>
              {count}
            </span>
          )}
        </div>
        <span className={`material-symbols-outlined text-slate-400 text-lg transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
          expand_more
        </span>
      </button>
      
      {isOpen && (
        <div className="p-3.5 space-y-3 bg-white dark:bg-slate-800 border-t border-slate-50 dark:border-slate-700 animate-in fade-in slide-in-from-top-1">
          {items.length > 0 ? (
            items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400 font-medium truncate pr-4">{item.name}</span>
                <span className="font-bold text-rose-500 whitespace-nowrap">{item.status}</span>
              </div>
            ))
          ) : (
            <div className="py-2 text-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">No critical {label.toLowerCase()}</p>
            </div>
          )}
          {actionLabel && items.length > 0 && (
            <button className="w-full text-center text-[10px] font-bold text-primary py-2 border-t border-slate-50 dark:border-slate-800 mt-2 hover:underline transition-all">
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const OperationalAlerts = ({ 
  lowStockItems = [], 
  overdueInvoices = [], 
  lowStockCount = 0, 
  overdueCount = 0,
  loading 
}) => {
  const [openSection, setOpenSection] = useState('low-stock');

  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 h-full min-h-[300px]">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">Operational Alerts</h4>
        {loading && <div className="size-4 rounded-full border-2 border-primary/30 border-t-primary animate-spin"></div>}
      </div>
      <div className="space-y-3">
        <AlertItem 
          icon="inventory" 
          label="Low Stock Items" 
          count={lowStockCount} 
          colorClass="text-orange-500" 
          items={lowStockItems}
          isOpen={openSection === 'low-stock'}
          onToggle={() => setOpenSection(openSection === 'low-stock' ? null : 'low-stock')}
          actionLabel="View Inventory"
          loading={loading}
        />
        <AlertItem 
          icon="history_edu" 
          label="Overdue Invoices" 
          count={overdueCount} 
          colorClass="text-rose-500" 
          items={overdueInvoices}
          isOpen={openSection === 'overdue'}
          onToggle={() => setOpenSection(openSection === 'overdue' ? null : 'overdue')}
          actionLabel="View Invoices"
          loading={loading}
        />
      </div>
    </div>
  );
};

export default OperationalAlerts;



