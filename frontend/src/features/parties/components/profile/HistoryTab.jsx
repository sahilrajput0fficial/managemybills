import React from 'react';
import { Table, THead, TBody, TR, TH, TD } from '../../../../components/ui/Table';
import Badge from '../../../../components/ui/Badge';

const statusVariant = (status) => {
  const s = (status || 'draft').toLowerCase();
  if (s === 'confirmed' || s === 'approved') return 'success';
  if (s === 'pending' || s === 'draft') return 'warning';
  if (s === 'cancelled') return 'danger';
  if (s === 'paid') return 'success';
  if (s === 'partial') return 'warning';
  return 'secondary';
};

const HistoryTab = ({ items = [], type = 'Orders', formatCurrency }) => {
  const isOrders = type === 'Orders';
  const isEstimates = type === 'Estimates';
  const isBills = type === 'Bills';

  const getRef = (item) => {
    if (isOrders) return item.order_number || item.order_no || 'N/A';
    if (isEstimates) return item.estimate_number || item.estimate_no || 'N/A';
    if (isBills) return item.bill_number || item.bill_no || 'N/A';
    return 'N/A';
  };

  const getAmount = (item) => item.grand_total || item.amount || 0;

  if (!items || items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
        <div className="size-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
          <span className="material-symbols-outlined text-2xl">
            {isOrders ? 'order_approve' : isEstimates ? 'description' : 'receipt'}
          </span>
        </div>
        <p className="text-xs font-semibold text-slate-500 mb-1">No {type} found</p>
        <p className="text-[11px] text-slate-400">
          {type} with this party will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-x-auto custom-scrollbar whitespace-nowrap animate-in fade-in slide-in-from-bottom-2 duration-500">
      <Table>
        <THead>
          <TR className="bg-slate-50/80 dark:bg-slate-800/50">
            <TH className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Date</TH>
            <TH className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Reference No.</TH>
            <TH className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-right">Amount</TH>
            <TH className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center">Status</TH>
          </TR>
        </THead>
        <TBody>
          {items.map((item, idx) => (
            <TR
              key={item.id || idx}
              className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors border-t border-slate-50 dark:border-slate-800/50"
            >
              <TD className="px-6 py-4 text-xs font-medium text-slate-600 dark:text-slate-400">
                {item.date
                  ? new Date(item.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                  : '—'}
              </TD>
              <TD className="px-6 py-4">
                <span className="text-sm font-bold text-primary bg-primary/5 px-2 py-0.5 rounded">
                  {getRef(item)}
                </span>
              </TD>
              <TD className="px-6 py-4 text-sm font-bold text-right tabular-nums text-slate-900 dark:text-white">
                {formatCurrency(getAmount(item))}
              </TD>
              <TD className="px-6 py-4 text-center">
                <Badge variant={statusVariant(item.status)}>
                  {item.status
                    ? item.status.charAt(0).toUpperCase() + item.status.slice(1)
                    : 'Draft'}
                </Badge>
              </TD>
            </TR>
          ))}
        </TBody>
      </Table>
    </div>
  );
};

export default HistoryTab;
