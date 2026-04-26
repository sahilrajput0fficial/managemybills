import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectAllAccounts } from '../../../store/slices/accountSlice';

const SetupChecklist = () => {
  const navigate = useNavigate();
  const accounts = useSelector(selectAllAccounts);
  const { totalItems: customerCount } = useSelector(state => state.customer);
  const { products = [] } = useSelector(state => state.items);

  const steps = [
    {
      id: 'accounts',
      title: 'Business Wallet',
      description: 'Setup a Bank or Cash account to record payments.',
      icon: 'account_balance_wallet',
      isCompleted: accounts.length > 0,
      action: () => navigate('/cash-bank/accounts'),
      label: 'Add Account'
    },
    {
      id: 'customers',
      title: 'Party Directory',
      description: 'Add your first customer to start billing.',
      icon: 'groups',
      isCompleted: customerCount > 0,
      action: () => navigate('/parties/customers'),
      label: 'Add Customer'
    },
    {
      id: 'items',
      title: 'Inventory Catalog',
      description: 'List your products or services with GST rates.',
      icon: 'inventory_2',
      isCompleted: products.length > 0,
      action: () => navigate('/inventory/items'),
      label: 'Add Item'
    }
  ];

  const completedCount = steps.filter(s => s.isCompleted).length;
  const progressPercent = (completedCount / steps.length) * 100;

  if (completedCount === steps.length) return null;

  return (
    <div className="relative overflow-hidden bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl transition-all duration-500 hover:shadow-primary/5">
      {/* Structural Background Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#3b82f6 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
      
      <div className="relative p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-md">
            <div className="flex items-center gap-3 mb-4">
              <div className="px-2 py-1 bg-primary/10 border border-primary/20 rounded text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                System Initialization
              </div>
              <div className="h-px flex-1 bg-slate-800"></div>
            </div>
            <h2 className="text-2xl font-black text-white uppercase italic tracking-tight mb-3">
              Ready for Launch?
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Complete these essential configuration steps to unlock the full potential of your GST billing workspace.
            </p>
            
            {/* Progress Rail */}
            <div className="space-y-2">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Configuration Progress</span>
                <span className="text-xs font-black text-primary tabular-nums">{Math.round(progressPercent)}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary shadow-[0_0_12px_rgba(59,130,246,0.5)] transition-all duration-1000 ease-out"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
            {steps.map((step, idx) => (
              <div 
                key={step.id}
                className={`group relative p-5 rounded-xl border transition-all duration-300 ${
                  step.isCompleted 
                    ? 'bg-emerald-500/5 border-emerald-500/20' 
                    : 'bg-slate-800/40 border-slate-700/50 hover:border-primary/40 hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`size-10 rounded-lg flex items-center justify-center border transition-colors ${
                    step.isCompleted ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400' : 'bg-slate-900 border-slate-700 text-slate-500 group-hover:text-primary'
                  }`}>
                    <span className="material-symbols-outlined text-xl">{step.isCompleted ? 'check_circle' : step.icon}</span>
                  </div>
                  <span className="text-[10px] font-black text-slate-600 tracking-tighter">0{idx + 1}</span>
                </div>
                
                <h4 className={`text-xs font-black uppercase tracking-wider mb-1 ${step.isCompleted ? 'text-emerald-400' : 'text-slate-200'}`}>
                  {step.title}
                </h4>
                <p className="text-[11px] text-slate-500 mb-4 line-clamp-2 leading-relaxed">
                  {step.description}
                </p>

                {step.isCompleted ? (
                  <div className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-500 uppercase tracking-widest">
                    <span className="size-1 bg-emerald-500 rounded-full animate-pulse"></span>
                    Verified
                  </div>
                ) : (
                  <button 
                    onClick={step.action}
                    className="w-full py-2 bg-primary/10 hover:bg-primary text-primary hover:text-white border border-primary/20 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
                  >
                    {step.label}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SetupChecklist;
