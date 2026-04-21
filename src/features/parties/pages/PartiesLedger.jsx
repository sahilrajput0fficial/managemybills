import React, { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Button from '../../../components/ui/Button';
import SalesFilters from '../../../components/sales/SalesFilters';
import PartiesTable from '../../../features/parties/components/PartiesTable';
import Pagination from '../../../components/ui/Pagination';
import Select from '../../../components/ui/Select';
import ExportOptions from '../../../components/ui/ExportOptions';
import FeatureGate from '../../../components/FeatureGate';
import { FEATURE_KEYS } from '../../../constants/plans';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import { fetchLedger } from '../../../store/slices/ledgerSlice';
import { fetchCustomers } from '../../../store/slices/customerSlice';
import { fetchSuppliers } from '../../../store/slices/supplierSlice';

const PartiesLedger = () => {
  const dispatch = useDispatch();
  const activeCompany = useSelector(selectActiveCompany);
  const { entries: ledgerEntries = [], loading } = useSelector(state => state.ledger);
  const { items: customers = [] } = useSelector(state => state.customer);
  const { items: suppliers = [] } = useSelector(state => state.supplier);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [search, setSearch] = useState('');
  const [partyFilter, setPartyFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  const activeCompanyId = activeCompany?._id || activeCompany?.id;

  useEffect(() => {
    if (activeCompanyId && activeCompanyId !== 'default') {
      dispatch(fetchLedger({
        companyId: activeCompanyId,
        search,
        partyId: partyFilter,
        partyType: typeFilter
      }));
      dispatch(fetchCustomers({ page: 1, limit: 100, companyId: activeCompanyId }));
      dispatch(fetchSuppliers({ page: 1, limit: 100, companyId: activeCompanyId }));
    }
  }, [dispatch, activeCompanyId, search, partyFilter, typeFilter]);

  const allParties = useMemo(() => {
    const combined = [...customers, ...suppliers];
    // Use a Map to deduplicate by ID just in case
    const partyMap = new Map();
    combined.forEach(p => partyMap.set(p.id, p));
    return [{ id: 'All', name: 'All Parties' }, ...Array.from(partyMap.values())];
  }, [customers, suppliers]);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return ledgerEntries.slice(startIndex, startIndex + itemsPerPage);
  }, [ledgerEntries, currentPage]);

  const columns = [
    {
      header: 'Date',
      render: (item) => new Date(item.date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    },
    {
      header: 'Voucher Type',
      render: (item) => (
        <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${item.voucher_type === 'Invoice' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
          item.voucher_type === 'Purchase' ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' :
            item.voucher_type === 'Payment' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
              'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400'
          }`}>
          {item.voucher_type}
        </span>
      )
    },
    { header: 'Ref No.', key: 'voucher_number', bold: true },
    {
      header: 'Party',
      render: (item) => (
        <div className="flex flex-col">
          <span className="font-bold text-slate-900 dark:text-white">{item.party_name}</span>
          <span className="text-[10px] text-slate-400 uppercase tracking-tighter">{item.party_type}</span>
        </div>
      )
    },
    {
      header: 'Debit (₹)', render: (item) => (
        <span className="text-rose-600 dark:text-rose-400 font-bold">{item.debit}</span>
      ), key: 'debit', align: 'right', price: true
    },
    {
      header: 'Credit (₹)', render: (item) => (
        <span className="text-emerald-600 dark:text-emerald-400 font-bold">{item.credit}</span>
      ), key: 'credit', align: 'right', price: true
    },
    { header: 'Balance (₹)', key: 'balance', align: 'right', price: true },
  ];

  const tableTotals = useMemo(() => {
    return ledgerEntries.reduce((acc, item) => ({
      debit: acc.debit + (parseFloat(item.debit) || 0),
      credit: acc.credit + (parseFloat(item.credit) || 0),
      balance: acc.balance + ((parseFloat(item.debit) || 0) - (parseFloat(item.credit) || 0))
    }), { debit: 0, credit: 0, balance: 0 });
  }, [ledgerEntries]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        <span className="hover:text-primary transition-colors cursor-pointer">Parties</span>
        <span className="material-symbols-outlined text-xs">chevron_right</span>
        <span className="text-slate-900 dark:text-white">Ledger</span>
      </nav>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Party Ledger</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md">Track all transactions, invoices, and payments for your customers and suppliers in one place.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <FeatureGate feature={FEATURE_KEYS.DATA_EXPORT_IMPORT} mode="lock">
            <ExportOptions onExport={(type) => console.log(`Exporting Ledger as ${type}`)} />
          </FeatureGate>
          <FeatureGate feature={FEATURE_KEYS.DATA_EXPORT_IMPORT} mode="lock">
            <Button variant="outline" className="h-11 px-6 font-bold border-2">
              <span className="material-symbols-outlined text-lg mr-2 font-black">print</span>
              Print All
            </Button>
          </FeatureGate>
          <Button variant="primary" className="h-11 px-6 font-bold shadow-lg shadow-primary/20 bg-primary">
            <span className="material-symbols-outlined text-lg mr-2 font-black">add</span>
            New Entry
          </Button>
        </div>
      </div>

      <SalesFilters
        search={search}
        onSearchChange={setSearch}
        onReset={() => { setSearch(''); setPartyFilter('All'); setTypeFilter('All'); }}
        placeholder="Search by party name or reference number..."
      >
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="flex-1 lg:min-w-[180px]">
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              options={[
                { label: 'All Types', value: 'All' },
                { label: 'Customers Only', value: 'Customer' },
                { label: 'Suppliers Only', value: 'Supplier' },
              ]}
              className="h-11 border-2 border-slate-200 dark:border-slate-700 font-bold"
            />
          </div>
          <div className="flex-1 lg:min-w-[220px]">
            <Select
              value={partyFilter}
              onChange={(e) => setPartyFilter(e.target.value)}
              options={allParties.map(p => ({ label: p.name, value: p.id }))}
              className="h-11 border-2 border-slate-200 dark:border-slate-700 font-bold"
            />
          </div>
        </div>
      </SalesFilters>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border-2 border-slate-100 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden transition-all duration-300 hover:border-primary/20">
        <div className="p-1">
          <PartiesTable
            columns={columns}
            data={paginatedItems}
            selectable={false}
            loading={loading}
            emptyStateTitle="No Ledger Entries Found"
            emptyStateDescription="Try adjusting your filters or search terms to find what you're looking for."
            totals={tableTotals}
          />
        </div>
        <div className="border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 px-4">
          <Pagination
            currentPage={currentPage}
            totalItems={ledgerEntries.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>
    </div>
  );
};

export default PartiesLedger;



