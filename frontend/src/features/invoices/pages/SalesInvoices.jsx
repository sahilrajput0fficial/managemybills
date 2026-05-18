import React, { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchInvoices, fetchInvoiceById, addInvoice, updateInvoice, cancelInvoice, updateInvoiceNumber, deleteInvoice, bulkCancelInvoices, bulkDeleteInvoices } from '../../../store/slices/invoiceSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import CreateInvoice from './CreateInvoice';
import Button from '../../../components/ui/Button';
import SalesFilters from '../../../components/sales/SalesFilters';
import InvoiceTable from '../components/InvoiceTable';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';
import ExportOptions from '../../../components/ui/ExportOptions';
import { toast } from '@/lib/toast';
import { invoiceService } from '../services/invoiceService';
import ImportInvoicesModal from '../components/ImportInvoicesModal';
import RecordPaymentInModal from '../components/RecordPaymentInModal';
import PaymentRecordsModal from '../components/PaymentRecordsModal';
import { supabase } from '../../../lib/supabase';
import FeatureGate from '../../../components/FeatureGate';


const SalesInvoices = () => {
  const dispatch = useDispatch();
  const { invoices = [], loading } = useSelector(state => state.invoices);
  const activeCompany = useSelector(selectActiveCompany);

  const [invoiceMode, setInvoiceMode] = useState(null); // null, 'create', 'edit', 'view', 'duplicate'
  const [activeInvoiceId, setActiveInvoiceId] = useState(null);
  const [selectedInvoices, setSelectedInvoices] = useState([]);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [isPaymentInModalOpen, setIsPaymentInModalOpen] = useState(false);
  const [isPaymentHistoryModalOpen, setIsPaymentHistoryModalOpen] = useState(false);
  const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState(null);

  // Filtering state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  useEffect(() => {
    if (activeCompany?.id || activeCompany?._id) {
      const companyId = activeCompany.id || activeCompany._id;
      dispatch(fetchInvoices({ page: currentPage, limit: itemsPerPage, companyId, search }));
    }
  }, [dispatch, activeCompany, currentPage, search]);

  // Active Filtering Logic (Client-side for status/date for now, or you can expand backend)
  const filteredInvoices = useMemo(() => {
    return invoices.map(inv => {
      let status = (inv.status || 'draft').toLowerCase();
      if (status !== 'draft' && status !== 'cancelled') {
        const balance = parseFloat(inv.balance_due) || 0;
        if (balance <= 0) {
          status = 'paid';
        } else {
          status = 'partial';
        }
      }
      return { ...inv, status };
    }).filter(inv => {
      // Status filter
      const matchesStatus = statusFilter === 'All' || inv.status === statusFilter.toLowerCase();

      // Date range filter
      let matchesDate = true;
      if (dateRange.start || dateRange.end) {
        const invDate = new Date(inv.date).getTime();
        const start = dateRange.start ? new Date(dateRange.start).getTime() : 0;
        const end = dateRange.end ? new Date(dateRange.end).getTime() : Infinity;
        matchesDate = invDate >= start && invDate <= end;
      }

      return matchesStatus && matchesDate;
    });
  }, [invoices, statusFilter, dateRange]);

  // Calculate totals
  const totals = useMemo(() => {
    return filteredInvoices.reduce((acc, inv) => ({
      amount: acc.amount + (parseFloat(inv.grand_total) || 0),
      tdsAmt: acc.tdsAmt + (parseFloat(inv.tds_amount) || 0),
      balanceDue: acc.balanceDue + (parseFloat(inv.balance_due) || 0)
    }), { amount: 0, tdsAmt: 0, balanceDue: 0 });
  }, [filteredInvoices]);

  const handleSelectionChange = (id) => {
    setSelectedInvoices(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleToggleAll = () => {
    if (selectedInvoices.length === filteredInvoices.length) {
      setSelectedInvoices([]);
    } else {
      setSelectedInvoices(filteredInvoices.map(inv => inv.id));
    }
  };

  const handleAction = async (action, invoiceId) => {
    switch (action) {
      case 'View':
        setActiveInvoiceId(invoiceId);
        setInvoiceMode('view');
        break;
      case 'Edit':
        setActiveInvoiceId(invoiceId);
        setInvoiceMode('edit');
        break;
      case 'Duplicate':
        setActiveInvoiceId(invoiceId);
        setInvoiceMode('duplicate');
        break;
      case 'Download PDF': {
        const toastId = toast.loading('Generating PDF…');
        try {
          const inv = invoices.find(i => i.id === invoiceId);
          await invoiceService.downloadInvoicePDF(invoiceId, inv?.invoice_number);
          toast.dismiss(toastId);
          toast.success('Invoice PDF downloaded!');
        } catch {
          toast.dismiss(toastId);
          toast.error('Failed to generate PDF');
        }
        break;
      }

      case 'Share WhatsApp': {
        const toastId = toast.loading('Preparing invoice for WhatsApp…');
        dispatch(fetchInvoiceById(invoiceId))
          .unwrap()
          .then(async (fullInv) => {
            try {
              // 1. Get PDF as Blob from backend
              const pdfBlob = await invoiceService.getInvoicePDFBlob(invoiceId);

              // 2. Upload to Supabase Storage
              const fileName = `invoice_${fullInv.id}.pdf`;
              const { error: uploadError } = await supabase.storage
                .from('invoice-pdfs')
                .upload(fileName, pdfBlob, {
                  contentType: 'application/pdf',
                  upsert: true,
                });

              if (uploadError) throw uploadError;

              // 3. Get public URL
              const { data: urlData } = supabase.storage
                .from('invoice-pdfs')
                .getPublicUrl(fileName);

              const publicUrl = urlData?.publicUrl;
              if (!publicUrl) throw new Error('Could not get public URL');

              // 4. Open WhatsApp
              const rawMobile = fullInv.mobile || '';
              const message = encodeURIComponent(
                `Hi ${fullInv.customer_name},\n\nPlease find your invoice *${fullInv.invoice_number}* here:\n${publicUrl}\n\nThank you for your business! 🙏`
              );

              let whatsappUrl;
              if (rawMobile) {
                let phone = rawMobile.replace(/\D/g, '');
                if (phone.length === 10) phone = `91${phone}`;
                whatsappUrl = `https://wa.me/${phone}?text=${message}`;
              } else {
                whatsappUrl = `https://wa.me/?text=${message}`;
                toast.warning('No mobile number found — opening WhatsApp for manual selection.');
              }

              window.open(whatsappUrl, '_blank');
              toast.dismiss(toastId);
              toast.success('Invoice link ready to share on WhatsApp!');
            } catch (error) {
              console.error('WhatsApp share failed:', error);
              toast.dismiss(toastId);
              toast.error('Failed to prepare WhatsApp share');
            }
          })
          .catch(err => {
            toast.dismiss(toastId);
            toast.error(err || 'Failed to load invoice data');
          });
        break;
      }

      case 'Print': {
        const toastId = toast.loading('Generating PDF for Print…');
        try {
          const pdfBlob = await invoiceService.getInvoicePDFBlob(invoiceId);
          const url = URL.createObjectURL(pdfBlob);
          toast.dismiss(toastId);
          window.open(url, '_blank');
        } catch {
          toast.dismiss(toastId);
          toast.error('Failed to generate PDF for print');
        }
        break;
      }

      case 'Cancel':
        if (confirm('Are you sure you want to cancel this invoice? Stock and Ledger will be reversed.')) {
          dispatch(cancelInvoice(invoiceId)).unwrap()
            .then(() => toast.success('Invoice cancelled successfully'))
            .catch(err => toast.error(err || 'Failed to cancel invoice'));
        }
        break;
      case 'Delete':
        if (confirm('Move this invoice to Recycle Bin? It will be permanently deleted after 30 days.')) {
          dispatch(deleteInvoice(invoiceId)).unwrap()
            .then(() => toast.success('Invoice moved to Recycle Bin'))
            .catch(err => toast.error(err || 'Failed to delete invoice'));
        }
        break;
      case 'UpdateInvoiceNo': {
        const { id, invoice_number } = invoiceId; // payload is {id, invoice_number}
        dispatch(updateInvoiceNumber({ id, invoice_number })).unwrap()
          .then(() => toast.success('Invoice number updated'))
          .catch(err => toast.error(err || 'Failed to update invoice number'));
        break;
      }
      case 'Payment In': {
        const invoice = invoices.find(inv => inv.id === invoiceId);
        setSelectedInvoiceForPayment(invoice);
        setIsPaymentInModalOpen(true);
        break;
      }
      case 'Payment History': {
        const invoice = invoices.find(inv => inv.id === invoiceId);
        setSelectedInvoiceForPayment(invoice);
        setIsPaymentHistoryModalOpen(true);
        break;
      }
      default:
        console.log('Action not implemented:', action);
    }
  };

  const handleSaveInvoice = async (invoiceData) => {
    try {
      if (invoiceMode === 'edit') {
        await dispatch(updateInvoice({ id: activeInvoiceId, invoiceData })).unwrap();
        toast.success('Invoice updated successfully');
      } else {
        await dispatch(addInvoice(invoiceData)).unwrap();
        toast.success('Invoice created successfully');
      }
      setInvoiceMode(null);
      setActiveInvoiceId(null);
    } catch (err) {
      toast.error(err || 'Failed to save invoice');
    }
  };

  const handleImport = () => {
    setIsImportModalOpen(true);
  };

  const handleExport = (format = 'csv') => {
    const targetCount = selectedInvoices.length || filteredInvoices.length;
    alert(`Generating ${format.toUpperCase()} export for ${targetCount} invoices...`);
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setDateRange({ start: '', end: '' });
    setCurrentPage(1);
  };

  const handleDeleteBulk = () => {
    if (confirm(`Are you sure you want to move ${selectedInvoices.length} invoices to Recycle Bin?`)) {
      dispatch(bulkDeleteInvoices(selectedInvoices)).unwrap()
        .then(() => {
          toast.success('Invoices moved to Recycle Bin');
          setSelectedInvoices([]);
        })
        .catch(err => toast.error(err || 'Failed to delete invoices'));
    }
  };

  const handleCancelBulk = () => {
    if (confirm(`Are you sure you want to cancel ${selectedInvoices.length} invoices? Stock and Ledger will be reversed for all.`)) {
      dispatch(bulkCancelInvoices(selectedInvoices)).unwrap()
        .then(() => {
          toast.success('Invoices cancelled successfully');
          setSelectedInvoices([]);
        })
        .catch(err => toast.error(err || 'Failed to cancel invoices'));
    }
  };

  if (invoiceMode) {
    let initialInvoiceNumber = '';
    if (invoiceMode === 'create') {
      const lastInvoiceNum = invoices.reduce((max, inv) => {
        const parts = (inv.invoice_number || '').split('-');
        const num = parseInt(parts[parts.length - 1]) || 0;
        return Math.max(max, num);
      }, 0);
      initialInvoiceNumber = `INV-${new Date().getFullYear()}-${(lastInvoiceNum + 1).toString().padStart(4, '0')}`;
    }

    return (
      <CreateInvoice
        mode={invoiceMode}
        id={activeInvoiceId}
        onSave={handleSaveInvoice}
        onCancel={() => {
          setInvoiceMode(null);
          setActiveInvoiceId(null);
        }}
        initialInvoiceNumber={initialInvoiceNumber}
      />
    );
  }


  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        <span>Sales</span>
        <span className="material-symbols-outlined text-xs">chevron_right</span>
        <span className="text-slate-900 dark:text-white">Invoices</span>
      </nav>

      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Invoices</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage and track your customer billing.</p>
        </div>
        <div className="flex items-center flex-wrap gap-2 w-full md:w-auto justify-between md:justify-start">
          <div className="flex-1 md:flex-none">
            <ExportOptions onExport={handleExport} />
          </div>

          <div className="flex-1 md:flex-none">
            <FeatureGate feature="DATA_EXPORT_IMPORT" mode="disabled">
              <Button variant="outline" className="shadow-sm bg-white dark:bg-slate-800 w-full justify-center" onClick={handleImport}>
                <span className="material-symbols-outlined text-lg text-slate-400 mr-2">upload</span>
                Import
              </Button>
            </FeatureGate>
          </div>

          <Button variant='primary' className='flex-1 md:flex-none justify-center shrink-0'
            onClick={() => setInvoiceMode('create')}
          >
            <span className="material-symbols-outlined text-lg mr-2 font-bold">add_circle</span>
            New Invoice
          </Button>
        </div>
      </div>

      {/* Filters Row */}
      <SalesFilters
        search={search}
        onSearchChange={setSearch}
        status={statusFilter}
        onStatusChange={setStatusFilter}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onReset={handleResetFilters}
        placeholder="Search invoices by number or customer..."
      />

      <BulkActionBar
        selectedCount={selectedInvoices.length}
        onClear={() => setSelectedInvoices([])}
        actions={[
          { label: 'Export CSV', icon: 'download', onClick: () => handleExport('csv'), feature: 'DATA_EXPORT_IMPORT' },
          { label: 'Cancel Invoices', icon: 'block', variant: 'secondary', onClick: handleCancelBulk },
          { label: 'Delete Selected', icon: 'delete', variant: 'danger', onClick: handleDeleteBulk },
        ]}
      />

      {/* Table Container with Pagination inside it for cleaner alignment */}
      <div className="flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden transition-colors duration-300">
        <InvoiceTable
          invoices={filteredInvoices}
          selectedInvoices={selectedInvoices}
          onSelectionChange={handleSelectionChange}
          onToggleAll={handleToggleAll}
          totals={totals}
          onAction={handleAction}
        />

        {/* Pagination Footer */}
        <Pagination
          currentPage={currentPage}
          totalItems={filteredInvoices.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>

      <ImportInvoicesModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        companyId={activeCompany?.id || activeCompany?._id}
      />

      <RecordPaymentInModal
        isOpen={isPaymentInModalOpen}
        onClose={() => {
          setIsPaymentInModalOpen(false);
          setSelectedInvoiceForPayment(null);
        }}
        invoice={selectedInvoiceForPayment}
        onSave={() => {
          const companyId = activeCompany.id || activeCompany._id;
          dispatch(fetchInvoices({ page: currentPage, limit: itemsPerPage, companyId, search }));
        }}
      />

      <PaymentRecordsModal
        isOpen={isPaymentHistoryModalOpen}
        onClose={() => {
          setIsPaymentHistoryModalOpen(false);
          setSelectedInvoiceForPayment(null);
        }}
        invoice={selectedInvoiceForPayment}
        onAddPayment={(inv) => {
          setSelectedInvoiceForPayment(inv);
          setIsPaymentInModalOpen(true);
        }}
      />
    </div>
  );
};

export default SalesInvoices;
