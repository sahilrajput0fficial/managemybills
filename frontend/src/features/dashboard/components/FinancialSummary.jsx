import React from 'react';

const FinancialSummary = ({ kpis = {}, loading }) => {
  const { 
    total_sales = 0, 
    total_purchases = 0, 
    gross_profit = 0, 
    tax_collected = 0, 

    tax_paid = 0,
    inventory_turnover = 0 
  } = kpis;

  const netGstLiability = parseFloat(tax_collected) - parseFloat(tax_paid);
  const marginPercentage = total_sales > 0 ? (gross_profit / total_sales) * 100 : 0;
  const turnoverRatio = parseFloat(inventory_turnover).toFixed(2);

  return (
    <div className="bg-white dark:bg-slate-800 p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm h-full">
      <div className="flex items-center justify-between mb-6">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-lg">account_balance_wallet</span>
          Financial Health
        </h4>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${marginPercentage > 20 ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
          {marginPercentage.toFixed(1)}% Margin
        </span>
      </div>

      <div className="space-y-4">
        {/* Gross Profit Section */}
        <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Gross Profit</span>
            <span className="text-sm font-bold text-emerald-600">₹{parseFloat(gross_profit).toLocaleString()}</span>
          </div>
          <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-500 transition-all duration-1000" 
              style={{ width: `${Math.min(marginPercentage, 100)}%` }}
            ></div>
          </div>
        </div>

        {/* GST Summary Section */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg border border-slate-100 dark:border-slate-700">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 text-center">Output tax</p>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300 text-center">₹{parseFloat(tax_collected).toLocaleString()}</p>
          </div>
          <div className="p-3 rounded-lg border border-slate-100 dark:border-slate-700">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 text-center">Input Credit</p>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300 text-center">₹{parseFloat(tax_paid).toLocaleString()}</p>
          </div>
        </div>

        {/* Net GST Liability */}
        <div className="flex items-center justify-between px-1 pt-2">
          <div className="flex items-center gap-2">
            <div className={`size-2 rounded-full ${netGstLiability >= 0 ? 'bg-rose-500' : 'bg-emerald-500'}`}></div>
            <span className="text-[11px] font-bold text-slate-500">Net GST {netGstLiability >= 0 ? 'Payable' : 'Refundable'}</span>
          </div>
          <span className={`text-xs font-bold ${netGstLiability >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
            ₹{Math.abs(netGstLiability).toLocaleString()}
          </span>
        </div>

        {/* Inventory Efficiency */}
        <div className="flex items-center justify-between px-1 pt-1">
          <div className="flex items-center gap-2">
            <div className={`size-2 rounded-full ${parseFloat(turnoverRatio) > 4 ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
            <span className="text-[11px] font-bold text-slate-500">Inventory Turnover</span>
          </div>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
            {turnoverRatio}x
          </span>
        </div>
      </div>
    </div>
  );
};

export default FinancialSummary;
