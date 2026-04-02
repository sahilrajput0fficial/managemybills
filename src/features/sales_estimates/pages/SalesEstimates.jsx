import { useDispatch, useSelector } from 'react-redux';
import React, { useState, useMemo } from 'react';
import { fetchSalesEstimates } from '../../../store/slices/salesEstimateSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import Button from '../../../components/ui/Button';
import SalesFilters from '../../../components/sales/SalesFilters';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Badge from '../../../components/ui/Badge';
import Dropdown from '../../../components/ui/Dropdown';
import Checkbox from '../../../components/ui/Checkbox';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';
import CreateEstimate from './CreateEstimate';
import ExportOptions from '../../../components/ui/ExportOptions';
import Skeleton from '../../../components/ui/Skeleton';

const SalesEstimates = () => {
  const dispatch = useDispatch();
  const { estimates = [], loading, error, pagination } = useSelector(state => state.salesEstimates);
  const activeCompany = useSelector(selectActiveCompany);

  const [isCreating, setIsCreating] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const itemsPerPage = 10;

  React.useEffect(() => {
    if (activeCompany?.id || activeCompany?._id) {
      dispatch(fetchSalesEstimates({
        page: currentPage,
        limit: itemsPerPage,
        search,
        status: statusFilter !== 'All' ? statusFilter : undefined,
        startDate: dateRange.start,
        endDate: dateRange.end,
        companyId: activeCompany.id || activeCompany._id
      }));
    }
  }, [dispatch, activeCompany, currentPage, search, statusFilter, dateRange]);

  const filteredEstimates = useMemo(() => estimates, [estimates]);

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setDateRange({ start: '', end: '' });
    setCurrentPage(1);
  };

  const paginatedEstimates = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredEstimates.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredEstimates, currentPage]);

  const totals = useMemo(() => {
    return filteredEstimates.reduce((acc, est) => ({
      amount: acc.amount + est.amount,
      tdsAmt: acc.tdsAmt + est.tdsAmt,
      balanceDue: acc.balanceDue + est.balanceDue
    }), { amount: 0, tdsAmt: 0, balanceDue: 0 });
  }, [filteredEstimates]);

  const handleSelection = (id) => {
    setSelectedItems(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const handleSelectAll = () => {
    if (selectedItems.length === filteredEstimates.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredEstimates.map(p => p.id));
    }
  };

  const getActionItems = (estimate) => [
    { label: 'View Details', icon: 'visibility', onClick: () => console.log('View', estimate) },
    { label: 'Convert to Invoice', icon: 'description', onClick: () => console.log('Convert', estimate) },
    { label: 'Send Email', icon: 'mail', onClick: () => console.log('Send', estimate) },
    { label: 'Print PDF', icon: 'picture_as_pdf', onClick: () => console.log('Print', estimate) },
    { label: 'Delete', icon: 'delete', variant: 'danger', onClick: () => console.log('Delete', estimate) },
  ];

  const bulkActions = [
    { label: 'Bulk Print', icon: 'picture_as_pdf', onClick: () => console.log('Bulk Print', selectedItems) },
    { label: 'Bulk Delete', icon: 'delete', variant: 'danger', onClick: () => console.log('Bulk Delete', selectedItems) },
  ];

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(value);
  };

  if (isCreating) {
    const lastEstNum = estimates.length > 0 ? estimates.reduce((max, est) => {
      const num = parseInt(est.estimate_number?.split('-')?.pop()) || 0;
      return Math.max(max, num);
    }, 0) : 0;
    const nextEstId = `EST-${(lastEstNum + 1).toString().padStart(4, '0')}`;

    return (
      <CreateEstimate
        onCancel={() => setIsCreating(false)}
        onSave={(data) => {
          dispatch(fetchSalesEstimates({
            page: 1,
            limit: itemsPerPage,
            companyId: activeCompany.id || activeCompany._id
          }));
          setIsCreating(false);
        }}
        initialEstimateNumber={nextEstId}
      />
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
            <span>Sales</span>
            <span className="material-symbols-outlined text-xs">chevron_right</span>
            <span className="text-slate-900 dark:text-white">Estimates</span>
          </nav>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Quotations & Estimates</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{pagination?.total || 0} Estimates found</p>
        </div>
        <div className="flex items-center gap-2">
          <ExportOptions onExport={(type) => alert(`Exporting Estimates as ${type}...`)} />
          <Button variant="primary" className="h-9 px-4 shadow-md shadow-primary/10" onClick={() => setIsCreating(true)}>
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold">add_circle</span>
            New Estimate
          </Button>
        </div>
      </div>

      <SalesFilters
        search={search}
        onSearchChange={setSearch}
        status={statusFilter}
        onStatusChange={setStatusFilter}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onReset={handleResetFilters}
        statuses={['All', 'Draft', 'Sent', 'Accepted', 'Expired', 'Declined']}
        placeholder="Search estimates by number or customer..."
      />

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <Table>
          <THead className="bg-slate-50/50 dark:bg-slate-800/20">
            <TR className="border-b border-slate-100 dark:border-slate-800">
              <TH className="w-12"><Checkbox checked={selectedItems.length === filteredEstimates.length && filteredEstimates.length > 0} onChange={handleSelectAll} /></TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">Date</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">ESTIMATE #</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">Party Name</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Features</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Amount</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">TDS AMT</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Balance Due</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Status</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <TR key={i}>
                  <TD><Skeleton className="h-4 w-4" /></TD>
                  <TD><Skeleton className="h-4 w-20" /></TD>
                  <TD><Skeleton className="h-4 w-24" /></TD>
                  <TD><Skeleton className="h-4 w-32" /></TD>
                  <TD><Skeleton className="h-4 w-8 mx-auto" /></TD>
                  <TD><Skeleton className="h-4 w-24 ml-auto" /></TD>
                  <TD><Skeleton className="h-4 w-16 ml-auto" /></TD>
                  <TD><Skeleton className="h-4 w-24 ml-auto" /></TD>
                  <TD><Skeleton className="h-6 w-20 mx-auto" /></TD>
                  <TD><Skeleton className="h-8 w-8 ml-auto" /></TD>
                </TR>
              ))
            ) : estimates.length === 0 ? (
              <TR>
                <TD colSpan={10} className="py-10 text-center text-slate-400 font-medium">No sales estimates found</TD>
              </TR>
            ) : estimates.map(est => (
              <TR
                key={est.id}
                className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all ${est.status === 'declined' ? 'opacity-60' : ''
                  }`}
              >
                <TD className="w-12"><Checkbox checked={selectedItems.includes(est.id)} onChange={() => handleSelection(est.id)} /></TD>
                <TD className="text-xs font-semibold text-slate-500">{new Date(est.date).toLocaleDateString()}</TD>
                <TD className={`py-4 font-bold text-sm ${est.status === 'declined' ? 'text-slate-400 line-through' : 'text-primary'}`}>{est.estimate_number}</TD>
                <TD className="py-4 font-bold text-slate-900 dark:text-slate-100 text-sm">{est.customer_name}</TD>
                <TD className="text-center">
                  <div className="flex justify-center gap-1">
                    {est.expiry_date && <span className="size-2 rounded-full bg-amber-500" title="Has Expiry Date"></span>}
                  </div>
                </TD>
                <TD className="text-right font-black text-slate-900 dark:text-white text-sm">{formatCurrency(est.grand_total)}</TD>
                <TD className="text-right text-xs font-bold text-slate-400 italic">{formatCurrency(0)}</TD>
                <TD className="text-right font-black text-primary text-sm">{formatCurrency(est.grand_total)}</TD>
                <TD className="text-center">
                  <Badge variant={est.status}>
                    {est.status.charAt(0).toUpperCase() + est.status.slice(1)}
                  </Badge>
                </TD>
                <TD className="text-right">
                  <Dropdown
                    trigger={
                      <button className="size-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-all">
                        <span className="material-symbols-outlined text-[18px]">more_vert</span>
                      </button>
                    }
                    items={getActionItems(est)}
                  />
                </TD>
              </TR>
            ))}
            {/* Total Row */}
            {filteredEstimates.length > 0 && (
              <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-black border-t-2 border-slate-200 dark:border-slate-700 text-sm text-right">
                <TD className="px-6 py-4 text-left" colSpan={5}>Total</TD>
                <TD className="px-6 py-2 py-4 text-slate-900 dark:text-white">{formatCurrency(totals.amount)}</TD>
                <TD className="px-6 py-2 py-4 text-slate-400 italic">{formatCurrency(totals.tdsAmt)}</TD>
                <TD className="px-6 py-2 py-4 text-primary">{formatCurrency(totals.balanceDue)}</TD>
                <TD className="px-6 py-4 text-left" colSpan={2}></TD>
              </TR>
            )}
          </TBody>
        </Table>
        <Pagination
          currentPage={currentPage}
          totalItems={pagination?.total || 0}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>

      <BulkActionBar
        selectedCount={selectedItems.length}
        onClear={() => setSelectedItems([])}
        actions={bulkActions}
      />
    </div>
  );
};

export default SalesEstimates;



