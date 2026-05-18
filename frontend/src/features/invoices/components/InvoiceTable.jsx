import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { toast } from '@/lib/toast';
import { Table, THead, TBody, TR, TH, TD } from "../../../components/ui/Table";
import Badge from "../../../components/ui/Badge";
import Checkbox from "../../../components/ui/Checkbox";
import EmptyState from "../../../components/ui/EmptyState";
import Button from "../../../components/ui/Button";
import Dropdown from "../../../components/ui/Dropdown";
import { selectActiveCompany } from '../../../store/slices/companySlice';
import formatCurrency from "../../../utils/formatCurrency";

const InvoiceTable = ({
  invoices,
  selectedInvoices,
  onSelectionChange,
  onToggleAll,
  setIsNewInvoiceModalOpen,
  totals,
  onAction,
  emptyTitle = "No Invoices Found",
  emptyDescription = "Create a new invoice to get started.",
  emptyActionLabel = "Create Invoice",
  onEmptyAction
}) => {
  const isAllSelected = invoices.length > 0 && selectedInvoices.length === invoices.length;
  const activeCompany = useSelector(selectActiveCompany);

  // Inline Editing State
  const [editingId, setEditingId] = useState(null);
  const [editInvoiceNo, setEditInvoiceNo] = useState('');

  const handleStartEdit = (invoice) => {
    setEditingId(invoice.id);
    setEditInvoiceNo(invoice.invoice_number);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditInvoiceNo('');
  };

  const handleSaveInvoiceNo = () => {
    if (!editInvoiceNo.trim()) {
      toast.error('Invoice number cannot be empty');
      return;
    }
    handleAction('UpdateInvoiceNo', { id: editingId, invoice_number: editInvoiceNo });
    setEditingId(null);
    setEditInvoiceNo('');
  };

  const handleAction = (action, invoiceId) => {
    if (onAction) {
      onAction(action, invoiceId);
    } else {
      console.log(`${action} for invoice ${invoiceId}`);
    }
  };

  return (
    <div className="w-full">
      {invoices.length === 0 ? (
        <div className="flex justify-center items-center w-full">
          <EmptyState
            icon="receipt_long"
            title={emptyTitle}
            description={emptyDescription}
            action={
              (emptyActionLabel || onEmptyAction) && (
                <Button
                  variant="outline"
                  onClick={onEmptyAction || (() => setIsNewInvoiceModalOpen?.(true))}
                >
                  {emptyActionLabel}
                </Button>
              )
            }
          />
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <Table className="border-none rounded-none w-full">
              <THead>
                <TR className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                  <TH className="w-12 px-6 py-4">
                    <div 
                      onClick={onToggleAll}
                      className={`size-5 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 border-2 select-none ${
                        isAllSelected 
                          ? 'bg-slate-900 border-slate-900 text-white dark:bg-slate-100 dark:border-slate-100 dark:text-slate-900 shadow-sm' 
                          : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600 bg-transparent'
                      }`}
                    >
                      {isAllSelected && (
                        <span className="material-symbols-outlined text-[11px] font-extrabold select-none">
                          remove
                        </span>
                      )}
                    </div>
                  </TH>
                  <TH className="px-6 py-4 text-left whitespace-nowrap select-none">
                    Date <span className="material-symbols-outlined text-[12px] text-slate-400 align-middle ml-0.5">unfold_more</span>
                  </TH>
                  <TH className="px-6 py-4 text-left whitespace-nowrap select-none">
                    Invoice No <span className="material-symbols-outlined text-[12px] text-slate-400 align-middle ml-0.5">unfold_more</span>
                  </TH>
                  <TH className="px-6 py-4 text-left whitespace-nowrap select-none">Party Name</TH>
                  <TH className="px-6 py-4 text-left whitespace-nowrap select-none">Features</TH>
                  <TH className="px-6 py-4 text-right whitespace-nowrap select-none">Amount</TH>
                  <TH className="px-6 py-4 text-right whitespace-nowrap select-none">TDS Amt</TH>
                  <TH className="px-6 py-4 text-right whitespace-nowrap select-none">Balance Due</TH>
                  <TH className="px-6 py-4 text-left whitespace-nowrap select-none">
                    Status <span className="material-symbols-outlined text-[12px] text-slate-400 align-middle ml-0.5">unfold_more</span>
                  </TH>
                  <TH className="px-6 py-4 text-right whitespace-nowrap select-none">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {invoices.map((invoice) => {
                  const isSelected = selectedInvoices.includes(invoice.id);
                  return (
                    <TR
                      key={invoice.id}
                      className={`transition-colors border-b border-slate-100 dark:border-slate-800 last:border-0 ${
                        isSelected ? 'bg-slate-50/80 dark:bg-slate-800/40' : ''
                      } ${invoice.status === 'cancelled' ? 'opacity-60' : ''}`}
                    >
                      <TD className="px-6 py-4">
                        <div 
                          onClick={() => onSelectionChange(invoice.id)}
                          className={`size-5 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 border-2 select-none ${
                            isSelected 
                              ? 'bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-900 shadow-sm' 
                              : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 bg-transparent'
                          }`}
                        >
                          {isSelected && (
                            <span className="material-symbols-outlined text-[11px] font-extrabold select-none">
                              check
                            </span>
                          )}
                        </div>
                      </TD>
                      <TD className="px-6 py-4 text-slate-500 dark:text-slate-400 whitespace-nowrap text-xs">{new Date(invoice.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</TD>
                      <TD className="px-6 py-4">
                        {editingId === invoice.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={editInvoiceNo}
                              onChange={(e) => setEditInvoiceNo(e.target.value)}
                              className="w-full px-2 py-1 text-sm font-bold border rounded bg-white dark:bg-slate-800 border-primary focus:ring-1 focus:ring-primary outline-none"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveInvoiceNo();
                                if (e.key === 'Escape') handleCancelEdit();
                              }}
                            />
                            <button
                              onClick={handleSaveInvoiceNo}
                              className="text-emerald-500 hover:text-emerald-600 transition-colors"
                              title="Save"
                            >
                              <span className="material-symbols-outlined text-lg">check_circle</span>
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="text-rose-500 hover:text-rose-600 transition-colors"
                              title="Cancel"
                            >
                              <span className="material-symbols-outlined text-lg">cancel</span>
                            </button>
                          </div>
                        ) : (
                          <button
                            onDoubleClick={() => handleStartEdit(invoice)}
                            className={`font-black tracking-wider text-[11px] uppercase transition-all hover:underline text-left ${
                              invoice.status === 'cancelled' ? 'text-slate-400 line-through' : 'text-primary px-2 py-0.5 bg-primary/10 dark:bg-primary/20 rounded-md'
                            }`}>
                            {invoice.invoice_number}
                          </button>
                        )}
                      </TD>
                      <TD className="px-6 py-4">
                        <div className={`font-semibold text-sm ${
                          invoice.status === 'cancelled' ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'
                        }`}>
                          {invoice.customer_name}
                        </div>
                      </TD>
                      <TD className="px-6 py-4">
                        <div className="flex gap-2">
                          <span onClick={() => handleAction('View', invoice.id)} className="material-symbols-outlined text-sm text-slate-400 cursor-pointer hover:text-primary transition-colors" title="View Invoice">visibility</span>
                          <span onClick={() => handleAction('Share WhatsApp', invoice.id)} className="material-symbols-outlined text-sm text-slate-400 cursor-pointer hover:text-emerald-500 transition-colors" title="Share Invoice">share</span>
                        </div>
                      </TD>
                      <TD className={`px-6 py-4 text-right font-extrabold text-sm ${
                        invoice.status === 'cancelled' ? 'text-slate-400' : 'text-slate-900 dark:text-white'
                      }`}>
                        {formatCurrency(invoice.grand_total)}
                      </TD>
                      <TD className="px-6 py-4 text-right text-slate-500 dark:text-slate-400 text-xs">{formatCurrency(invoice.tds_amount || 0)}</TD>
                      <TD className={`px-6 py-4 text-right font-extrabold text-sm ${
                        invoice.status === 'overdue' ? 'text-rose-600 dark:text-rose-450' : 'text-slate-900 dark:text-white'
                      }`}>
                        {formatCurrency(invoice.balance_due)}
                      </TD>
                      <TD className="px-6 py-4">
                        <Badge variant={invoice.status}>
                          {invoice.status ? (invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)) : 'Confirmed'}
                        </Badge>
                      </TD>
                      <TD className="px-6 py-4 text-right sticky">
                        <div className="flex justify-end items-center gap-1.5">
                          <button
                            onClick={() => handleAction('Download PDF', invoice.id)}
                            className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-all duration-200"
                            title="Download PDF"
                          >
                            <span className="material-symbols-outlined text-[19px]">download</span>
                          </button>
                          <button
                            onClick={() => handleAction('Delete', invoice.id)}
                            className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-600 transition-all duration-200"
                            title="Move to Trash"
                          >
                            <span className="material-symbols-outlined text-[19px]">delete</span>
                          </button>
                          <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-0.5" />
                          <Dropdown
                            trigger={
                              <button className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-all duration-200">
                                <span className="material-symbols-outlined text-xl">more_vert</span>
                              </button>
                            }
                            items={[
                              { label: 'View Details', icon: 'visibility', onClick: () => handleAction('View', invoice.id) },
                              { label: 'Edit Invoice', icon: 'edit', onClick: () => handleAction('Edit', invoice.id) },
                              { label: 'Download PDF', icon: 'download', onClick: () => handleAction('Download PDF', invoice.id) },
                              { label: 'Share on WhatsApp', icon: 'share', onClick: () => handleAction('Share WhatsApp', invoice.id) },
                              { divider: true },
                              { label: 'Payment In', icon: 'currency_rupee', variant: 'success', onClick: () => handleAction('Payment In', invoice.id) },
                              { label: 'Payment History', icon: 'history', onClick: () => handleAction('Payment History', invoice.id) },
                              { divider: true },
                              { label: 'Duplicate', icon: 'content_copy', onClick: () => handleAction('Duplicate', invoice.id) },
                              { label: 'Cancel Invoice', icon: 'block', variant: 'warning', onClick: () => handleAction('Cancel', invoice.id) },
                              { label: 'Delete to Bin', icon: 'delete', variant: 'danger', onClick: () => handleAction('Delete', invoice.id) },
                            ]}
                          />
                        </div>
                      </TD>
                    </TR>
                  );
                })}
                {/* Total Row */}
                {invoices.length > 0 && totals && (
                  <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-black border-t-2 border-slate-200 dark:border-slate-700">
                    <TD className="px-6 py-4" colSpan={5}>Total</TD>
                    <TD className="px-6 py-4 text-right text-primary">{formatCurrency(totals.amount)}</TD>
                    <TD className="px-6 py-4 text-right text-slate-700 dark:text-slate-350">{formatCurrency(totals.tdsAmt)}</TD>
                    <TD className="px-6 py-4 text-right text-rose-600">{formatCurrency(totals.balanceDue)}</TD>
                    <TD className="px-6 py-4" colSpan={2}></TD>
                  </TR>
                )}
              </TBody>
            </Table>
          </div>

          {/* Mobile Card-Based Grid View */}
          <div className="block md:hidden space-y-4 p-4 bg-slate-50/30 dark:bg-slate-900/20">
            {invoices.map((invoice) => {
              const isSelected = selectedInvoices.includes(invoice.id);
              return (
                <div
                  key={invoice.id}
                  className={`bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700 p-5 shadow-sm transition-all duration-200 relative overflow-hidden flex flex-col gap-4 ${
                    isSelected ? 'ring-2 ring-primary bg-primary/5 dark:bg-primary/10' : ''
                  } ${invoice.status === 'cancelled' ? 'opacity-60' : ''}`}
                >
                  {/* Top Bar: Checkbox + Number & Status + Dropdown */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div 
                        onClick={() => onSelectionChange(invoice.id)}
                        className={`size-5 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 border-2 select-none flex-shrink-0 ${
                          isSelected 
                            ? 'bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-900 shadow-sm' 
                            : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600 bg-transparent'
                        }`}
                      >
                        {isSelected && (
                          <span className="material-symbols-outlined text-[10px] font-extrabold select-none">
                            check
                          </span>
                        )}
                      </div>
                      {editingId === invoice.id ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editInvoiceNo}
                            onChange={(e) => setEditInvoiceNo(e.target.value)}
                            className="w-28 px-1.5 py-0.5 text-xs font-bold border rounded bg-white dark:bg-slate-900 border-primary focus:ring-1 focus:ring-primary outline-none"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveInvoiceNo();
                              if (e.key === 'Escape') handleCancelEdit();
                            }}
                          />
                          <button
                            onClick={handleSaveInvoiceNo}
                            className="text-emerald-500 hover:text-emerald-600"
                          >
                            <span className="material-symbols-outlined text-base">check_circle</span>
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="text-rose-500 hover:text-rose-600"
                          >
                            <span className="material-symbols-outlined text-base">cancel</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          onDoubleClick={() => handleStartEdit(invoice)}
                          className={`font-black text-[10px] uppercase tracking-widest transition-all hover:underline text-left ${
                            invoice.status === 'cancelled' ? 'text-slate-400 line-through' : 'text-primary px-2 py-1 bg-primary/10 dark:bg-primary/20 rounded-lg'
                          }`}
                        >
                          {invoice.invoice_number}
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge variant={invoice.status}>
                        {invoice.status ? (invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)) : 'Confirmed'}
                      </Badge>
                      <Dropdown
                        trigger={
                          <button className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700/50 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-all duration-200">
                            <span className="material-symbols-outlined text-xl">more_vert</span>
                          </button>
                        }
                        items={[
                          { label: 'View Details', icon: 'visibility', onClick: () => handleAction('View', invoice.id) },
                          { label: 'Edit Invoice', icon: 'edit', onClick: () => handleAction('Edit', invoice.id) },
                          { label: 'Download PDF', icon: 'download', onClick: () => handleAction('Download PDF', invoice.id) },
                          { label: 'Share on WhatsApp', icon: 'share', onClick: () => handleAction('Share WhatsApp', invoice.id) },
                          { divider: true },
                          { label: 'Payment In', icon: 'currency_rupee', variant: 'success', onClick: () => handleAction('Payment In', invoice.id) },
                          { label: 'Payment History', icon: 'history', onClick: () => handleAction('Payment History', invoice.id) },
                          { divider: true },
                          { label: 'Duplicate', icon: 'content_copy', onClick: () => handleAction('Duplicate', invoice.id) },
                          { label: 'Cancel Invoice', icon: 'block', variant: 'warning', onClick: () => handleAction('Cancel', invoice.id) },
                          { label: 'Delete to Bin', icon: 'delete', variant: 'danger', onClick: () => handleAction('Delete', invoice.id) },
                        ]}
                      />
                    </div>
                  </div>

                  {/* Mid Bar: Party Name & Date */}
                  <div>
                    <div className={`font-black text-slate-800 dark:text-slate-100 text-base ${invoice.status === 'cancelled' ? 'text-slate-400 line-through' : ''}`}>
                      {invoice.customer_name}
                    </div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                      {new Date(invoice.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </div>
                  </div>

                  {/* Pricing Breakdown Stat Grid */}
                  <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/80">
                    <div className="text-left">
                      <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest">Grand Total</span>
                      <span className={`text-sm font-extrabold ${invoice.status === 'cancelled' ? 'text-slate-400' : 'text-slate-900 dark:text-white'}`}>{formatCurrency(invoice.grand_total)}</span>
                    </div>
                    <div className="text-center">
                      <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest">TDS</span>
                      <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">{formatCurrency(invoice.tds_amount || 0)}</span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest">Balance</span>
                      <span className={`text-sm font-extrabold ${invoice.status === 'overdue' ? 'text-rose-600 dark:text-rose-400' : (parseFloat(invoice.balance_due) > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400')}`}>{formatCurrency(invoice.balance_due)}</span>
                    </div>
                  </div>

                  {/* Actions shortcuts */}
                  <div className="flex gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/50">
                    <button
                      onClick={() => handleAction('View', invoice.id)}
                      className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/50 dark:hover:bg-slate-800 rounded-xl text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center justify-center gap-1.5 transition-colors border border-slate-200/50 dark:border-slate-700/50"
                    >
                      <span className="material-symbols-outlined text-base">visibility</span>
                      View
                    </button>
                    <button
                      onClick={() => handleAction('Share WhatsApp', invoice.id)}
                      className="flex-1 py-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/30 rounded-xl text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1.5 transition-colors border border-emerald-200/30 dark:border-emerald-800/20"
                    >
                      <span className="material-symbols-outlined text-base">share</span>
                      WhatsApp
                    </button>
                    {parseFloat(invoice.balance_due) > 0 && invoice.status !== 'cancelled' && (
                      <button
                        onClick={() => handleAction('Payment In', invoice.id)}
                        className="flex-1 py-2 bg-primary/10 hover:bg-primary/20 rounded-xl text-[10px] font-black uppercase tracking-wider text-primary flex items-center justify-center gap-1.5 transition-colors border border-primary/20"
                      >
                        <span className="material-symbols-outlined text-base">currency_rupee</span>
                        Pay
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Mobile Totals Summary Card */}
            {invoices.length > 0 && totals && (
              <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 mt-4 space-y-3.5">
                <div className="flex justify-between items-center text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  <span>Total Invoiced</span>
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white">{formatCurrency(totals.amount)}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  <span>Total TDS</span>
                  <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">{formatCurrency(totals.tdsAmt)}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] font-black text-rose-600 uppercase tracking-widest pt-2.5 border-t border-slate-200 dark:border-slate-800">
                  <span>Total Balance Due</span>
                  <span className="text-base font-black text-rose-600 dark:text-rose-400">{formatCurrency(totals.balanceDue)}</span>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default InvoiceTable;
