import React, { useState, useMemo } from 'react';
import Button from '../components/ui/Button';
import SalesFilters from '../components/sales/SalesFilters';
import PartiesTable from '../components/parties/PartiesTable';
import BulkActionBar from '../components/ui/BulkActionBar';
import Pagination from '../components/ui/Pagination';
import Dropdown from '../components/ui/Dropdown';
import Badge from '../components/ui/Badge';
import ExportOptions from '../components/ui/ExportOptions';

const PartiesOutstanding = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [search, setSearch] = useState('');

  const outstandingData = [
    { id: '1', party: 'Acme Corp', totalOrders: 12, totalPaid: 45000.00, pendingAmt: 15000.00, dueDays: 45 },
    { id: '2', party: 'Global Industries', totalOrders: 8, totalPaid: 20000.00, pendingAmt: 10000.00, dueDays: 30 },
    { id: '3', party: 'Wayne Ent.', totalOrders: 5, totalPaid: 15000.00, pendingAmt: 8500.50, dueDays: 15 },
    { id: '4', party: 'Cyberdyne Systems', totalOrders: 3, totalPaid: 5000.00, pendingAmt: 0.00, dueDays: 0 },
  ];

  const totalOutstanding = useMemo(() => {
    return outstandingData.reduce((acc, item) => acc + item.pendingAmt, 0);
  }, []);

  const filteredItems = useMemo(() => {
    return outstandingData.filter(item => {
      const matchesSearch = item.party.toLowerCase().includes(search.toLowerCase());
      return matchesSearch;
    });
  }, [search]);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredItems.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredItems, currentPage]);

  const columns = [
    { header: 'Party Name', key: 'party', bold: true },
    { header: 'Total Orders', key: 'totalOrders', align: 'center' },
    { header: 'Total Paid', key: 'totalPaid', align: 'right', price: true },
    { header: 'Pending Amt', key: 'pendingAmt', align: 'right', price: true, render: (item) => <span className="font-black text-rose-600">₹{item.pendingAmt.toLocaleString()}</span> },
    { header: 'Due Days', render: (item) => <Badge variant={item.dueDays > 30 ? 'overdue' : item.dueDays > 0 ? 'pending' : 'paid'}>{item.dueDays} Days</Badge> },
    { 
      header: 'Action', 
      align: 'right',
      render: (item) => (
        <Dropdown
          trigger={<button className="material-symbols-outlined text-slate-400 hover:text-slate-600 transition-colors">more_vert</button>}
          items={[
            { label: 'Send Reminder', icon: 'notifications' },
            { label: 'View Invoices', icon: 'description' },
            { label: 'Record Payment', icon: 'payments' },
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
        <span className="text-slate-900 dark:text-white">Outstanding</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Outstanding Payments</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track and manage overdue balances from your parties.</p>
        </div>
        <div className="flex items-center gap-4">
          <ExportOptions onExport={(type) => console.log(`Exporting Outstanding as ${type}`)} />
          <Button variant='primary'>
            <span className="material-symbols-outlined text-lg mr-2 font-bold">mail</span>
            Bulk Reminders
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-rose-100 dark:border-rose-900/20 shadow-sm flex items-center justify-between group hover:shadow-md transition-all border-l-4 border-l-rose-500">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Outstanding</p>
            <h2 className="text-3xl font-black text-rose-600 tracking-tight">
              ₹{totalOutstanding.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </h2>
          </div>
          <div className="size-12 rounded-xl bg-rose-50 dark:bg-rose-900/20 flex items-center justify-center text-rose-500 group-hover:scale-110 transition-transform">
            <span className="material-symbols-outlined text-2xl font-bold">account_balance_wallet</span>
          </div>
        </div>
      </div>

      <SalesFilters
        search={search}
        onSearchChange={setSearch}
        onReset={() => { setSearch(''); }}
        placeholder="Search outstanding by party name..."
      />

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <PartiesTable
          columns={columns}
          data={paginatedItems}
          selectable={false}
          emptyStateTitle="All Clear!"
          emptyStateDescription="No outstanding payments detected at this time."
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

export default PartiesOutstanding;
