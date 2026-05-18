import React from 'react';
import { Table, THead, TBody, TR, TH, TD } from '../../../../components/ui/Table';
import { BookOpen } from 'lucide-react';

const LedgerTab = ({ ledger, formatCurrency }) => {
  if (!ledger || ledger.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
        <div className="size-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
          <BookOpen className="size-6" />
        </div>
        <p className="text-xs font-medium text-slate-500">No ledger entries found</p>
      </div>
    );
  }

  return (
    <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-x-auto custom-scrollbar whitespace-nowrap animate-in fade-in slide-in-from-bottom-2 duration-500">
      <Table>
        <THead>
          <TR className="bg-slate-50/80 dark:bg-slate-800/50">
            <TH className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Date</TH>
            <TH className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Document</TH>
            <TH className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-right">Debit (Dr)</TH>
            <TH className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-right">Credit (Cr)</TH>
          </TR>
        </THead>
        <TBody>
          {ledger.map((entry, idx) => (
            <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors border-t border-slate-50 dark:border-slate-800/50">
              <TD className="px-6 py-4 text-xs font-medium text-slate-500">
                {new Date(entry.date).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                })}
              </TD>
              <TD className="px-6 py-4">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-primary/80 uppercase tracking-tight mb-0.5">{entry.voucher_type}</span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {entry.voucher_number}
                  </span>
                </div>
              </TD>
              <TD className="px-6 py-4 text-sm font-bold text-right text-rose-600 dark:text-rose-400 tabular-nums">
                {parseFloat(entry.debit) > 0 ? formatCurrency(entry.debit) : '—'}
              </TD>
              <TD className="px-6 py-4 text-sm font-bold text-right text-emerald-600 dark:text-emerald-400 tabular-nums">
                {parseFloat(entry.credit) > 0 ? formatCurrency(entry.credit) : '—'}
              </TD>
            </TR>
          ))}
        </TBody>
      </Table>
    </div>
  );
};

export default LedgerTab;



