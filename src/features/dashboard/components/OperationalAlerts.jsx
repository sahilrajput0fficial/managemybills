import React, { useState } from 'react';

const AlertItem = ({ icon, label, count, colorClass, items, isOpen, onToggle, actionLabel }) => {
  return (
    <div className="border border-slate-100 dark:border-slate-700 rounded-xl overflow-hidden transition-all duration-300">
      <button 
        onClick={onToggle}
        className="w-full flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className={`material-symbols-outlined text-xl ${colorClass}`}>{icon}</span>
          <span className="font-bold text-xs text-slate-700 dark:text-slate-300">{label}</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${colorClass.replace('text-', 'bg-').replace('-500', '-100 text-') + '500'} dark:bg-opacity-20`}>
            {count}
          </span>
        </div>
        <span className={`material-symbols-outlined text-slate-400 text-lg transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
          expand_more
        </span>
      </button>
      
      {isOpen && (
        <div className="p-3.5 space-y-3 bg-white dark:bg-slate-800 border-t border-slate-50 dark:border-slate-700 animate-in fade-in slide-in-from-top-1">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400 font-medium">{item.name}</span>
              <span className="font-bold text-rose-500 whitespace-nowrap ml-4">{item.status}</span>
            </div>
          ))}
          {actionLabel && (
            <button className="w-full text-center text-[10px] font-bold text-primary py-2 border-t border-slate-50 dark:border-slate-800 mt-2 hover:underline transition-all">
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const OperationalAlerts = () => {
  const [openSection, setOpenSection] = useState('low-stock');

  const stockItems = [
    { name: 'Mechanical Keyboard K2', status: '2 left' },
    { name: 'Ergonomic Mouse Gray', status: '5 left' },
  ];

  const overdueInvoices = [
    { name: 'INV-2023-001 - Acme Corp', status: 'Overdue 5 days' },
    { name: 'INV-2023-004 - Globallux', status: 'Overdue 2 days' },
  ];

  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 h-full">
      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">Operational Alerts</h4>
      <div className="space-y-3">
        <AlertItem 
          icon="inventory" 
          label="Low Stock Items" 
          count={12} 
          colorClass="text-orange-500" 
          items={stockItems}
          isOpen={openSection === 'low-stock'}
          onToggle={() => setOpenSection(openSection === 'low-stock' ? null : 'low-stock')}
          actionLabel="Create Purchase Order"
        />
        <AlertItem 
          icon="history_edu" 
          label="Overdue Invoices" 
          count={4} 
          colorClass="text-rose-500" 
          items={overdueInvoices}
          isOpen={openSection === 'overdue'}
          onToggle={() => setOpenSection(openSection === 'overdue' ? null : 'overdue')}
          actionLabel="Send Reminders"
        />
      </div>
    </div>
  );
};

export default OperationalAlerts;



