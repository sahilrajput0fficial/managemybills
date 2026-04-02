import React from 'react';
import { CreditCard, Landmark, ShieldCheck, Wallet, Zap, Hash, FileText } from 'lucide-react';

const FinanceTab = ({ party, formatCurrency }) => {
  const FinanceItem = ({ label, value, icon: Icon }) => (
    <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
      <div className="size-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
        <Icon className="size-4" />
      </div>
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1.5">{label}</p>
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-200">{value || 'Not configured'}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-3 duration-500">
      {/* Financial terms */}
      <div>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
          <ShieldCheck className="size-3.5" />
          Financial Configuration
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FinanceItem 
            label="Opening Balance" 
            value={formatCurrency(party?.opening_balance || party?.openingBalance)} 
            icon={Wallet} 
          />
          <FinanceItem 
            label="Balance Type" 
            value={party?.balance_type || party?.balanceType || 'Debit (Dr)'} 
            icon={Zap} 
          />
          <FinanceItem 
            label="Credit Limit" 
            value={party?.credit_limit || party?.creditLimit ? formatCurrency(party?.credit_limit || party?.creditLimit) : 'No Limit'} 
            icon={CreditCard} 
          />
          <FinanceItem 
            label="Payment Terms" 
            value={party?.payment_terms || party?.paymentTerms} 
            icon={FileText} 
          />
          <FinanceItem 
            label="Default Mode" 
            value={party?.payment_mode || party?.paymentMode} 
            icon={Wallet} 
          />
        </div>
      </div>

      {/* Banking block */}
      <div>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
          <Landmark className="size-3.5" />
          Banking Infrastructure
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FinanceItem 
            label="Bank Name" 
            value={party?.bank_name || party?.bankName} 
            icon={Landmark} 
          />
          <FinanceItem 
            label="Account Number" 
            value={party?.account_no || party?.accountNo} 
            icon={CreditCard} 
          />
          <FinanceItem 
            label="IFSC Code" 
            value={party?.ifsc_code || party?.ifscCode} 
            icon={Hash} 
          />
        </div>
      </div>

      {/* Remarks */}
      {party?.remarks && (
        <div className="p-6 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-2xl">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Internal Remarks</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {party?.remarks}
          </p>
        </div>
      )}
    </div>
  );
};

export default FinanceTab;



