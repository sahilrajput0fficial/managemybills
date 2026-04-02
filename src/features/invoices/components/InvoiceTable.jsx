import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { Table, THead, TBody, TR, TH, TD } from "../../../components/ui/Table";
import Badge from "../../../components/ui/Badge";
import Checkbox from "../../../components/ui/Checkbox";
import EmptyState from "../../../components/ui/EmptyState";
import Button from "../../../components/ui/Button";
import Dropdown from "../../../components/ui/Dropdown";
import { selectActiveCompany } from '../../../store/slices/companySlice';
import { generateInvoicePDF } from '../../../utils/pdfGenerator';
import InvoiceDocument from '../../invoices/components/InvoiceDocument';

const InvoiceTable = ({ 
  invoices, 
  selectedInvoices, 
  onSelectionChange, 
  onToggleAll, 
  setIsNewInvoiceModalOpen, 
  totals,
  emptyTitle = "No Invoices Found",
  emptyDescription = "Create a new invoice to get started.",
  emptyActionLabel = "Create Invoice",
  onEmptyAction
}) => {
  const isAllSelected = invoices.length > 0 && selectedInvoices.length === invoices.length;
  const activeCompany = useSelector(selectActiveCompany);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [invoiceForPDF, setInvoiceForPDF] = useState(null);

  const handleDownloadPDF = async (invoice) => {
    try {
      setInvoiceForPDF(invoice);
      setIsGeneratingPDF(true);
      
      // Small timeout to allow React to render the hidden component
      setTimeout(async () => {
        try {
          // Use the template from localStorage if available, else from company settings, else 'modern'
          const companyId = activeCompany?.id || activeCompany?._id;
          const templateId = localStorage.getItem(`invoice_template_${companyId}`) || activeCompany?.settings?.invoiceTemplate || 'modern';
          const visibilityStr = localStorage.getItem(`invoice_visibility_${companyId}`);
          const visibility = visibilityStr ? JSON.parse(visibilityStr) : {};
          
          await generateInvoicePDF(invoice, activeCompany, templateId, visibility);
          toast.success('Invoice PDF generated!');
        } catch (error) {
          console.error(error);
          toast.error('Failed to generate PDF');
        } finally {
          setIsGeneratingPDF(false);
          setInvoiceForPDF(null);
        }
      }, 500);
    } catch (error) {
      toast.error('Error preparing PDF');
    }
  };

  const handleAction = (action, invoiceId) => {
    alert(`${action} for invoice ${invoiceId}`);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(value).replace('₹', '$'); // Using $ as requested in original dummy data, but keeping formatting logic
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
              <TH className="px-6 text-left whitespace-nowrap">Date</TH>
              <TH className="px-6 text-left whitespace-nowrap">Invoice No</TH>
              <TH className="px-6 text-left whitespace-nowrap">Party Name</TH>
              <TH className="px-6 text-left whitespace-nowrap">Features</TH>
              <TH className="px-6 text-right whitespace-nowrap">Amount</TH>
              <TH className="px-6 text-right whitespace-nowrap">TDS Amt</TH>
              <TH className="px-6 text-right whitespace-nowrap">Balance Due</TH>
              <TH className="px-6 text-left whitespace-nowrap">Status</TH>
              <TH className="px-6 text-right whitespace-nowrap">Action</TH>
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
                    <a href="#" className={`font-bold transition-all hover:underline ${invoice.status === 'cancelled' ? 'text-slate-400 line-through' : 'text-primary px-2 py-1 bg-primary/5 rounded'
                      }`}>
                      {invoice.invoice_number}
                    </a>
                  </TD>
                  <TD className="px-6 py-4">
                    <div className={`font-semibold ${invoice.status === 'cancelled' ? 'text-slate-400' : 'text-slate-900 dark:text-white'
                      }`}>
                      {invoice.customer_name}
                    </div>
                  </TD>
                  <TD className="px-6 py-4">
                    <div className="flex gap-1">
                      <span className="material-symbols-outlined text-sm text-slate-400" title="Email sent">mail</span>
                      <span className="material-symbols-outlined text-sm text-slate-400" title="PDF generated">description</span>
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
                  <TD className="px-6 py-4 text-right">
                    <Dropdown
                      trigger={
                        <button className="material-symbols-outlined text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                          more_vert
                        </button>
                      }
                      items={[
                        { label: 'Generate e-Invoice', icon: 'qr_code_scanner', onClick: () => handleAction('Generate e-Invoice', invoice.id) },
                        { label: 'Payment In', icon: 'currency_rupee', onClick: () => handleAction('Payment In', invoice.id) },
                        { label: 'Payment History', icon: 'history', onClick: () => handleAction('Payment History', invoice.id) },
                        { label: 'Cancel Invoice', icon: 'block', variant: 'warning', onClick: () => handleAction('Cancel Invoice', invoice.id) },
                        { label: 'Duplicate', icon: 'content_copy', onClick: () => handleAction('Duplicate', invoice.id) },
                        { label: 'Print', icon: 'print', onClick: () => handleAction('Print', invoice.id) },
                        { label: 'Download PDF', icon: 'download', onClick: () => handleDownloadPDF(invoice) },
                        { label: 'Share', icon: 'share', onClick: () => handleAction('Share', invoice.id) },
                      ]}
                    />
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

      {/* Hidden PDF Renderer */}
      {isGeneratingPDF && invoiceForPDF && (
        <div style={{ position: 'fixed', left: '-10000px', top: 0, zIndex: -9999 }}>
          <div style={{ width: '800px' }}>
            <InvoiceDocument 
                invoiceData={invoiceForPDF}
                companyData={activeCompany}
                templateId={localStorage.getItem(`invoice_template_${activeCompany?.id || activeCompany?._id}`) || activeCompany?.settings?.invoiceTemplate || 'modern'}
                visibility={(() => {
                    const v = localStorage.getItem(`invoice_visibility_${activeCompany?.id || activeCompany?._id}`);
                    return v ? JSON.parse(v) : {};
                })()}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoiceTable;



