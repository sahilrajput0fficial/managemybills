import React, { useState, useMemo } from 'react';
import Button from '../components/ui/Button';
import SalesFilters from '../components/sales/SalesFilters';
import CashTransactionsTable from '../components/cash-bank/CashTransactionsTable';
import BulkActionBar from '../components/ui/BulkActionBar';
import Pagination from '../components/ui/Pagination';
import ExportOptions from '../components/ui/ExportOptions';
import CreateCashTransactionModal from '../components/cash-bank/modals/CreateCashTransactionModal';

const CashTransactions = () => {
  const [selectedTransactions, setSelectedTransactions] = useState([]);
  const [isNewEntryModalOpen, setIsNewEntryModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filtering state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const initialTransactions = [
    { id: 'CSH-1001', date: 'Oct 25, 2023', voucherType: 'Expense', voucherId: 'CV-2023-1001', type: 'CASH OUT', category: 'Conveyance', desc: 'Travel to Client Site - Uber', amount: 450.00, balance: 82000.00 },
    { id: 'CSH-1002', date: 'Oct 24, 2023', voucherType: 'Receipt', voucherId: 'CV-2023-1002', type: 'CASH IN', category: 'Sales', desc: 'Retail POS Collection', amount: 12500.00, balance: 82450.00 },
    { id: 'CSH-1003', date: 'Oct 23, 2023', voucherType: 'Expense', voucherId: 'CV-2023-1003', type: 'CASH OUT', category: 'Refreshments', desc: 'Office Tea & Snacks', amount: 200.00, balance: 69950.00 },
    { id: 'CSH-1004', date: 'Oct 22, 2023', voucherType: 'Expense', voucherId: 'CV-2023-1004', type: 'CASH OUT', category: 'Stationery', desc: 'Printer Paper - 5 Rims', amount: 1250.00, balance: 70150.00 },
    { id: 'CSH-1005', date: 'Oct 21, 2023', voucherType: 'Receipt', voucherId: 'CV-2023-1005', type: 'CASH IN', category: 'Refund', desc: 'Vendor Security Deposit Return', amount: 5000.00, balance: 71400.00 },
    { id: 'CSH-1006', date: 'Oct 20, 2023', voucherType: 'Expense', voucherId: 'CV-2023-1006', type: 'CASH OUT', category: 'Utilities', desc: 'Monthly Electricity Bill', amount: 3200.00, balance: 66400.00 },
    { id: 'CSH-1007', date: 'Oct 19, 2023', voucherType: 'Receipt', voucherId: 'CV-2023-1007', type: 'CASH IN', category: 'Sales', desc: 'Walk-in Customer Service', amount: 2400.00, balance: 68800.00 },
    { id: 'CSH-1008', date: 'Oct 18, 2023', voucherType: 'Expense', voucherId: 'CV-2023-1008', type: 'CASH OUT', category: 'Office Maint', desc: 'Water Refill Bottles (5)', amount: 1500.00, balance: 67300.00 },
  ];

  const [transactions, setTransactions] = useState(initialTransactions);

  const handleAddEntry = (data) => {
    const newEntry = {
      ...data,
      id: `CSH-${Math.floor(Math.random() * 9000) + 1000}`,
      voucherId: `CV-2023-${Math.floor(Math.random() * 9000) + 1000}`,
      amount: parseFloat(data.amount),
      balance: transactions[0].balance + (data.type === 'CASH IN' ? parseFloat(data.amount) : -parseFloat(data.amount))
    };
    setTransactions([newEntry, ...transactions]);
    alert('Cash entry recorded successfully!');
  };

  // Active Filtering Logic
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesSearch = t.desc.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase()) ||
        t.voucherId.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = statusFilter === 'All' || t.type.toLowerCase() === statusFilter.toLowerCase();

      let matchesDate = true;
      if (dateRange.start || dateRange.end) {
        const tDate = new Date(t.date).getTime();
        const start = dateRange.start ? new Date(dateRange.start).getTime() : 0;
        const end = dateRange.end ? new Date(dateRange.end).getTime() : Infinity;
        matchesDate = tDate >= start && tDate <= end;
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [transactions, search, statusFilter, dateRange]);

  const totals = useMemo(() => {
    const movement = filteredTransactions.reduce((acc, t) => acc + (t.type === 'CASH IN' ? t.amount : -t.amount), 0);
    const balance = filteredTransactions.length > 0 ? filteredTransactions[0].balance : 0;
    return { movement, balance };
  }, [filteredTransactions]);

  const paginatedTransactions = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredTransactions.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredTransactions, currentPage]);

  const handleSelectionChange = (id) => {
    setSelectedTransactions(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleToggleAll = () => {
    if (selectedTransactions.length === paginatedTransactions.length) {
      setSelectedTransactions([]);
    } else {
      setSelectedTransactions(paginatedTransactions.map(t => t.id));
    }
  };

  const handleExport = (format = 'csv') => {
    const targetCount = selectedTransactions.length || filteredTransactions.length;
    alert(`Generating ${format.toUpperCase()} export for ${targetCount} logs...`);
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setDateRange({ start: '', end: '' });
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        <span>Cash & Bank</span>
        <span className="material-symbols-outlined text-xs">chevron_right</span>
        <span className="text-slate-900 dark:text-white">Cash Transactions</span>
      </nav>

      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Cash Transactions</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Physical cash intake and expense logs.</p>
        </div>
        <div className="flex items-center gap-4">
          <ExportOptions onExport={handleExport} />

          <Button variant='primary' className='shrink-0' onClick={() => setIsNewEntryModalOpen(true)}>
            <span className="material-symbols-outlined text-lg mr-2 font-bold">add_circle</span>
            New Cash Entry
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
        placeholder="Search by Voucher, category or desc..."
      />

      <BulkActionBar 
        selectedCount={selectedTransactions.length}
        onClear={() => setSelectedTransactions([])}
        actions={[
          { label: 'Export CSV', icon: 'download', onClick: () => handleExport('csv') },
          { label: 'Delete Selected', icon: 'delete', variant: 'danger', onClick: () => console.log('Delete', selectedTransactions) },
        ]}
      />

      {/* Table Container */}
      <div className="flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden transition-colors duration-300">
        <CashTransactionsTable
          transactions={paginatedTransactions}
          selectedTransactions={selectedTransactions}
          onSelectionChange={handleSelectionChange}
          onToggleAll={handleToggleAll}
          totals={totals}
        />

        {/* Pagination Footer */}
        <Pagination 
          currentPage={currentPage}
          totalItems={filteredTransactions.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>
      <CreateCashTransactionModal 
        isOpen={isNewEntryModalOpen} 
        onClose={() => setIsNewEntryModalOpen(false)} 
        onAdd={handleAddEntry}
      />
    </div>
  );
};

export default CashTransactions;
