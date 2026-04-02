import React, { useState, useMemo } from 'react';
import Button from '../../../components/ui/Button';
import SalesFilters from "../../../components/sales/SalesFilters.jsx"
import ChequeRegisterTable from '../../../features/accounts/components/ChequeRegisterTable';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';
import ExportOptions from '../../../components/ui/ExportOptions';
import CreateChequeModal from '../../../features/accounts/components/modals/CreateChequeModal';

const Cheques = () => {
  const [selectedCheques, setSelectedCheques] = useState([]);
  const [isNewChqModalOpen, setIsNewChqModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filtering state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const initialCheques = [
    { id: 'CHQ-445210', date: 'Oct 25, 2023', chqNo: '445210', bank: 'SBI - Main Branch', party: 'TechSolutions Inc.', amount: 45000.00, type: 'ISSUED', status: 'Pending' },
    { id: 'CHQ-880122', date: 'Oct 24, 2023', chqNo: '880122', bank: 'HDFC Bank', party: 'Global Retail Corp', amount: 12000.00, type: 'RECEIVED', status: 'Cleared' },
    { id: 'CHQ-556211', date: 'Oct 23, 2023', chqNo: '556211', bank: 'ICICI Bank', party: 'Main Office Rent', amount: 5000.00, type: 'ISSUED', status: 'Cleared' },
    { id: 'CHQ-330192', date: 'Oct 22, 2023', chqNo: '330192', bank: 'Axis Bank', party: 'Punit Sharma', amount: 8500.00, type: 'RECEIVED', status: 'Bounced' },
    { id: 'CHQ-992010', date: 'Oct 21, 2023', chqNo: '992010', bank: 'Kotak Bank', party: 'Marketing Petty Advance', amount: 2500.00, type: 'ISSUED', status: 'Pending' },
    { id: 'CHQ-772101', date: 'Oct 20, 2023', chqNo: '772101', bank: 'IDFC First', party: 'Zomato Office Refreshments', amount: 1540.00, type: 'ISSUED', status: 'Cleared' },
  ];

  const [cheques, setCheques] = useState(initialCheques);

  const handleAddCheque = (data) => {
    const newChq = {
      ...data,
      id: `CHQ-${Math.floor(Math.random() * 900000) + 100000}`,
      amount: parseFloat(data.amount)
    };
    setCheques([newChq, ...cheques]);
    alert('Cheque registered successfully!');
  };

  // Active Filtering Logic
  const filteredCheques = useMemo(() => {
    return cheques.filter(c => {
      const matchesSearch = c.party.toLowerCase().includes(search.toLowerCase()) ||
        c.chqNo.toLowerCase().includes(search.toLowerCase()) ||
        c.bank.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = statusFilter === 'All' || c.status.toLowerCase() === statusFilter.toLowerCase();

      let matchesDate = true;
      if (dateRange.start || dateRange.end) {
        const cDate = new Date(c.date).getTime();
        const start = dateRange.start ? new Date(dateRange.start).getTime() : 0;
        const end = dateRange.end ? new Date(dateRange.end).getTime() : Infinity;
        matchesDate = cDate >= start && cDate <= end;
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [cheques, search, statusFilter, dateRange]);

  const totals = useMemo(() => {
    return filteredCheques.reduce((acc, c) => ({
      amount: acc.amount + c.amount
    }), { amount: 0 });
  }, [filteredCheques]);

  const paginatedCheques = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredCheques.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredCheques, currentPage]);

  const handleSelectionChange = (id) => {
    setSelectedCheques(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleToggleAll = () => {
    if (selectedCheques.length === paginatedCheques.length) {
      setSelectedCheques([]);
    } else {
      setSelectedCheques(paginatedCheques.map(c => c.id));
    }
  };

  const handleExport = (format = 'csv') => {
    const targetCount = selectedCheques.length || filteredCheques.length;
    alert(`Generating ${format.toUpperCase()} export for ${targetCount} cheques...`);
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
        <span className="text-slate-900 dark:text-white">Cheque Register</span>
      </nav>

      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Cheque Register</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track issued and received physical cheques.</p>
        </div>
        <div className="flex items-center gap-4">
          <ExportOptions onExport={handleExport} />

          <Button variant='primary' className='shrink-0' onClick={() => setIsNewChqModalOpen(true)}>
            <span className="material-symbols-outlined text-lg mr-2 font-bold">add_card</span>
            Register Cheque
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
        placeholder="Search by Chq #, party or bank..."
      />

      <BulkActionBar
        selectedCount={selectedCheques.length}
        onClear={() => setSelectedCheques([])}
        actions={[
          { label: 'Export CSV', icon: 'download', onClick: () => handleExport('csv') },
          { label: 'Bulk Update Status', icon: 'sync', variant: 'secondary', onClick: () => console.log('Update', selectedCheques) },
          { label: 'Delete Selected', icon: 'delete', variant: 'danger', onClick: () => console.log('Delete', selectedCheques) },
        ]}
      />

      {/* Table Container */}
      <div className="flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden transition-colors duration-300">
        <ChequeRegisterTable
          cheques={paginatedCheques}
          selectedCheques={selectedCheques}
          onSelectionChange={handleSelectionChange}
          onToggleAll={handleToggleAll}
          totals={totals}
        />

        {/* Pagination Footer */}
        <Pagination
          currentPage={currentPage}
          totalItems={filteredCheques.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>
      <CreateChequeModal
        isOpen={isNewChqModalOpen}
        onClose={() => setIsNewChqModalOpen(false)}
        onAdd={handleAddCheque}
      />
    </div>
  );
};

export default Cheques;



