import React, { useState, useMemo } from 'react';
import Button from '../components/ui/Button';
import SalesFilters from '../components/sales/SalesFilters';
import InvoiceTable from '../components/sales/InvoiceTable';
import BulkActionBar from '../components/ui/BulkActionBar';
import Pagination from '../components/ui/Pagination';
import ExportOptions from '../components/ui/ExportOptions';
import CreatePurchaseBill from './CreatePurchaseBill';

const PurchaseBills = () => {
  const [selectedBills, setSelectedBills] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [isCreating, setIsCreating] = useState(false);

  const initialBills = [
    { id: 'BILL-2023-001', customer: 'Wholesale Depot', date: 'Oct 12, 2023', dueDate: 'Nov 12, 2023', amount: 12000.00, tdsAmt: 240.00, balanceDue: 11760.00, status: 'paid' },
    { id: 'BILL-2023-002', customer: 'Global Logistics', date: 'Sep 15, 2023', dueDate: 'Oct 15, 2023', amount: 45500.00, tdsAmt: 910.00, balanceDue: 44590.00, status: 'overdue' },
    { id: 'BILL-2023-003', customer: 'Prime Manufacturing', date: 'Oct 18, 2023', dueDate: 'Nov 18, 2023', amount: 8900.00, tdsAmt: 178.00, balanceDue: 8722.00, status: 'confirmed' },
    { id: 'BILL-2023-004', customer: 'Tech Spares Ltd', date: 'Oct 20, 2023', dueDate: 'Nov 20, 2023', amount: 21000.00, tdsAmt: 420.00, balanceDue: 20580.00, status: 'draft' },
    { id: 'BILL-2023-005', customer: 'Metro Hardware', date: 'Oct 05, 2023', dueDate: 'Nov 05, 2023', amount: 5000.00, tdsAmt: 100.00, balanceDue: 4900.00, status: 'cancelled' },
  ];

  const [bills, setBills] = useState(initialBills);

  const filteredBills = useMemo(() => {
    return bills.filter(bill => {
      const matchesSearch = bill.id.toLowerCase().includes(search.toLowerCase()) ||
        bill.customer.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'All' || bill.status.toLowerCase() === statusFilter.toLowerCase();
      
      let matchesDate = true;
      if (dateRange.start || dateRange.end) {
        const billDate = new Date(bill.date).getTime();
        const start = dateRange.start ? new Date(dateRange.start).getTime() : 0;
        const end = dateRange.end ? new Date(dateRange.end).getTime() : Infinity;
        matchesDate = billDate >= start && billDate <= end;
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [bills, search, statusFilter, dateRange]);

  const totals = useMemo(() => {
    return filteredBills.reduce((acc, bill) => ({
      amount: acc.amount + bill.amount,
      tdsAmt: acc.tdsAmt + bill.tdsAmt,
      balanceDue: acc.balanceDue + bill.balanceDue
    }), { amount: 0, tdsAmt: 0, balanceDue: 0 });
  }, [filteredBills]);

  const paginatedBills = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredBills.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredBills, currentPage]);

  const handleSelectionChange = (id) => {
    setSelectedBills(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  };

  const handleToggleAll = () => {
    if (selectedBills.length === paginatedBills.length) {
      setSelectedBills([]);
    } else {
      setSelectedBills(paginatedBills.map(bill => bill.id));
    }
  };

  const handleExport = (format = 'csv') => {
    const targetCount = selectedBills.length || filteredBills.length;
    alert(`Generating ${format.toUpperCase()} export for ${targetCount} bills...`);
  };

  const handleSaveBill = (newBill) => {
    setBills(prev => [newBill, ...prev]);
    setIsCreating(false);
  };

  if (isCreating) {
    return (
      <CreatePurchaseBill 
        onSave={handleSaveBill}
        onCancel={() => setIsCreating(false)}
        initialBillNumber={`BILL-2023-00${bills.length + 1}`}
      />
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        <span>Purchases</span>
        <span className="material-symbols-outlined text-xs">chevron_right</span>
        <span className="text-slate-900 dark:text-white">Purchase Bills</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Purchase Bills</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Record and track your vendor invoices.</p>
        </div>
        <div className="flex items-center gap-4">
          <ExportOptions onExport={handleExport} />
          <Button variant='primary' className='shrink-0' onClick={() => setIsCreating(true)}>
            <span className="material-symbols-outlined text-lg mr-2 font-bold">add_circle</span>
            New Purchase Bill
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
        onReset={() => { setSearch(''); setStatusFilter('All'); setDateRange({ start: '', end: '' }); }}
        placeholder="Search bills by number or vendor..."
      />

      <BulkActionBar 
        selectedCount={selectedBills.length}
        onClear={() => setSelectedBills([])}
        actions={[
          { label: 'Export CSV', icon: 'download', onClick: () => handleExport('csv') },
          { label: 'Delete Selected', icon: 'delete', variant: 'danger', onClick: () => console.log('Delete', selectedBills) },
        ]}
      />

      <div className="flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden transition-colors duration-300">
        <InvoiceTable
          invoices={paginatedBills}
          selectedInvoices={selectedBills}
          onSelectionChange={handleSelectionChange}
          onToggleAll={handleToggleAll}
          totals={totals}
        />
        <Pagination 
          currentPage={currentPage}
          totalItems={filteredBills.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
};

export default PurchaseBills;
