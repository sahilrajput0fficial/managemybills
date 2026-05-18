import React from 'react';
import { Table, THead, TBody, TR, TH, TD } from '../../../../components/ui/Table';
import Badge from '../../../../components/ui/Badge';
import { FileText, CreditCard } from 'lucide-react';

const TransactionsTab = ({ invoices, payments, formatCurrency }) => {
  const allTransactions = [...invoices, ...payments].sort(
    (a, b) => new Date(b.date || b.created_at) - new Date(a.date || a.created_at)
  );

  if (allTransactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
        <div className="size-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
          <FileText className="size-6" />
        </div>
        <p className="text-xs font-medium text-slate-500">No transactions recorded yet</p>
      </div>
    );
  }

  return (
    <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-x-auto custom-scrollbar whitespace-nowrap animate-in fade-in slide-in-from-bottom-2 duration-500">
      <Table>
        <THead>
          <TR className="bg-slate-50/80 dark:bg-slate-800/50">
            <TH className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Date</TH>
            <TH className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center">Type</TH>
            <TH className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Reference</TH>
            <TH className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-right">Amount</TH>
          </TR>
        </THead>
        <TBody>
          {allTransactions.map((item, idx) => (
            <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors border-t border-slate-50 dark:border-slate-800/50">
              <TD className="px-6 py-4 text-xs font-medium text-slate-600 dark:text-slate-400">
                {new Date(item.date || item.created_at).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </TD>
              <TD className="px-6 py-4 text-center">
                <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                  item.invoice_number 
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' 
                    : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400'
                }`}>
                  {item.invoice_number ? 'Invoice' : 'Payment'}
                </span>
              </TD>
              <TD className="px-6 py-4">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {item.invoice_number || item.reference_number || 'N/A'}
                </span>
              </TD>
              <TD className={`px-6 py-4 text-sm font-bold text-right tabular-nums ${item.invoice_number ? 'text-slate-900 dark:text-white' : 'text-emerald-600 dark:text-emerald-400'}`}>
                {formatCurrency(item.grand_total || item.amount)}
              </TD>
            </TR>
          ))}
        </TBody>
      </Table>
    </div>
  );
};

export default TransactionsTab;



