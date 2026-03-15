import React, { useState, useMemo } from 'react';
import Button from '../components/ui/Button';
import SalesFilters from '../components/sales/SalesFilters';
import PartiesTable from '../components/parties/PartiesTable';
import BulkActionBar from '../components/ui/BulkActionBar';
import Pagination from '../components/ui/Pagination';
import Dropdown from '../components/ui/Dropdown';
import Select from '../components/ui/Select';
import ExportOptions from '../components/ui/ExportOptions';

const PartiesLedger = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [search, setSearch] = useState('');
  const [partyFilter, setPartyFilter] = useState('All');

  const ledgerEntries = [
    { id: '1', date: 'Oct 12, 2023', type: 'Invoice', number: 'INV-2023-001', party: 'Acme Corp', debit: 1200.00, credit: 0, balance: 1200.00 },
    { id: '2', date: 'Oct 13, 2023', type: 'Payment', number: 'PAY-2023-001', party: 'Acme Corp', debit: 0, credit: 1200.00, balance: 0 },
    { id: '3', date: 'Sep 15, 2023', type: 'Invoice', number: 'INV-2023-002', party: 'Global Industries', debit: 4550.00, credit: 0, balance: 4550.00 },
    { id: '4', date: 'Oct 20, 2023', type: 'Return', number: 'RET-2023-001', party: 'Wayne Ent.', debit: 0, credit: 500.00, balance: 1600.00 },
    { id: '5', date: 'Oct 22, 2023', type: 'Expense', number: 'EXP-101', party: 'Metro Hardware', debit: 250.00, credit: 0, balance: 250.00 },
  ];

  const uniqueParties = useMemo(() => {
    const parties = Array.from(new Set(ledgerEntries.map(item => item.party)));
    return ['All', ...parties];
  }, []);

  const filteredItems = useMemo(() => {
    return ledgerEntries.filter(item => {
      const matchesSearch = item.party.toLowerCase().includes(search.toLowerCase()) ||
        item.number.toLowerCase().includes(search.toLowerCase());
      const matchesParty = partyFilter === 'All' || item.party === partyFilter;
      return matchesSearch && matchesParty;
    });
  }, [search, partyFilter]);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredItems.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredItems, currentPage]);

  const columns = [
    { header: 'Date', key: 'date' },
    { header: 'Voucher Type', render: (item) => <span className="text-[10px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded uppercase">{item.type}</span> },
    { header: 'Ref No.', key: 'number', bold: true },
    { header: 'Debit (₹)', key: 'debit', align: 'right', price: true },
    { header: 'Credit (₹)', key: 'credit', align: 'right', price: true },
    { header: 'Balance (₹)', key: 'balance', align: 'right', price: true },
  ];

  const totals = useMemo(() => {
    return filteredItems.reduce((acc, item) => ({
      debit: acc.debit + item.debit,
      credit: acc.credit + item.credit,
      balance: acc.debit + item.debit - (acc.credit + item.credit)
    }), { debit: 0, credit: 0, balance: 0 });
  }, [filteredItems]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        <span>Parties</span>
        <span className="material-symbols-outlined text-xs">chevron_right</span>
        <span className="text-slate-900 dark:text-white">Ledger</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Party Ledger</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Detailed transaction history for all parties.</p>
        </div>
        <div className="flex items-center gap-4">
          <ExportOptions onExport={(type) => console.log(`Exporting Ledger as ${type}`)} />
          <Button variant="primary" className="shadow-sm bg-primary dark:bg-slate-800">
            <span className="material-symbols-outlined text-lg text-slate-400 mr-2">print</span>
            Print All
          </Button>
        </div>
      </div>

      <SalesFilters
        search={search}
        onSearchChange={setSearch}
        onReset={() => { setSearch(''); setPartyFilter('All'); }}
        placeholder="Search by party name or reference number..."
      >
        <div className="min-w-[200px]">
          <Select 
            value={partyFilter}
            onChange={(e) => setPartyFilter(e.target.value)}
            options={uniqueParties.map(p => ({ label: p === 'All' ? 'Filter by Party' : p, value: p }))}
            className="h-10 border border-slate-200 dark:border-slate-700 font-bold"
          />
        </div>
      </SalesFilters>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <PartiesTable
          columns={columns}
          data={paginatedItems}
          selectable={false}
          emptyStateTitle="No Ledger Entries"
          emptyStateDescription="Transactions will appear here once recorded."
          totals={totals}
        />
        <Pagination
          currentPage={currentPage}
          totalItems={filteredItems.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
};

export default PartiesLedger;
