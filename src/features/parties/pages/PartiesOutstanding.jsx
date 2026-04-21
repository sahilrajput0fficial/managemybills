import React, { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchLedger } from '../../../store/slices/ledgerSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import Button from '../../../components/ui/Button';
import SalesFilters from '../../../components/sales/SalesFilters';
import PartiesTable from '../../../features/parties/components/PartiesTable';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';
import Dropdown from '../../../components/ui/Dropdown';
import Badge from '../../../components/ui/Badge';
import ExportOptions from '../../../components/ui/ExportOptions';
import FeatureGate from '../../../components/FeatureGate';
import { FEATURE_KEYS } from '../../../constants/plans';

const PartiesOutstanding = () => {
  const dispatch = useDispatch();
  const activeCompany = useSelector(selectActiveCompany);
  const { entries: ledgerEntries = [], loading } = useSelector(state => state.ledger);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [search, setSearch] = useState('');

  const activeCompanyId = activeCompany?._id || activeCompany?.id;

  useEffect(() => {
    if (activeCompanyId && activeCompanyId !== 'default') {
      dispatch(fetchLedger({ companyId: activeCompanyId, search: '' }));
    }
  }, [dispatch, activeCompanyId]);

  const outstandingData = useMemo(() => {
    const partyStats = {};

    // Sort transactions chronologically
    const sortedEntries = [...ledgerEntries].sort((a, b) => {
      if (a.date === b.date) return a.id - b.id;
      return new Date(a.date) - new Date(b.date);
    });

    sortedEntries.forEach(entry => {
      const pid = entry.party_id;
      if (!partyStats[pid]) {
        partyStats[pid] = {
          id: pid,
          party: entry.party_name || 'Unknown Party',
          totalOrders: 0,
          totalPaid: 0,
          pendingAmt: 0,
          dueDays: 0,
          oldestUnpaidDate: null
        };
      }

      if (entry.voucher_type === 'Invoice' || entry.voucher_type === 'Purchase') {
        partyStats[pid].totalOrders += 1;
      }
      if (entry.voucher_type === 'Payment') {
        partyStats[pid].totalPaid += (parseFloat(entry.credit) || 0) + (parseFloat(entry.debit) || 0);
      }

      const debit = parseFloat(entry.debit) || 0;
      const credit = parseFloat(entry.credit) || 0;
      partyStats[pid].pendingAmt += (debit - credit);

      if (partyStats[pid].pendingAmt > 0.01 && !partyStats[pid].oldestUnpaidDate) {
        partyStats[pid].oldestUnpaidDate = entry.date;
      } else if (partyStats[pid].pendingAmt <= 0.01) {
        partyStats[pid].oldestUnpaidDate = null;
      }
    });

    return Object.values(partyStats)
      .filter(stat => stat.pendingAmt > 0.01) // Only Dr balances for outstanding
      .map(stat => {
        let dueDays = 0;
        if (stat.oldestUnpaidDate) {
          const diffTime = new Date().getTime() - new Date(stat.oldestUnpaidDate).getTime();
          dueDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        }
        return {
          ...stat,
          dueDays
        };
      })
      .sort((a, b) => b.pendingAmt - a.pendingAmt);
  }, [ledgerEntries]);

  const totalOutstanding = useMemo(() => {
    return outstandingData.reduce((acc, item) => acc + item.pendingAmt, 0);
  }, [outstandingData]);

  const filteredItems = useMemo(() => {
    return outstandingData.filter(item => {
      const matchesSearch = item.party.toLowerCase().includes(search.toLowerCase());
      return matchesSearch;
    });
  }, [outstandingData, search]);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredItems.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredItems, currentPage]);

  const columns = [
    { header: 'Party Name', key: 'party', bold: true },
    { header: 'Total Orders', key: 'totalOrders', align: 'center' },
    { header: 'Total Paid', key: 'totalPaid', align: 'right', price: true },
    { header: 'Pending Amt', key: 'pendingAmt', align: 'right', price: true, render: (item) => <span className="font-black text-rose-600">₹{item.pendingAmt.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span> },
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
          <FeatureGate feature={FEATURE_KEYS.DATA_EXPORT_IMPORT} mode="lock">
            <ExportOptions onExport={(type) => console.log(`Exporting Outstanding as ${type}`)} />
          </FeatureGate>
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



