import React, { useState, useMemo } from 'react';
import Button from '../../../components/ui/Button';
import SalesFilters from "../../../components/sales/SalesFilters.jsx"
import PartiesTable from '../../../features/parties/components/PartiesTable';
import Pagination from '../../../components/ui/Pagination';
import Select from '../../../components/ui/Select';
import ExportOptions from '../../../components/ui/ExportOptions';

const PurchaseVendorLedger = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [search, setSearch] = useState('');
  const [vendorFilter, setVendorFilter] = useState('All');

  const ledgerEntries = [
    { id: '1', date: 'Oct 12, 2023', type: 'Bill', number: 'BILL-2023-001', party: 'Wholesale Depot', debit: 12000.00, credit: 0, balance: 12000.00 },
    { id: '2', date: 'Oct 13, 2023', type: 'Payment', number: 'PAY-OUT-001', party: 'Wholesale Depot', debit: 0, credit: 12000.00, balance: 0 },
    { id: '3', date: 'Sep 15, 2023', type: 'Bill', number: 'BILL-2023-002', party: 'Global Logistics', debit: 45500.00, credit: 0, balance: 45500.00 },
    { id: '4', date: 'Oct 20, 2023', type: 'Return', number: 'DN-2023-001', party: 'Tech Spares Ltd', debit: 0, credit: 5000.00, balance: 16000.00 },
    { id: '5', date: 'Oct 22, 2023', type: 'Expense', number: 'EXP-101', party: 'Metro Hardware', debit: 2500.00, credit: 0, balance: 2500.00 },
  ];

  const uniqueVendors = useMemo(() => {
    const vendors = Array.from(new Set(ledgerEntries.map(item => item.party)));
    return ['All', ...vendors];
  }, []);

  const filteredItems = useMemo(() => {
    return ledgerEntries.filter(item => {
      const matchesSearch = item.party.toLowerCase().includes(search.toLowerCase()) ||
        item.number.toLowerCase().includes(search.toLowerCase());
      const matchesVendor = vendorFilter === 'All' || item.party === vendorFilter;
      return matchesSearch && matchesVendor;
    });
  }, [search, vendorFilter]);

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
        <span>Purchases</span>
        <span className="material-symbols-outlined text-xs">chevron_right</span>
        <span className="text-slate-900 dark:text-white">Vendor Ledger</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Vendor Ledger</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Detailed transaction history for all vendors.</p>
        </div>
        <div className="flex items-center gap-4">
          <ExportOptions onExport={(type) => console.log(`Exporting Ledger as ${type}`)} />
          <Button variant="primary" className="shadow-sm">
            <span className="material-symbols-outlined text-lg mr-2">print</span>
            Print All
          </Button>
        </div>
      </div>

      <SalesFilters
        search={search}
        onSearchChange={setSearch}
        onReset={() => { setSearch(''); setVendorFilter('All'); }}
        placeholder="Search by vendor name or reference number..."
      >
        <div className="min-w-[200px]">
          <Select 
            value={vendorFilter}
            onChange={(e) => setVendorFilter(e.target.value)}
            options={uniqueVendors.map(v => ({ label: v === 'All' ? 'Filter by Vendor' : v, value: v }))}
            className="h-10 border border-slate-200 dark:border-slate-700 font-bold"
          />
        </div>
      </SalesFilters>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden transition-colors duration-300">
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

export default PurchaseVendorLedger;



