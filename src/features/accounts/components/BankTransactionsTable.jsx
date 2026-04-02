import React from 'react';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Badge from '../../../components/ui/Badge';
import Checkbox from '../../../components/ui/Checkbox';
import EmptyState from '../../../components/ui/EmptyState';
import Dropdown from '../../../components/ui/Dropdown';

const BankTransactionsTable = ({ transactions, selectedTransactions, onSelectionChange, onToggleAll, totals }) => {
  const isAllSelected = transactions.length > 0 && selectedTransactions.length === transactions.length;

  const handleAction = (action, transId) => {
    alert(`${action} for transaction ${transId}`);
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
            icon="swap_horiz"
            title="No Transactions Found"
            description="Import a bank statement or add a manual transaction to get started."
          />
        </div>
      ) : (
        <Table className="border-none rounded-none w-full min-w-[1200px]">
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
              <TH className="px-6 py-4 text-left whitespace-nowrap text-[10px] uppercase tracking-widest">Ref / Chq #</TH>
              <TH className="px-6 py-4 text-left whitespace-nowrap text-[10px] uppercase tracking-widest">Description</TH>
              <TH className="px-6 py-4 text-left whitespace-nowrap text-[10px] uppercase tracking-widest">Bank Account</TH>
              <TH className="px-6 py-4 text-right whitespace-nowrap text-[10px] uppercase tracking-widest">Withdrawal (Dr)</TH>
              <TH className="px-6 py-4 text-right whitespace-nowrap text-[10px] uppercase tracking-widest">Deposit (Cr)</TH>
              <TH className="px-6 py-4 text-right whitespace-nowrap text-[10px] uppercase tracking-widest">Net Balance</TH>
              <TH className="px-6 py-4 text-center whitespace-nowrap text-[10px] uppercase tracking-widest">Status</TH>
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
                      {t.voucherType || 'Payment'}
                    </span>
                  </TD>
                  <TD className="px-6 py-4">
                    <span className="text-xs font-black text-primary dark:text-primary/80 uppercase tracking-tight">#{t.voucherId || 'VN-001'}</span>
                  </TD>
                  <TD className="px-6 py-4">
                    <span className="font-black text-slate-900 dark:text-white uppercase tracking-tight text-xs">{t.ref}</span>
                  </TD>
                  <TD className="px-6 py-4">
                    <div className="font-bold text-slate-700 dark:text-slate-300 text-xs truncate max-w-[200px]">
                      {t.desc}
                    </div>
                  </TD>
                  <TD className="px-6 py-4">
                    <span className="text-[10px] font-black text-primary bg-primary/5 px-2 py-1 rounded-md uppercase tracking-tighter border border-primary/10">
                      {t.bank}
                    </span>
                  </TD>
                  <TD className="px-6 py-4 text-right font-black text-xs">
                    {t.withdrawal > 0 ? (
                      <span className="text-rose-500 tabular-nums">{formatCurrency(t.withdrawal)}</span>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </TD>
                  <TD className="px-6 py-4 text-right font-black text-xs">
                    {t.deposit > 0 ? (
                      <span className="text-emerald-500 tabular-nums">{formatCurrency(t.deposit)}</span>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </TD>
                  <TD className="px-6 py-4 text-right font-black text-xs">
                    <span className={`tabular-nums ${t.balance < 0 ? 'text-rose-500' : 'text-slate-900 dark:text-white'}`}>
                      {formatCurrency(t.balance)}
                    </span>
                  </TD>
                  <TD className="px-6 py-4 text-center">
                    <Badge variant={t.status.toLowerCase() === 'reconciled' ? 'paid' : 'pending'}>
                      {t.status}
                    </Badge>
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
                        { label: 'Edit', icon: 'edit', onClick: () => handleAction('Edit', t.id) },
                        { label: 'Reconcile', icon: 'check_circle', onClick: () => handleAction('Reconcile', t.id) },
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
                <TD className="px-6 py-4" colSpan={7}>Total</TD>
                <TD className="px-6 py-4 text-right text-rose-500 text-xs">{formatCurrency(totals.withdrawal)}</TD>
                <TD className="px-6 py-4 text-right text-emerald-500 text-xs">{formatCurrency(totals.deposit)}</TD>
                <TD className="px-6 py-4 text-right text-primary text-xs">{formatCurrency(totals.balance)}</TD>
                <TD className="px-6 py-4"></TD>
                <TD className="px-6 py-4 sticky right-0 bg-slate-50/80 dark:bg-slate-900/80 z-10 shadow-[-4px_0_12px_-4px_rgba(0,0,0,0.1)]"></TD>
              </TR>
            )}
          </TBody>
        </Table>
      )}
    </div>
  );
};

export default BankTransactionsTable;



