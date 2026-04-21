import React, { useState, useMemo } from 'react';
import Button from '../../../components/ui/Button';
import SalesFilters from "../../../components/sales/SalesFilters.jsx"
import BankTransactionsTable from '../../../features/accounts/components/BankTransactionsTable';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';
import ExportOptions from '../../../components/ui/ExportOptions';
import CreateBankTransactionModal from '../../../features/accounts/components/modals/CreateBankTransactionModal';
import FeatureGate from '../../../components/FeatureGate';
import { FEATURE_KEYS } from '../../../constants/plans';

const BankTransactions = () => {
  const [selectedTransactions, setSelectedTransactions] = useState([]);
  const [isNewTxnModalOpen, setIsNewTxnModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filtering state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const initialTransactions = [
    { id: 'TXN-8821', date: 'Oct 25, 2023', voucherType: 'Payment', voucherId: 'VN-2023-0882', ref: 'REF-8821', desc: 'Vendor Payment - TechSolutions', bank: 'HDFC Business Hub', withdrawal: 45000.00, deposit: 0, balance: 1397800.00, status: 'Reconciled' },
    { id: 'TXN-1022', date: 'Oct 24, 2023', voucherType: 'Receipt', voucherId: 'VN-2023-1022', ref: 'DEP-1022', desc: 'Client Payment - Global Retail', bank: 'HDFC Business Hub', withdrawal: 0, deposit: 12000.00, balance: 1442800.00, status: 'Pending' },
    { id: 'TXN-4451', date: 'Oct 23, 2023', voucherType: 'Payment', voucherId: 'VN-2023-4451', ref: 'CHQ-4451', desc: 'Office Rent - Oct', bank: 'ICICI OD Account', withdrawal: 5000.00, deposit: 0, balance: -145020.20, status: 'Reconciled' },
    { id: 'TXN-992', date: 'Oct 22, 2023', voucherType: 'Contra', voucherId: 'VN-2023-0992', ref: 'XFER-992', desc: 'Inter-account Transfer', bank: 'HDFC Business Hub', withdrawal: 10000.00, deposit: 0, balance: 1430800.00, status: 'Reconciled' },
    { id: 'TXN-1021', date: 'Oct 21, 2023', voucherType: 'Receipt', voucherId: 'VN-2023-1021', ref: 'DEP-1021', desc: 'Sales Revenue - POS', bank: 'SVB Growth Fund', withdrawal: 0, deposit: 8500.00, balance: 144250.20, status: 'Reconciled' },
    { id: 'TXN-8820', date: 'Oct 20, 2023', voucherType: 'Payment', voucherId: 'VN-2023-8820', ref: 'REF-8820', desc: 'Server Hosting - AWS', bank: 'HDFC Business Hub', withdrawal: 1200.00, deposit: 0, balance: 1440800.00, status: 'Reconciled' },
    { id: 'TXN-1020', date: 'Oct 19, 2023', voucherType: 'Payment', voucherId: 'VN-2023-1020', ref: 'DEP-1020', desc: 'Interest Credit', bank: 'HDFC Business Hub', withdrawal: 0, deposit: 450.00, balance: 1442000.00, status: 'Reconciled' },
    { id: 'TXN-8819', date: 'Oct 18, 2023', voucherType: 'Payment', voucherId: 'VN-2023-8819', ref: 'REF-8819', desc: 'Marketing Petty Cash Refill', bank: 'ICICI OD Account', withdrawal: 5000.00, deposit: 0, balance: -140020.20, status: 'Pending' },
    { id: 'TXN-8818', date: 'Oct 17, 2023', voucherType: 'Payment', voucherId: 'VN-2023-8818', ref: 'CHQ-5561', desc: 'Electricity Bill - HQ', bank: 'SVB Growth Fund', withdrawal: 3400.00, deposit: 0, balance: 140850.20, status: 'Reconciled' },
    { id: 'TXN-8817', date: 'Oct 16, 2023', voucherType: 'Receipt', voucherId: 'VN-2023-8817', ref: 'DEP-5512', desc: 'Tax Refund - AY 22-23', bank: 'HDFC Business Hub', withdrawal: 0, deposit: 25000.00, balance: 1467000.00, status: 'Reconciled' },
  ];

  const [transactions, setTransactions] = useState(initialTransactions);

  const handleAddTransaction = (data) => {
    const newTxn = {
      ...data,
      id: `TXN-${Math.floor(Math.random() * 9000) + 1000}`,
      voucherId: `VN-2023-${Math.floor(Math.random() * 9000) + 1000}`,
      withdrawal: data.type === 'Withdrawal' ? parseFloat(data.amount) : 0,
      deposit: data.type === 'Deposit' ? parseFloat(data.amount) : 0,
      balance: transactions[0].balance + (data.type === 'Deposit' ? parseFloat(data.amount) : -parseFloat(data.amount))
    };
    setTransactions([newTxn, ...transactions]);
    alert('Transaction added successfully!');
  };

  // Active Filtering Logic
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesSearch = t.ref.toLowerCase().includes(search.toLowerCase()) ||
        t.desc.toLowerCase().includes(search.toLowerCase()) ||
        t.bank.toLowerCase().includes(search.toLowerCase()) ||
        t.voucherId.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = statusFilter === 'All' || t.status.toLowerCase() === statusFilter.toLowerCase();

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
    return filteredTransactions.reduce((acc, t) => ({
      withdrawal: acc.withdrawal + t.withdrawal,
      deposit: acc.deposit + t.deposit,
      balance: acc.balance + t.balance
    }), { withdrawal: 0, deposit: 0, balance: 0 });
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
    alert(`Generating ${format.toUpperCase()} export for ${targetCount} transactions...`);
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
        <span className="text-slate-900 dark:text-white">Bank Transactions</span>
      </nav>

      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Bank Transactions</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track institutional money movement and reconciliations.</p>
        </div>
        <div className="flex items-center gap-4">
          <FeatureGate feature={FEATURE_KEYS.DATA_EXPORT_IMPORT} mode="lock">
            <ExportOptions onExport={handleExport} />
          </FeatureGate>

          <FeatureGate feature={FEATURE_KEYS.DATA_EXPORT_IMPORT} mode="lock">
            <Button variant="outline" className="shadow-sm bg-white dark:bg-slate-800" onClick={() => alert('Import Statement')}>
              <span className="material-symbols-outlined text-lg text-slate-400 mr-2">upload</span>
              Import
            </Button>
          </FeatureGate>

          <Button variant='primary' className='shrink-0' onClick={() => setIsNewTxnModalOpen(true)}>
            <span className="material-symbols-outlined text-lg mr-2 font-bold">add_circle</span>
            New Transaction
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
        placeholder="Search by Voucher, Ref, desc or bank..."
      />

      <BulkActionBar 
        selectedCount={selectedTransactions.length}
        onClear={() => setSelectedTransactions([])}
        actions={[
          { 
            label: 'Export CSV', 
            icon: 'download', 
            onClick: () => handleExport('csv'),
            feature: FEATURE_KEYS.DATA_EXPORT_IMPORT 
          },
          { label: 'Reconcile Selected', icon: 'done_all', variant: 'secondary', onClick: () => console.log('Reconcile', selectedTransactions) },
          { label: 'Delete Selected', icon: 'delete', variant: 'danger', onClick: () => console.log('Delete', selectedTransactions) },
        ]}
      />

      {/* Table Container */}
      <div className="flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden transition-colors duration-300">
        <BankTransactionsTable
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
      <CreateBankTransactionModal 
        isOpen={isNewTxnModalOpen} 
        onClose={() => setIsNewTxnModalOpen(false)} 
        onAdd={handleAddTransaction}
        bankAccounts={['HDFC Business Hub', 'ICICI OD Account', 'SVB Growth Fund']}
      />
    </div>
  );
};

export default BankTransactions;



