import React, { useState, useMemo } from 'react';
import CreateInvoice from './CreateInvoice';
import Button from '../components/ui/Button';
import SalesFilters from '../components/sales/SalesFilters';
import InvoiceTable from '../components/sales/InvoiceTable';
import BulkActionBar from '../components/ui/BulkActionBar';
import Pagination from '../components/ui/Pagination';
const SalesInvoices = () => {
  const [isCreating, setIsCreating] = useState(false);
  const [selectedInvoices, setSelectedInvoices] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Filtering state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const initialInvoices = [
    { id: 'INV-2023-001', customer: 'Acme Corp', date: 'Oct 12, 2023', dueDate: 'Nov 12, 2023', amount: 1200.00, tdsAmt: 24.00, balanceDue: 1176.00, status: 'paid' },
    { id: 'INV-2023-002', customer: 'Global Industries', date: 'Sep 15, 2023', dueDate: 'Oct 15, 2023', amount: 4550.00, tdsAmt: 91.00, balanceDue: 4459.00, status: 'overdue' },
    { id: 'INV-2023-003', customer: 'Stark Ventures', date: 'Oct 18, 2023', dueDate: 'Nov 18, 2023', amount: 890.00, tdsAmt: 17.80, balanceDue: 872.20, status: 'confirmed' },
    { id: 'INV-2023-004', customer: 'Wayne Ent.', date: 'Oct 20, 2023', dueDate: 'Nov 20, 2023', amount: 2100.00, tdsAmt: 42.00, balanceDue: 2058.00, status: 'draft' },
    { id: 'INV-2023-005', customer: 'Cyberdyne Systems', date: 'Oct 05, 2023', dueDate: 'Nov 05, 2023', amount: 500.00, tdsAmt: 10.00, balanceDue: 490.00, status: 'cancelled' },
    { id: 'INV-2023-006', customer: 'Umbrella Corp', date: 'Aug 30, 2023', dueDate: 'Sep 30, 2023', amount: 12400.00, tdsAmt: 248.00, balanceDue: 12152.00, status: 'overdue' },
    { id: 'INV-2023-007', customer: 'Tyrell Corp', date: 'Nov 02, 2023', dueDate: 'Dec 02, 2023', amount: 3800.00, tdsAmt: 76.00, balanceDue: 3724.00, status: 'pending' },
    { id: 'INV-2023-008', customer: 'Oscorp', date: 'Nov 05, 2023', dueDate: 'Dec 05, 2023', amount: 1150.00, tdsAmt: 23.00, balanceDue: 1127.00, status: 'paid' },
  ];

  const [invoices, setInvoices] = useState(initialInvoices);

  // Active Filtering Logic
  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      // Search filter
      const matchesSearch = inv.id.toLowerCase().includes(search.toLowerCase()) ||
        inv.customer.toLowerCase().includes(search.toLowerCase());

      // Status filter
      const matchesStatus = statusFilter === 'All' || inv.status.toLowerCase() === statusFilter.toLowerCase();

      // Date range filter (simplistic string check for demo, real apps would parse dates)
      let matchesDate = true;
      if (dateRange.start || dateRange.end) {
        const invDate = new Date(inv.date).getTime();
        const start = dateRange.start ? new Date(dateRange.start).getTime() : 0;
        const end = dateRange.end ? new Date(dateRange.end).getTime() : Infinity;
        matchesDate = invDate >= start && invDate <= end;
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [invoices, search, statusFilter, dateRange]);

  // Calculate totals for filtered invoices
  const totals = useMemo(() => {
    return filteredInvoices.reduce((acc, inv) => ({
      amount: acc.amount + inv.amount,
      tdsAmt: acc.tdsAmt + inv.tdsAmt,
      balanceDue: acc.balanceDue + inv.balanceDue
    }), { amount: 0, tdsAmt: 0, balanceDue: 0 });
  }, [filteredInvoices]);

  const paginatedInvoices = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredInvoices.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredInvoices, currentPage]);

  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);

  const handleSelectionChange = (id) => {
    setSelectedInvoices(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleToggleAll = () => {
    if (selectedInvoices.length === paginatedInvoices.length) {
      setSelectedInvoices([]);
    } else {
      setSelectedInvoices(paginatedInvoices.map(inv => inv.id));
    }
  };

  const handleCreateInvoice = (newInvoice) => {
    setInvoices(prev => [newInvoice, ...prev]);
    setIsCreating(false);
  };

  const handleImport = () => {
    alert('Import feature coming soon! You can upload CSV or JSON data.');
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

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedInvoices.length} invoices?`)) {
      setInvoices(prev => prev.filter(inv => !selectedInvoices.includes(inv.id)));
      setSelectedInvoices([]);
    }
  };

  if (isCreating) {
    const lastInvoiceNum = invoices.reduce((max, inv) => {
      const num = parseInt(inv.id.split('-').pop()) || 0;
      return Math.max(max, num);
    }, 0);
    const nextInvoiceId = `INV-${(lastInvoiceNum + 1).toString().padStart(4, '0')}`;

    return (
      <CreateInvoice
        onSave={handleCreateInvoice}
        onCancel={() => setIsCreating(false)}
        initialInvoiceNumber={nextInvoiceId}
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
        <div className="flex items-center gap-4">
          <div className="flex bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-1 shadow-sm transition-colors duration-300">
            <button
              onClick={() => handleExport('csv')}
              className="px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-primary transition-colors flex items-center gap-2"
              title="Export CSV"
            >
              <span className="material-symbols-outlined text-lg font-bold">csv</span>
              CSV
            </button>
            <div className="w-px h-4 bg-slate-200 dark:bg-slate-700 self-center mx-1"></div>
            <button
              onClick={() => handleExport('pdf')}
              className="px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-primary transition-colors flex items-center gap-2"
              title="Download PDF"
            >
              <span className="material-symbols-outlined text-lg font-bold">picture_as_pdf</span>
              PDF
            </button>
          </div>

          <Button variant="outline" className="shadow-sm bg-white dark:bg-slate-800" onClick={handleImport}>
            <span className="material-symbols-outlined text-lg text-slate-400 mr-2">upload</span>
            Import
          </Button>

          <Button variant='primary' className='shrink-0'
            onClick={() => setIsCreating(true)}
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
          { label: 'Export CSV', icon: 'download', onClick: () => handleExport('csv') },
          { label: 'Cancel Invoices', icon: 'block', variant: 'secondary', onClick: () => console.log('Cancel', selectedInvoices) },
          { label: 'Delete Selected', icon: 'delete', variant: 'danger', onClick: handleDelete },
        ]}
      />

      {/* Table Container with Pagination inside it for cleaner alignment */}
      <div className="flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden transition-colors duration-300">
        <InvoiceTable
          invoices={paginatedInvoices}
          selectedInvoices={selectedInvoices}
          onSelectionChange={handleSelectionChange}
          onToggleAll={handleToggleAll}
          totals={totals}
        />

        {/* Pagination Footer */}
        <Pagination 
          currentPage={currentPage}
          totalItems={filteredInvoices.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
};

export default SalesInvoices;
