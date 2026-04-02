import React, { useState, useMemo, useEffect } from 'react';
import { useSelector } from 'react-redux';
import Button from '../../../components/ui/Button';

import CashTransactionsTable from '../../../features/accounts/components/CashTransactionsTable';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';
import ExportOptions from '../../../components/ui/ExportOptions';
import CreateCashTransactionModal from '../../../features/accounts/components/modals/CreateCashTransactionModal';
import { ledgerService } from "../../../features/parties/services/ledgerService.js"
import { selectActiveCompany } from '../../../store/slices/companySlice';
import SalesFilters from '../../../components/sales/SalesFilters.jsx';
const CashTransactions = () => {
  const activeCompany = useSelector(selectActiveCompany);
  const companyId = activeCompany?.id || activeCompany?._id;

  const [selectedTransactions, setSelectedTransactions] = useState([]);
  const [isNewEntryModalOpen, setIsNewEntryModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filtering state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (companyId) {
      fetchTransactions();
    }
  }, [companyId, search, statusFilter, dateRange]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const params = {
        companyId,
        search,
        startDate: dateRange.start,
        endDate: dateRange.end,
      };
      
      // If status filter is 'Deposit' or 'Withdrawal', pass it?
      // Mock uses 'CASH IN' / 'CASH OUT'
      const response = await ledgerService.getLedgerAccountEntries(params);
      const data = response.data; // The array of entries
      
      // Transform backend data to table format
      const transformed = data.map((t, index) => ({
        id: t.id,
        date: new Date(t.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        voucherType: t.type === 'Deposit' ? 'Receipt' : 'Payment',
        voucherId: t.reference || `V-${t.id}`,
        type: t.type === 'Deposit' ? 'CASH IN' : 'CASH OUT',
        category: t.party_name || 'General',
        desc: t.remarks,
        amount: parseFloat(t.amount),
        balance: 0 // We'll calculate this or leave at 0 if backend doesn't provide
      }));

      // Calculate running balance (simple way for the current list)
      let currentBalance = 0;
      const withBalance = transformed.reverse().map(t => {
        if (t.type === 'CASH IN') currentBalance += t.amount;
        else currentBalance -= t.amount;
        return { ...t, balance: currentBalance };
      }).reverse();

      setTransactions(withBalance);
    } catch (error) {
      console.error('Error fetching cash transactions:', error);
    } finally {
      setLoading(false);
    }
  };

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

  // Active Filtering Logic (Filtered locally for now, but API also filters)
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesStatus = statusFilter === 'All' || t.type.toLowerCase() === statusFilter.toLowerCase();
      return matchesStatus;
    });
  }, [transactions, statusFilter]);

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
      <div className="flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden transition-colors duration-300 relative min-h-[400px]">
        {loading && (
          <div className="flex flex-col justify-center items-center w-full py-24 bg-white/50 dark:bg-slate-800/50 backdrop-blur-[2px] transition-all absolute inset-0 z-50">
            <div className="size-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 animate-pulse">Syncing Transactions...</p>
          </div>
        )}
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



