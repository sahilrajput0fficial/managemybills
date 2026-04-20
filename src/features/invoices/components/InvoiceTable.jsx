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
    <div className="overflow-x-auto">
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
        <Table className="border-none rounded-none w-full">
          <THead>
            <TR className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
              <TH className="w-12 px-6">
                <Checkbox
                  id="select-all"
                  checked={isAllSelected}
                  onChange={onToggleAll}
                />
              </TH>
              <TH className="px-6 py-4 text-left whitespace-nowrap">Date</TH>
              <TH className="px-6 py-4 text-left whitespace-nowrap">Invoice No</TH>
              <TH className="px-6 py-4 text-left whitespace-nowrap">Party Name</TH>
              <TH className="px-6 py-4 text-left whitespace-nowrap">Features</TH>
              <TH className="px-6 py-4 text-right whitespace-nowrap">Amount</TH>
              <TH className="px-6 py-4 text-right whitespace-nowrap">TDS Amt</TH>
              <TH className="px-6 py-4 text-right whitespace-nowrap">Balance Due</TH>
              <TH className="px-6 py-4 text-left whitespace-nowrap">Status</TH>
              <TH className="px-6 py-4 text-right whitespace-nowrap">Action</TH>
            </TR>
          </THead>
          <TBody>
            {invoices.map((invoice) => {
              const isSelected = selectedInvoices.includes(invoice.id);
              return (
                <TR
                  key={invoice.id}
                  className={`transition-colors border-b border-slate-100 dark:border-slate-800 last:border-0 ${isSelected ? 'bg-primary/5 dark:bg-primary/10' : ''
                    } ${invoice.status === 'cancelled' ? 'opacity-60' : ''}`}
                >
                  <TD className="px-6 py-4">
                    <Checkbox
                      id={`select-${invoice.id}`}
                      checked={isSelected}
                      onChange={() => onSelectionChange(invoice.id)}
                    />
                  </TD>
                  <TD className="px-6 py-4 text-slate-500 whitespace-nowrap">{new Date(invoice.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</TD>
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
                        className={`font-bold transition-all hover:underline text-left ${invoice.status === 'cancelled' ? 'text-slate-400 line-through' : 'text-primary px-2 py-1 bg-primary/5 rounded'
                          }`}>
                        {invoice.invoice_number}
                      </button>
                    )}
                  </TD>
                  <TD className="px-6 py-4">
                    <div className={`font-semibold ${invoice.status === 'cancelled' ? 'text-slate-400' : 'text-slate-900 dark:text-white'
                      }`}>
                      {invoice.customer_name}
                    </div>
                  </TD>
                  <TD className="flex justify-center items-center px-4 py-6">
                    <div className="flex gap-2">
                      <span onClick={() => handleAction('View', invoice.id)} className="material-symbols-outlined text-sm text-slate-400 cursor-pointer hover:text-primary" title="View Invoice">visibility</span>
                      <span onClick={() => handleAction('Share WhatsApp', invoice.id)} className="material-symbols-outlined text-sm text-slate-400 cursor-pointer hover:text-primary" title="Share Invoice">share</span>
                    </div>
                  </TD>
                  <TD className={`px-6 py-4 text-right font-bold ${invoice.status === 'cancelled' ? 'text-slate-400' : 'text-slate-900 dark:text-white'
                    }`}>
                    {formatCurrency(invoice.grand_total)}
                  </TD>
                  <TD className="px-6 py-4 text-right text-slate-500">{formatCurrency(invoice.tds_amount || 0)}</TD>
                  <TD className={`px-6 py-4 text-right font-bold ${invoice.status === 'overdue' ? 'text-rose-600' : 'text-slate-900 dark:text-white'
                    }`}>
                    {formatCurrency(invoice.balance_due)}
                  </TD>
                  <TD className="px-6 py-4">
                    <Badge variant={invoice.status}>
                      {invoice.status ? (invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)) : 'Confirmed'}
                    </Badge>
                  </TD>
                  <TD className="px-6 py-4 text-right sticky">
                    <div className="flex justify-end">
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
                  </TD>

                </TR>
              );
            })}
            {/* Total Row */}
            {invoices.length > 0 && totals && (
              <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-black border-t-2 border-slate-200 dark:border-slate-700">
                <TD className="px-6 py-4" colSpan={5}>Total</TD>
                <TD className="px-6 py-4 text-right text-primary">{formatCurrency(totals.amount)}</TD>
                <TD className="px-6 py-4 text-right text-slate-700 dark:text-slate-300">{formatCurrency(totals.tdsAmt)}</TD>
                <TD className="px-6 py-4 text-right text-rose-600">{formatCurrency(totals.balanceDue)}</TD>
                <TD className="px-6 py-4" colSpan={2}></TD>
              </TR>
            )}
          </TBody>
        </Table>
      )}
    </div>
  );
};

export default InvoiceTable;
