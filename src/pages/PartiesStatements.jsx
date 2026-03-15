import React, { useState, useMemo } from 'react';
import Button from '../components/ui/Button';
import SalesFilters from '../components/sales/SalesFilters';
import PartiesTable from '../components/parties/PartiesTable';
import BulkActionBar from '../components/ui/BulkActionBar';
import Pagination from '../components/ui/Pagination';
import Dropdown from '../components/ui/Dropdown';
import Select from '../components/ui/Select';
import ExportOptions from '../components/ui/ExportOptions';

const PartiesStatements = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [search, setSearch] = useState('');
  const [partyFilter, setPartyFilter] = useState('All');

  const statementData = [
    { id: '1', date: 'Oct 01 - Oct 31, 2023', party: 'Acme Corp', mobile: '9876543210', opening: 10000.00, sales: 50000.00, payments: 45000.00, closing: 15000.00 },
    { id: '2', date: 'Oct 01 - Oct 31, 2023', party: 'Global Industries', mobile: '9876543211', opening: 5000.00, sales: 25000.00, payments: 20000.00, closing: 10000.00 },
    { id: '3', date: 'Oct 01 - Oct 31, 2023', party: 'Stark Ventures', mobile: '9876543212', opening: 0, sales: 15000.00, payments: 15000.00, closing: 0 },
  ];

  const uniqueParties = useMemo(() => {
    const parties = Array.from(new Set(statementData.map(item => item.party)));
    return ['All', ...parties];
  }, []);

  const filteredItems = useMemo(() => {
    return statementData.filter(item => {
      const matchesSearch = item.party.toLowerCase().includes(search.toLowerCase()) ||
        item.mobile.includes(search);
      const matchesParty = partyFilter === 'All' || item.party === partyFilter;
      return matchesSearch && matchesParty;
    });
  }, [search, partyFilter]);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredItems.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredItems, currentPage]);

  const columns = [
    { header: 'Period', key: 'date' },
    { header: 'Party Name', key: 'party', bold: true },
    { header: 'Mobile', key: 'mobile' },
    { header: 'Opening', key: 'opening', align: 'right', price: true },
    { header: 'Sales/Purchase', key: 'sales', align: 'right', price: true },
    { header: 'Payments', key: 'payments', align: 'right', price: true },
    { header: 'Closing', key: 'closing', align: 'right', price: true },
    { 
      header: 'Action', 
      align: 'right',
      render: (item) => (
        <Dropdown
          trigger={<button className="material-symbols-outlined text-slate-400 hover:text-slate-600 transition-colors">more_vert</button>}
          items={[
            { label: 'View Statement', icon: 'visibility' },
            { label: 'Download PDF', icon: 'picture_as_pdf' },
            { label: 'Send Email', icon: 'mail' },
          ]}
        />
      )
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        <span>Parties</span>
        <span className="material-symbols-outlined text-xs">chevron_right</span>
        <span className="text-slate-900 dark:text-white">Statements</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Account Statements</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Generate and view periodic statements for your parties.</p>
        </div>
        <div className="flex items-center gap-4">
          <ExportOptions onExport={(type) => console.log(`Exporting Statements as ${type}`)} />
          <Button variant='primary'>
            <span className="material-symbols-outlined text-lg mr-2 font-bold">picture_as_pdf</span>
            Bulk Export
          </Button>
        </div>
      </div>

      <SalesFilters
        search={search}
        onSearchChange={setSearch}
        onReset={() => { setSearch(''); setPartyFilter('All'); }}
        placeholder="Search statements by party name or mobile..."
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
          emptyStateTitle="No Statements Found"
          emptyStateDescription="Statements will be generated based on your transaction history."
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

export default PartiesStatements;
