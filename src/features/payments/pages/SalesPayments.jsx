import React, { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import Dropdown from '../../../components/ui/Dropdown';
import Checkbox from '../../../components/ui/Checkbox';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import SalesFilters from '../../../components/sales/SalesFilters';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';
import RecordPaymentInModal from '../../../features/payments/components/RecordPaymentInModal';
import ExportOptions from '../../../components/ui/ExportOptions';
import EmptyState from '../../../components/ui/EmptyState';
import { fetchPayments } from '../../../store/slices/paymentSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';

const SalesPayments = () => {
  const dispatch = useDispatch();
  const { items, totalCount, loading } = useSelector(state => state.payments);
  const activeCompany = useSelector(selectActiveCompany);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const itemsPerPage = 10;

  useEffect(() => {
    if (activeCompany) {
      const companyId = activeCompany.id || activeCompany._id;
      if (companyId !== 'default') {
        dispatch(fetchPayments({ companyId, page: currentPage, limit: itemsPerPage, search, type: 'In' }));
      }
    }
  }, [dispatch, activeCompany, currentPage, search]);

  const totals = useMemo(() => {
    return items.reduce((acc, curr) => ({
      amount: acc.amount + parseFloat(curr.amount || 0),
      count: acc.count + 1
    }), { amount: 0, count: 0 });
  }, [items]);

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setDateRange({ start: '', end: '' });
    setCurrentPage(1);
  };

  const handleSelectAll = () => {
    if (selectedItems.length === items.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(items.map(i => i.id));
    }
  };

  const handleSelection = (id) => {
    setSelectedItems(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(value);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        <span>Sales</span>
        <span className="material-symbols-outlined text-xs">chevron_right</span>
        <span className="text-slate-900 dark:text-white">Payments In</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Payments In</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage and track your customer payments and receipts.</p>
        </div>
        <div className="flex items-center gap-4">
          <ExportOptions onExport={(type) => console.log(`Exporting Payments as ${type}`)} />
          <Button variant='primary' className='shrink-0'
            onClick={() => setIsPaymentModalOpen(true)}
          >
            <span className="material-symbols-outlined text-lg mr-2 font-bold">add_circle</span>
            Record Payment
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Received', value: totals.amount, icon: 'payments', color: 'emerald', trend: '+12.5%' },
          { label: 'Avg Payment', value: items.length > 0 ? (totals.amount / items.length) : 0, icon: 'analytics', color: 'indigo', trend: '+5%' },
          { label: 'Total Records', value: totalCount, icon: 'receipt_long', color: 'primary', trend: '+18', isValue: false },
          { label: 'Growth', value: '8.4%', icon: 'trending_up', color: 'emerald', trend: '+2.1%', isValue: false }
        ].map((kpi, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-all hover:shadow-md"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`size-10 rounded-lg bg-${kpi.color}-500/10 flex items-center justify-center`}>
                <span className={`material-symbols-outlined text-${kpi.color}-600 dark:text-${kpi.color}-400 text-xl`}>{kpi.icon}</span>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600`}>
                {kpi.trend}
              </span>
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wilder">{kpi.label}</p>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
              {kpi.isValue !== false ? formatCurrency(kpi.value) : kpi.value}
            </h3>
          </div>
        ))}
      </div>

      {/* Filters Area */}
      <SalesFilters
        search={search}
        onSearchChange={setSearch}
        status={statusFilter}
        onStatusChange={setStatusFilter}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onReset={handleResetFilters}
        statuses={['All', 'Received', 'Cancelled']}
        placeholder="Search payments by reference #, party name..."
      />

      <BulkActionBar
        selectedCount={selectedItems.length}
        onClear={() => setSelectedItems([])}
        actions={[{ label: 'Delete Selected', icon: 'delete', variant: 'danger' }]}
      />

      {/* Table Section */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden min-h-[400px]">
        <div className="overflow-x-auto relative">
          {loading ? (
            <div className="flex flex-col justify-center items-center w-full py-24 bg-white/50 dark:bg-slate-800/50 backdrop-blur-[2px] transition-all">
              <div className="size-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 animate-pulse">Syncing Payments...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="flex justify-center items-center w-full py-20">
              <EmptyState
                icon="payments"
                title="No Payments Found"
                description="Record your first customer payment to see it here."
                action={
                  <Button
                    variant="outline"
                    onClick={() => setIsPaymentModalOpen(true)}
                  >
                    Record Payment
                  </Button>
                }
              />
            </div>
          ) : (
            <Table className="border-none rounded-none w-full">
              <THead shadow={false}>
                <TR className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                  <TH className="w-12 px-6">
                    <Checkbox checked={selectedItems.length === items.length && items.length > 0} onChange={handleSelectAll} />
                  </TH>
                  <TH className="px-6 text-left whitespace-nowrap uppercase tracking-widest text-[10px] font-black text-slate-500 py-3">Status</TH>
                  <TH className="px-6 text-left whitespace-nowrap uppercase tracking-widest text-[10px] font-black text-slate-500 py-3">Receipt Info</TH>
                  <TH className="px-6 text-left whitespace-nowrap uppercase tracking-widest text-[10px] font-black text-slate-500 py-3">Party & Account</TH>
                  <TH className="px-6 text-right whitespace-nowrap uppercase tracking-widest text-[10px] font-black text-slate-500 py-3">Amount</TH>
                  <TH className="px-6 text-left whitespace-nowrap uppercase tracking-widest text-[10px] font-black text-slate-500 py-3">Method</TH>
                  <TH className="px-6 text-right whitespace-nowrap uppercase tracking-widest text-[10px] font-black text-slate-500 py-3 pr-8">Action</TH>
                </TR>
              </THead>
              <TBody>
                {items.map((payment) => {
                  const isSelected = selectedItems.includes(payment.id);
                  return (
                    <TR
                      key={payment.id}
                      className={`transition-colors border-b border-slate-100 dark:border-slate-800 last:border-0 ${isSelected ? 'bg-primary/5 dark:bg-primary/10' : ''}`}
                    >
                      <TD className="px-6 py-4">
                        <Checkbox checked={isSelected} onChange={() => handleSelection(payment.id)} />
                      </TD>
                      <TD className="px-6 py-4"><Badge variant="success">Received</Badge></TD>
                      <TD className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900 dark:text-white text-sm tracking-tight">{payment.reference_number}</span>
                          <span className="text-[10px] font-bold text-slate-400 mt-0.5">{formatDate(payment.date)}</span>
                        </div>
                      </TD>
                      <TD className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900 dark:text-white text-sm">{payment.party_name}</span>
                          <span className="text-[10px] font-bold text-slate-400 italic uppercase tracking-tighter">{payment.account_name || 'General Account'}</span>
                        </div>
                      </TD>
                      <TD className="px-6 py-4 text-right">
                        <div className="flex flex-col">
                          <span className="font-black text-emerald-600 dark:text-emerald-400">{formatCurrency(payment.amount)}</span>
                          {payment.invoice_number && (
                            <span className="text-[9px] font-black text-slate-400 mt-0.5 bg-slate-50 dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-100 dark:border-slate-800 inline-block self-end">Ref: {payment.invoice_number}</span>
                          )}
                        </div>
                      </TD>
                      <TD className="px-6 py-4">
                        <span className="text-[10px] font-black px-2 py-1 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 uppercase tracking-widest">
                          {payment.payment_method}
                        </span>
                      </TD>
                      <TD className="px-6 py-4 text-right pr-8">
                        <Dropdown
                          trigger={<button className="material-symbols-outlined text-slate-400 hover:text-slate-600 transition-colors">more_vert</button>}
                          items={[
                            { label: 'View Receipt', icon: 'visibility' },
                            { label: 'Edit Entry', icon: 'edit' },
                            { label: 'Print PDF', icon: 'print' },
                            { label: 'Delete', icon: 'delete', variant: 'danger' },
                          ]}
                        />
                      </TD>
                    </TR>
                  );
                })}
                {/* Standardized Total Row */}
                <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-black border-t-2 border-slate-200 dark:border-slate-700">
                  <TD className="px-6 py-4" colSpan={4}>TOTAL RECEIVED</TD>
                  <TD className="px-6 py-4 text-right text-emerald-600 dark:text-emerald-400 font-black text-lg">
                    {formatCurrency(totals.amount)}
                  </TD>
                  <TD className="px-6 py-4" colSpan={2}></TD>
                </TR>
              </TBody>
            </Table>
          )}
        </div>

        {!loading && items.length > 0 && (
          <div className="p-6 bg-slate-50/10 dark:bg-slate-900/10 border-t border-slate-100 dark:border-slate-800">
            <Pagination
              currentPage={currentPage}
              totalItems={totalCount}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

      <RecordPaymentInModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onSave={() => dispatch(fetchPayments({ companyId: activeCompany.id || activeCompany._id, page: currentPage, limit: itemsPerPage, search }))}
      />
    </div>
  );
};

export default SalesPayments;



