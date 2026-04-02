import React from 'react';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Badge from '../../../components/ui/Badge';
import Checkbox from '../../../components/ui/Checkbox';
import EmptyState from '../../../components/ui/EmptyState';
import Dropdown from '../../../components/ui/Dropdown';

const ChequeRegisterTable = ({ cheques, selectedCheques, onSelectionChange, onToggleAll, totals }) => {
  const isAllSelected = cheques.length > 0 && selectedCheques.length === cheques.length;

  const handleAction = (action, chqId) => {
    alert(`${action} for cheque ${chqId}`);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(value);
  };

  const getStatusVariant = (status) => {
    switch(status.toLowerCase()) {
      case 'cleared': return 'paid';
      case 'pending': return 'pending';
      case 'bounced': return 'overdue';
      default: return 'draft';
    }
  };

  return (
    <div className="overflow-x-auto">
      {cheques.length === 0 ? (
        <div className="flex justify-center items-center w-full py-20">
          <EmptyState
            icon="contract_edit"
            title="No Cheques Found"
            description="Register a physical cheque to track its clearance status."
          />
        </div>
      ) : (
        <Table className="border-none rounded-none w-full">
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
              <TH className="px-6 py-4 text-left whitespace-nowrap text-[10px] uppercase tracking-widest">Cheque No</TH>
              <TH className="px-6 py-4 text-left whitespace-nowrap text-[10px] uppercase tracking-widest">Bank Name</TH>
              <TH className="px-6 py-4 text-left whitespace-nowrap text-[10px] uppercase tracking-widest">Party / Purpose</TH>
              <TH className="px-6 py-4 text-right whitespace-nowrap text-[10px] uppercase tracking-widest">Amount</TH>
              <TH className="px-6 py-4 text-center whitespace-nowrap text-[10px] uppercase tracking-widest">Type</TH>
              <TH className="px-6 py-4 text-center whitespace-nowrap text-[10px] uppercase tracking-widest">Status</TH>
              <TH className="px-6 py-4 text-right whitespace-nowrap text-[10px] uppercase tracking-widest">Action</TH>
            </TR>
          </THead>
          <TBody>
            {cheques.map((c) => {
              const isSelected = selectedCheques.includes(c.id);
              return (
                <TR
                  key={c.id}
                  className={`transition-colors border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 ${isSelected ? 'bg-primary/5 dark:bg-primary/10' : ''}`}
                >
                  <TD className="px-6 py-4">
                    <Checkbox
                      id={`select-${c.id}`}
                      checked={isSelected}
                      onChange={() => onSelectionChange(c.id)}
                    />
                  </TD>
                  <TD className="px-6 py-4 text-slate-500 whitespace-nowrap text-xs font-bold">{c.date}</TD>
                  <TD className="px-6 py-4">
                    <span className="font-black text-slate-900 dark:text-white text-xs">{c.chqNo}</span>
                  </TD>
                  <TD className="px-6 py-4">
                    <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-tight truncate max-w-[150px]">{c.bank}</p>
                  </TD>
                  <TD className="px-6 py-4">
                    <div className="font-bold text-slate-700 dark:text-slate-300 text-xs">
                      {c.party}
                    </div>
                  </TD>
                  <TD className="px-6 py-4 text-right font-black text-xs">
                    <span className="text-slate-900 dark:text-white tabular-nums">
                      {formatCurrency(c.amount)}
                    </span>
                  </TD>
                  <TD className="px-6 py-4 text-center">
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded border ${
                      c.type === 'RECEIVED' 
                        ? 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800' 
                        : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                    }`}>
                      {c.type}
                    </span>
                  </TD>
                  <TD className="px-6 py-4 text-center">
                    <Badge variant={getStatusVariant(c.status)}>
                      {c.status}
                    </Badge>
                  </TD>
                  <TD className="px-6 py-4 text-right">
                    <Dropdown
                      trigger={
                        <button className="material-symbols-outlined text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                          more_vert
                        </button>
                      }
                      items={[
                        { label: 'View Details', icon: 'visibility', onClick: () => handleAction('View', c.id) },
                        { label: 'Update Status', icon: 'published_with_changes', onClick: () => handleAction('Update', c.id) },
                        { label: 'Print Record', icon: 'print', onClick: () => handleAction('Print', c.id) },
                        { label: 'Delete', icon: 'delete', variant: 'danger', onClick: () => handleAction('Delete', c.id) },
                      ]}
                    />
                  </TD>
                </TR>
              );
            })}
            
            {/* Total Row */}
            {cheques.length > 0 && totals && (
              <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-black border-t-2 border-slate-200 dark:border-slate-700">
                <TD className="px-6 py-4" colSpan={5}>Total</TD>
                <TD className="px-6 py-4 text-right text-primary text-xs">{formatCurrency(totals.amount)}</TD>
                <TD className="px-6 py-4" colSpan={3}></TD>
              </TR>
            )}
          </TBody>
        </Table>
      )}
    </div>
  );
};

export default ChequeRegisterTable;



