import React, { useState, useMemo } from 'react';
import Button from '../components/ui/Button';
import SalesFilters from '../components/sales/SalesFilters';
import { Table, THead, TBody, TR, TH, TD } from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Dropdown from '../components/ui/Dropdown';
import Checkbox from '../components/ui/Checkbox';
import BulkActionBar from '../components/ui/BulkActionBar';
import Pagination from '../components/ui/Pagination';
import RecordPaymentInModal from '../components/sales/RecordPaymentInModal';

const SalesPayments = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const itemsPerPage = 5;
  
  const payments = useMemo(() => [
    { id: 'PAY-2023-001', customer: 'Acme Corp', date: 'Oct 12, 2023', invoiceNo: 'INV-2023-001', amount: 1200.00, tdsAmt: 24.00, balanceDue: 0.00, status: 'received', features: [] },
    { id: 'PAY-2023-002', customer: 'Global Industries', date: 'Sep 15, 2023', invoiceNo: 'INV-2023-002', amount: 4550.00, tdsAmt: 0.00, balanceDue: 0.00, status: 'received', features: ['priority'] },
    { id: 'PAY-2023-003', customer: 'Stark Ventures', date: 'Oct 18, 2023', invoiceNo: 'INV-2023-003', amount: 890.00, tdsAmt: 17.80, balanceDue: 0.00, status: 'pending', features: [] },
    { id: 'PAY-2023-004', customer: 'Wayne Ent.', date: 'Oct 20, 2023', invoiceNo: 'INV-2023-004', amount: 2100.00, tdsAmt: 42.00, balanceDue: 0.00, status: 'received', features: [] },
    { id: 'PAY-2023-005', customer: 'Cyberdyne Systems', date: 'Oct 05, 2023', invoiceNo: 'INV-2023-005', amount: 500.00, tdsAmt: 0.00, balanceDue: 500.00, status: 'cancelled', features: [] },
  ], []);

  const filteredPayments = useMemo(() => {
    return payments.filter(payment => {
      const matchesSearch = payment.id.toLowerCase().includes(search.toLowerCase()) ||
        payment.customer.toLowerCase().includes(search.toLowerCase()) ||
        payment.invoiceNo.toLowerCase().includes(search.toLowerCase());
      
      const matchesStatus = statusFilter === 'All' || payment.status.toLowerCase() === statusFilter.toLowerCase();
      
      let matchesDate = true;
      if (dateRange.start || dateRange.end) {
        const paymentDate = new Date(payment.date).getTime();
        const start = dateRange.start ? new Date(dateRange.start).getTime() : 0;
        const end = dateRange.end ? new Date(dateRange.end).getTime() : Infinity;
        matchesDate = paymentDate >= start && paymentDate <= end;
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [payments, search, statusFilter, dateRange]);

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setDateRange({ start: '', end: '' });
    setCurrentPage(1);
  };

  const paginatedPayments = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredPayments.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredPayments, currentPage]);

  const totals = useMemo(() => {
    return filteredPayments.reduce((acc, pay) => ({
      amount: acc.amount + pay.amount,
      tdsAmt: acc.tdsAmt + (pay.tdsAmt || 0),
      balanceDue: acc.balanceDue + (pay.balanceDue || 0)
    }), { amount: 0, tdsAmt: 0, balanceDue: 0 });
  }, [filteredPayments]);

  const handleSelection = (id) => {
    setSelectedItems(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const handleSelectAll = () => {
    if (selectedItems.length === filteredPayments.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredPayments.map(p => p.id));
    }
  };

  const getActionItems = (payment) => [
    { label: 'View Receipt', icon: 'visibility', onClick: () => console.log('View', payment) },
    { label: 'Print Receipt', icon: 'print', onClick: () => console.log('Print', payment) },
    { label: 'Cancel Payment', icon: 'cancel', variant: 'danger', onClick: () => console.log('Cancel', payment) },
    { label: 'Delete Record', icon: 'delete', variant: 'danger', onClick: () => console.log('Delete', payment) },
  ];

  const bulkActions = [
    { label: 'Bulk Print', icon: 'print', onClick: () => console.log('Bulk Print', selectedItems) },
    { label: 'Bulk Delete', icon: 'delete', variant: 'danger', onClick: () => console.log('Bulk Delete', selectedItems) },
  ];

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(value);
  };

  const handleSavePayment = (data) => {
    console.log('Recorded Payment:', data);
    // In a real app, this would update the payments list or call an API
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
            <span>Sales</span>
            <span className="material-symbols-outlined text-xs">chevron_right</span>
            <span className="text-slate-900 dark:text-white">Payments</span>
          </nav>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Payments Received</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{filteredPayments.length} Payments found</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" className="h-9 px-3 shadow-sm">
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold text-red-500">picture_as_pdf</span>
            Export PDF
          </Button>
          <Button variant="primary" className="h-9 px-4 shadow-md shadow-primary/10" onClick={() => setIsPaymentModalOpen(true)}>
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold">add_circle</span>
            Record Payment
          </Button>
        </div>
      </div>

      <SalesFilters 
        search={search}
        onSearchChange={setSearch}
        status={statusFilter}
        onStatusChange={setStatusFilter}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onReset={handleResetFilters}
        statuses={['All', 'Pending', 'Received', 'Cancelled']}
        placeholder="Search payments by number, customer or invoice..."
      />

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <Table>
          <THead className="bg-slate-50/50 dark:bg-slate-800/20">
            <TR className="border-b border-slate-100 dark:border-slate-800">
              <TH className="w-12"><Checkbox checked={selectedItems.length === filteredPayments.length && filteredPayments.length > 0} onChange={handleSelectAll} /></TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">Date</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">RECEIPT #</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">Party Name</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Features</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Amount</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">TDS AMT</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Balance Due</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Status</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {paginatedPayments.map(payment => (
              <TR 
                key={payment.id} 
                className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all ${
                  payment.status === 'cancelled' ? 'opacity-60' : ''
                }`}
              >
                <TD className="w-12"><Checkbox checked={selectedItems.includes(payment.id)} onChange={() => handleSelection(payment.id)} /></TD>
                <TD className="text-xs font-semibold text-slate-500">{payment.date}</TD>
                <TD className={`py-4 font-bold text-sm ${payment.status === 'cancelled' ? 'text-slate-400 line-through' : 'text-primary'}`}>{payment.id}</TD>
                <TD className="py-4 font-bold text-slate-900 dark:text-slate-100 text-sm">{payment.customer}</TD>
                <TD className="text-center">
                  <div className="flex justify-center gap-1">
                    {payment.features && payment.features.map((feature, idx) => (
                      <span key={idx} className="size-2 rounded-full bg-primary" title={feature}></span>
                    ))}
                    {(!payment.features || payment.features.length === 0) && <span className="text-slate-300">—</span>}
                  </div>
                </TD>
                <TD className="text-right font-black text-emerald-600 dark:text-emerald-400 text-sm">{formatCurrency(payment.amount)}</TD>
                <TD className="text-right text-xs font-bold text-slate-400 italic">{formatCurrency(payment.tdsAmt)}</TD>
                <TD className="text-right font-black text-primary text-sm">{formatCurrency(payment.balanceDue)}</TD>
                <TD className="text-center">
                  <Badge variant={payment.status === 'received' ? 'paid' : payment.status}>
                    {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                  </Badge>
                </TD>
                <TD className="text-right">
                  <Dropdown 
                    trigger={
                      <button className="size-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-all">
                        <span className="material-symbols-outlined text-[18px]">more_vert</span>
                      </button>
                    }
                    items={getActionItems(payment)}
                  />
                </TD>
              </TR>
            ))}
            {/* Total Row */}
            {filteredPayments.length > 0 && (
              <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-black border-t-2 border-slate-200 dark:border-slate-700 text-sm text-right">
                <TD className="px-6 py-4 text-left" colSpan={5}>Total</TD>
                <TD className="px-6 py-2 py-4 text-emerald-600 dark:text-emerald-400">{formatCurrency(totals.amount)}</TD>
                <TD className="px-6 py-2 py-4 text-slate-400 italic">{formatCurrency(totals.tdsAmt)}</TD>
                <TD className="px-6 py-2 py-4 text-primary">{formatCurrency(totals.balanceDue)}</TD>
                <TD className="px-6 py-4 text-left" colSpan={2}></TD>
              </TR>
            )}
          </TBody>
        </Table>
        <Pagination 
          currentPage={currentPage}
          totalItems={filteredPayments.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>

      <BulkActionBar 
        selectedCount={selectedItems.length}
        onClear={() => setSelectedItems([])}
        actions={bulkActions}
      />

      <RecordPaymentInModal 
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onSave={handleSavePayment}
      />
    </div>
  );
};

export default SalesPayments;
