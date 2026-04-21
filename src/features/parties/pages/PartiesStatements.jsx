import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Button from '../../../components/ui/Button';
import SalesFilters from '../../../components/sales/SalesFilters';
import Select from '../../../components/ui/Select';
import ExportOptions from '../../../components/ui/ExportOptions';
import FeatureGate from '../../../components/FeatureGate';
import { FEATURE_KEYS } from '../../../constants/plans';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import { fetchLedger } from '../../../store/slices/ledgerSlice';
import { fetchCustomers } from '../../../store/slices/customerSlice';
import { fetchSuppliers } from '../../../store/slices/supplierSlice';

const PartiesStatements = () => {
  const dispatch = useDispatch();
  const activeCompany = useSelector(selectActiveCompany);
  const { entries: ledgerEntries = [], loading } = useSelector(state => state.ledger);
  const { items: customers = [] } = useSelector(state => state.customer);
  const { items: suppliers = [] } = useSelector(state => state.supplier);

  const [searchParams] = useSearchParams();
  const initialPartyId = searchParams.get('partyId') || 'All';

  const [search, setSearch] = useState('');
  const [partyFilter, setPartyFilter] = useState(initialPartyId);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const activeCompanyId = activeCompany?._id || activeCompany?.id;

  useEffect(() => {
    if (activeCompanyId && activeCompanyId !== 'default') {
      dispatch(fetchLedger({
        companyId: activeCompanyId,
        search,
        partyId: partyFilter === 'All' ? '' : partyFilter,
        startDate: dateRange.start || '',
        endDate: dateRange.end || ''
      }));
      dispatch(fetchCustomers({ page: 1, limit: 100, companyId: activeCompanyId }));
      dispatch(fetchSuppliers({ page: 1, limit: 100, companyId: activeCompanyId }));
    }
  }, [dispatch, activeCompanyId, search, partyFilter, dateRange]);

  const allParties = useMemo(() => {
    const combined = [...customers, ...suppliers];
    const partyMap = new Map();
    combined.forEach(p => partyMap.set(p.id, p));
    return [{ id: 'All', name: 'All Parties' }, ...Array.from(partyMap.values())];
  }, [customers, suppliers]);

  const groupedStatements = useMemo(() => {
    const groups = {};

    // Sort chronological to compute running balance from 0
    const sortedEntries = [...ledgerEntries].sort((a, b) => {
      if (a.date === b.date) {
        return a.id - b.id; // Fallback to id to maintain insertion order
      }
      return new Date(a.date) - new Date(b.date);
    });

    sortedEntries.forEach((entry) => {
      const pid = entry.party_id;
      if (!groups[pid]) {
        groups[pid] = {
          partyId: pid,
          partyName: entry.party_name,
          openingBalance: 0,
          totalDebit: 0,
          totalCredit: 0,
          transactions: [],
          runningBalance: 0
        };
      }

      const debit = parseFloat(entry.debit) || 0;
      const credit = parseFloat(entry.credit) || 0;

      groups[pid].totalDebit += debit;
      groups[pid].totalCredit += credit;

      groups[pid].runningBalance += (debit - credit);

      const balStr = groups[pid].runningBalance >= 0
        ? `₹${Math.abs(groups[pid].runningBalance).toFixed(2)} Dr`
        : `₹${Math.abs(groups[pid].runningBalance).toFixed(2)} Cr`;

      groups[pid].transactions.push({
        ...entry,
        formattedDebit: debit > 0 ? debit.toFixed(2) : '',
        formattedCredit: credit > 0 ? credit.toFixed(2) : '',
        balanceStr: balStr
      });
    });

    return Object.values(groups);
  }, [ledgerEntries]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        <span>Parties</span>
        <span className="material-symbols-outlined text-xs">chevron_right</span>
        <span className="text-slate-900 dark:text-white">Statements</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Statements</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage statements.</p>
        </div>
        <div className="flex items-center gap-4">
          <FeatureGate feature={FEATURE_KEYS.DATA_EXPORT_IMPORT} mode="lock">
            <ExportOptions onExport={(type) => console.log(`Exporting Statements as ${type}`)} />
          </FeatureGate>
          <FeatureGate feature={FEATURE_KEYS.DATA_EXPORT_IMPORT} mode="lock">
            <Button variant='primary'>
              <span className="material-symbols-outlined text-lg mr-2 font-bold">picture_as_pdf</span>
              Bulk Export
            </Button>
          </FeatureGate>
        </div>
      </div>

      <SalesFilters
        search={search}
        onSearchChange={setSearch}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onReset={() => { setSearch(''); setPartyFilter('All'); setDateRange({ start: '', end: '' }); }}
        placeholder="Search statements by reference..."
      >
        <div className="min-w-[200px]">
          <Select
            value={partyFilter}
            onChange={(e) => setPartyFilter(e.target.value)}
            options={allParties.map(p => ({ label: p.name, value: p.id }))}
            className="h-10 border border-slate-200 dark:border-slate-700 font-bold"
          />
        </div>
      </SalesFilters>

      {loading ? (
        <div className="text-center py-10 text-slate-500 font-bold">Loading statements...</div>
      ) : groupedStatements.length === 0 ? (
        <div className="text-center py-10 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 font-bold">
          No statements found for the selected criteria.
        </div>
      ) : (
        <div className="space-y-8">
          {groupedStatements.map((group) => {
            const closingBalLabel = group.runningBalance >= 0
              ? `₹${Math.abs(group.runningBalance).toFixed(2)} Dr`
              : `₹${Math.abs(group.runningBalance).toFixed(2)} Cr`;

            return (
              <div key={group.partyId} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden mb-6">

                {/* Statement Header */}
                <div className="p-6 text-center border-b border-slate-200 dark:border-slate-700">
                  <h2 className="text-xl font-black text-slate-400 uppercase tracking-widest">{group.partyName}</h2>
                  <p className="text-sm font-medium text-slate-400 mt-1">
                    Ledger Statement {dateRange.start || dateRange.end ? `(${dateRange.start || '...'} to ${dateRange.end || '...'})` : ''}
                  </p>
                </div>

                {/* Summary Cards */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                  <div className="bg-slate-400/30 p-4 rounded-lg">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Opening Balance</p>
                    <p className="text-lg font-black text-slate-500">₹0.00 Dr</p>
                  </div>
                  <div className="bg-slate-400/30 p-4 rounded-lg">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Total Debit</p>
                    <p className="text-lg font-black text-rose-600">₹{group.totalDebit.toFixed(2)}</p>
                  </div>
                  <div className="bg-slate-400/30 p-4 rounded-lg">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Total Credit</p>
                    <p className="text-lg font-black text-emerald-600">₹{group.totalCredit.toFixed(2)}</p>
                  </div>
                  <div className="bg-blue-100 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 p-4 rounded-lg">
                    <p className="text-[10px] text-blue-500 font-bold uppercase tracking-widest">Closing Balance</p>
                    <p className="text-lg font-black text-rose-500">{closingBalLabel}</p>
                  </div>
                </div>

                {/* Table */}
                <Table>
                  <THead>
                    <TR className="bg-slate-900 text-white border-none">
                      <TH className="text-slate-300">Date</TH>
                      <TH className="text-slate-300">Type</TH>
                      <TH className="text-slate-300">Ref No.</TH>
                      <TH className="text-right text-slate-300">Debit (Dr)</TH>
                      <TH className="text-right text-slate-300">Credit (Cr)</TH>
                      <TH className="text-right text-slate-300">Balance</TH>
                    </TR>
                  </THead>
                  <TBody>
                    {group.transactions.map((t, idx) => (
                      <TR key={idx} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <TD className="text-xs font-semibold text-slate-500">
                          {new Date(t.date).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-')}
                        </TD>
                        <TD className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t.voucher_type}</TD>
                        <TD className="text-xs font-semibold text-slate-400">{t.voucher_number}</TD>
                        <TD className="text-right font-black text-rose-600">{t.formattedDebit}</TD>
                        <TD className="text-right font-black text-emerald-600">{t.formattedCredit}</TD>
                        <TD className="text-right font-black text-rose-600">{t.balanceStr}</TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PartiesStatements;



