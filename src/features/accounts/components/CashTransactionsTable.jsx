import React from 'react';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Badge from '../../../components/ui/Badge';
import Checkbox from '../../../components/ui/Checkbox';
import EmptyState from '../../../components/ui/EmptyState';
import Dropdown from '../../../components/ui/Dropdown';

const CashTransactionsTable = ({ transactions, selectedTransactions, onSelectionChange, onToggleAll, totals }) => {
  const isAllSelected = transactions.length > 0 && selectedTransactions.length === transactions.length;

  const handleAction = (action, transId) => {
    alert(`${action} for cash log ${transId}`);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(value);
  };

  return (
    <div className="overflow-x-auto relative">
      {transactions.length === 0 ? (
        <div className="flex justify-center items-center w-full py-20">
          <EmptyState
            icon="payments"
            title="No Cash Logs Found"
            description="Add a cash entry or withdrawal to track your physical cash flow."
          />
        </div>
      ) : (
        <Table className="border-none rounded-none w-full min-w-[1000px]">
          <THead>
            <TR className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 font-bold">
              <TH className="w-12 px-6 py-4">
                <Checkbox
                  id="select-all"
                  checked={isAllSelected}
                  onChange={onToggleAll}
                />
              </TH>
              <TH className="px-6 py-4 text-left whitespace-nowrap text-[10px] uppercase tracking-widest">Date</TH>
              <TH className="px-6 py-4 text-left whitespace-nowrap text-[10px] uppercase tracking-widest">Voucher Type</TH>
              <TH className="px-6 py-4 text-left whitespace-nowrap text-[10px] uppercase tracking-widest">Voucher ID</TH>
              <TH className="px-6 py-4 text-left whitespace-nowrap text-[10px] uppercase tracking-widest">Type</TH>
              <TH className="px-6 py-4 text-left whitespace-nowrap text-[10px] uppercase tracking-widest">Category</TH>
              <TH className="px-6 py-4 text-left whitespace-nowrap text-[10px] uppercase tracking-widest">Description</TH>
              <TH className="px-6 py-4 text-right whitespace-nowrap text-[10px] uppercase tracking-widest">Amount</TH>
              <TH className="px-6 py-4 text-right whitespace-nowrap text-[10px] uppercase tracking-widest">Balance</TH>
              <TH className="px-6 py-4 text-right whitespace-nowrap text-[10px] uppercase tracking-widest sticky right-0 bg-slate-50 dark:bg-slate-900 z-10 shadow-[-4px_0_12px_-4px_rgba(0,0,0,0.1)]">Action</TH>
            </TR>
          </THead>
          <TBody>
            {transactions.map((t) => {
              const isSelected = selectedTransactions.includes(t.id);
              return (
                <TR
                  key={t.id}
                  className={`transition-colors border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 ${isSelected ? 'bg-primary/5 dark:bg-primary/10' : ''}`}
                >
                  <TD className="px-6 py-4">
                    <Checkbox
                      id={`select-${t.id}`}
                      checked={isSelected}
                      onChange={() => onSelectionChange(t.id)}
                    />
                  </TD>
                  <TD className="px-6 py-4 text-slate-500 whitespace-nowrap text-xs font-bold">{t.date}</TD>
                  <TD className="px-6 py-4">
                    <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-tight bg-slate-100 dark:bg-slate-800/50 px-1.5 py-0.5 rounded">
                      {t.voucherType || 'Cash Entry'}
                    </span>
                  </TD>
                  <TD className="px-6 py-4">
                    <span className="text-xs font-black text-primary dark:text-primary/80 uppercase tracking-tight">#{t.voucherId || 'CV-001'}</span>
                  </TD>
                  <TD className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                        t.type === 'CASH IN' 
                            ? 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800' 
                            : 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-400 dark:border-rose-800'
                    }`}>
                      {t.type}
                    </span>
                  </TD>
                  <TD className="px-6 py-4">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-tight bg-slate-100 dark:bg-slate-800/50 px-1.5 py-0.5 rounded">
                      {t.category}
                    </span>
                  </TD>
                  <TD className="px-6 py-4">
                    <div className="font-bold text-slate-700 dark:text-slate-300 text-xs">
                      {t.desc}
                    </div>
                  </TD>
                  <TD className="px-6 py-4 text-right font-black text-xs">
                    <span className={`tabular-nums ${t.type === 'CASH IN' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {t.type === 'CASH IN' ? '+' : '-'} {formatCurrency(t.amount)}
                    </span>
                  </TD>
                  <TD className="px-6 py-4 text-right font-black text-xs">
                    <span className="text-slate-900 dark:text-white tabular-nums">
                      {formatCurrency(t.balance)}
                    </span>
                  </TD>
                  <TD className="px-6 py-4 text-right sticky right-0 bg-white dark:bg-slate-800/80 group-hover:bg-slate-50 dark:group-hover:bg-slate-800 transition-colors z-10 shadow-[-4px_0_12px_-4px_rgba(0,0,0,0.1)] backdrop-blur-sm">
                    <Dropdown
                      trigger={
                        <button className="material-symbols-outlined text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                          more_vert
                        </button>
                      }
                      items={[
                        { label: 'View Details', icon: 'visibility', onClick: () => handleAction('View', t.id) },
                        { label: 'Edit Entry', icon: 'edit', onClick: () => handleAction('Edit', t.id) },
                        { label: 'Delete', icon: 'delete', variant: 'danger', onClick: () => handleAction('Delete', t.id) },
                      ]}
                    />
                  </TD>
                </TR>
              );
            })}
            
            {/* Total Row */}
            {transactions.length > 0 && totals && (
              <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-black border-t-2 border-slate-200 dark:border-slate-700">
                <TD className="px-6 py-4" colSpan={7}>Total Movement</TD>
                <TD className="px-6 py-4 text-right text-primary text-xs">{formatCurrency(totals.movement)}</TD>
                <TD className="px-6 py-4 text-right text-slate-900 dark:text-white text-xs">{formatCurrency(totals.balance)}</TD>
                <TD className="px-6 py-4 sticky right-0 bg-slate-50/80 dark:bg-slate-900/80 z-10 shadow-[-4px_0_12px_-4px_rgba(0,0,0,0.1)]"></TD>
              </TR>
            )}
          </TBody>
        </Table>
      )}
    </div>
  );
};

export default CashTransactionsTable;



