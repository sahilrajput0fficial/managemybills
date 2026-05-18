import { useSelector, useDispatch } from 'react-redux';
import { useState, useEffect, useMemo } from "react"
import { fetchSalesReturns } from '../../../store/slices/salesReturnSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import Button from '../../../components/ui/Button';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Badge from '../../../components/ui/Badge';
import Dropdown from '../../../components/ui/Dropdown';
import Checkbox from '../../../components/ui/Checkbox';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';
import SalesFilters from '../../../components/sales/SalesFilters';
import CreateReturn from './CreateReturn';
import ExportOptions from '../../../components/ui/ExportOptions';
import Skeleton from '../../../components/ui/Skeleton';
import Loader from '../../../components/ui/Loader';
import EmptyState from '../../../components/ui/EmptyState';
import formatCurrency from "../../../utils/formatCurrency"
const SalesReturns = () => {
  const dispatch = useDispatch();
  const { returns = [], totalReturns, loading, error, currentPage: reduxPage } = useSelector(state => state.salesReturns);
  const activeCompany = useSelector(selectActiveCompany);

  const [isCreating, setIsCreating] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const itemsPerPage = 10;

  useEffect(() => {
    if (activeCompany?.id || activeCompany?._id) {
      dispatch(fetchSalesReturns({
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

  const filteredReturns = useMemo(() => returns, [returns]);

  const handleCreateReturn = (newReturn) => {
    dispatch(fetchSalesReturns({
      page: 1,
      limit: itemsPerPage,
      companyId: activeCompany.id || activeCompany._id
    }));
    setIsCreating(false);
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setDateRange({ start: '', end: '' });
    setCurrentPage(1);
  };

  const paginatedReturns = useMemo(() => {
    return filteredReturns;
  }, [filteredReturns]);

  const totals = useMemo(() => {
    return filteredReturns.reduce((acc, ret) => ({
      amount: acc.amount + (ret.grand_total || 0),
      tdsAmt: acc.tdsAmt + (ret.tdsAmt || 0),
      balanceDue: acc.balanceDue + (ret.balance_due || 0)
    }), { amount: 0, tdsAmt: 0, balanceDue: 0 });
  }, [filteredReturns]);

  const handleSelection = (id) => {
    setSelectedItems(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const handleSelectAll = () => {
    if (selectedItems.length === filteredReturns.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredReturns.map(p => p.id));
    }
  };

  const getActionItems = (ret) => [
    { label: 'View Details', icon: 'visibility', onClick: () => console.log('View', ret) },
    { label: 'Print Credit Note', icon: 'print', onClick: () => console.log('Print', ret) },
    { label: 'Delete Return', icon: 'delete', variant: 'danger', onClick: () => console.log('Delete', ret) },
  ];

  const bulkActions = [
    { label: 'Bulk Print', icon: 'print', onClick: () => console.log('Bulk Print', selectedItems) },
    { label: 'Bulk Delete', icon: 'delete', variant: 'danger', onClick: () => console.log('Bulk Delete', selectedItems) },
  ];

  if (isCreating) {
    const lastReturnNum = returns.length > 0 ? returns.reduce((max, ret) => {
      const num = parseInt(ret.return_number?.split('-')?.pop()) || 0;
      return Math.max(max, num);
    }, 0) : 0;
    const nextReturnId = `SR-${(lastReturnNum + 1).toString().padStart(4, '0')}`;

    return (
      <CreateReturn
        onSave={handleCreateReturn}
        onCancel={() => setIsCreating(false)}
        initialReturnNumber={nextReturnId}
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
            <span className="text-slate-900 dark:text-white">Returns</span>
          </nav>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Sales Returns</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{filteredReturns.length} Returns found</p>
        </div>
        <div className="flex items-center gap-2">
          <ExportOptions onExport={(type) => alert(`Exporting Returns as ${type}...`)} />
          <Button variant="primary" className="h-9 px-4 shadow-md shadow-primary/10" onClick={() => setIsCreating(true)}>
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold">add_circle</span>
            Add Sales Return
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
        statuses={['All', 'Pending', 'Confirmed', 'Cancelled']}
        placeholder="Search returns by number, customer or invoice..."
      />

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[300px]">
        {loading ? (
          <div className="p-20">
            <Loader text="Fetching Sales Returns..." />
          </div>
        ) : returns.length === 0 ? (
          <div className="flex justify-center items-center w-full p-10">
            <EmptyState
              icon="assignment_return"
              title="No Sales Returns"
              description="Record sales returns here for goods received back from customers."
              action={<Button onClick={() => setIsCreating(true)}>Add Return</Button>}
            />
          </div>
        ) : (
          <Table>
            <THead className="bg-slate-50/50 dark:bg-slate-800/20">
              <TR className="border-b border-slate-100 dark:border-slate-800">
                <TH className="w-12 py-4">
                  <div 
                    onClick={handleSelectAll}
                    className={`size-5 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 border-2 select-none ${
                      selectedItems.length === filteredReturns.length && filteredReturns.length > 0 
                        ? 'bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-900 shadow-sm' 
                        : 'border-slate-355 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600 bg-transparent'
                    }`}
                  >
                    {selectedItems.length === filteredReturns.length && filteredReturns.length > 0 && (
                      <span className="material-symbols-outlined text-[10px] font-extrabold select-none">
                        remove
                      </span>
                    )}
                  </div>
                </TH>
                <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">
                  <div className="flex items-center gap-1 cursor-pointer select-none group/col">
                    Date
                    <span className="material-symbols-outlined text-[12px] text-slate-400 opacity-60 group-hover/col:opacity-100 transition-opacity">unfold_more</span>
                  </div>
                </TH>
                <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">
                  <div className="flex items-center gap-1 cursor-pointer select-none group/col">
                    Return #
                    <span className="material-symbols-outlined text-[12px] text-slate-400 opacity-60 group-hover/col:opacity-100 transition-opacity">unfold_more</span>
                  </div>
                </TH>
                <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">Party Name</TH>
                <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Features</TH>
                <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Amount</TH>
                <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">TDS AMT</TH>
                <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Balance Due</TH>
                <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">
                  <div className="flex items-center justify-center gap-1 cursor-pointer select-none group/col">
                    Status
                    <span className="material-symbols-outlined text-[12px] text-slate-400 opacity-60 group-hover/col:opacity-100 transition-opacity">unfold_more</span>
                  </div>
                </TH>
                <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right pr-6">Actions</TH>
              </TR>
            </THead>
            <TBody>
              {returns.map(ret => {
                const isSelected = selectedItems.includes(ret.id);
                return (
                  <TR
                    key={ret.id}
                    className={`group/row transition-all duration-200 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 border-b border-slate-100 dark:border-slate-800/60 ${
                      isSelected 
                        ? 'bg-slate-50/70 dark:bg-slate-800/40 font-medium' 
                        : 'bg-transparent'
                    } ${ret.status === 'cancelled' ? 'opacity-60' : ''}`}
                  >
                    <TD className="w-12 py-4">
                      <div 
                        onClick={() => handleSelection(ret.id)}
                        className={`size-5 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 border-2 select-none ${
                          isSelected 
                            ? 'bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-900 shadow-sm animate-scale-up' 
                            : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600 bg-transparent'
                        }`}
                      >
                        {isSelected && (
                          <span className="material-symbols-outlined text-[10px] font-extrabold select-none">
                            check
                          </span>
                        )}
                      </div>
                    </TD>
                    <TD className="text-xs font-semibold text-slate-500">{new Date(ret.date).toLocaleDateString()}</TD>
                    <TD className={`py-4 font-bold text-sm ${ret.status === 'cancelled' ? 'text-slate-400 line-through' : 'text-primary'}`}>{ret.return_number}</TD>
                    <TD className="py-4 font-bold text-slate-900 dark:text-slate-100 text-sm">{ret.customer_name}</TD>
                    <TD className="text-center">
                      <div className="flex justify-center gap-1">
                        {ret.features && ret.features.map((feature, idx) => (
                          <span key={idx} className="size-2 rounded-full bg-primary" title={feature}></span>
                        ))}
                        {(!ret.features || ret.features.length === 0) && <span className="text-slate-300">—</span>}
                      </div>
                    </TD>
                    <TD className="text-right font-black text-rose-600 dark:text-rose-400 text-sm">{formatCurrency(ret.grand_total)}</TD>
                    <TD className="text-right text-xs font-bold text-slate-400 italic">{formatCurrency(0)}</TD>
                    <TD className="text-right font-black text-primary text-sm">{formatCurrency(ret.balance_due || 0)}</TD>
                    <TD className="text-center">
                      <Badge variant={ret.status}>
                        {ret.status.charAt(0).toUpperCase() + ret.status.slice(1)}
                      </Badge>
                    </TD>
                    <TD className="text-right pr-6 py-4">
                      <div className="flex justify-end items-center gap-1.5 opacity-90 group-hover/row:opacity-100 transition-opacity duration-200">
                        <button 
                          onClick={() => console.log('Print', ret)}
                          className="size-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-all duration-200"
                          title="Print Credit Note"
                        >
                          <span className="material-symbols-outlined text-[19px]">download</span>
                        </button>
                        <button 
                          onClick={() => console.log('Delete', ret)}
                          className="size-8 flex items-center justify-center rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-600 transition-all duration-200"
                          title="Delete Return"
                        >
                          <span className="material-symbols-outlined text-[19px]">delete</span>
                        </button>
                        <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-0.5" />
                        <Dropdown
                          trigger={
                            <button className="size-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 transition-all duration-200">
                              <span className="material-symbols-outlined text-[18px]">more_vert</span>
                            </button>
                          }
                          items={getActionItems(ret)}
                        />
                      </div>
                    </TD>
                  </TR>
                );
              })}
              {/* Total Row */}
              {filteredReturns.length > 0 && (
                <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-black border-t-2 border-slate-200 dark:border-slate-700 text-sm text-right">
                  <TD className="px-6 py-4 text-left" colSpan={5}>Total</TD>
                  <TD className="px-6 py-2 py-4 text-rose-600 dark:text-rose-400">{formatCurrency(totals.amount)}</TD>
                  <TD className="px-6 py-2 py-4 text-slate-400 italic">{formatCurrency(totals.tdsAmt)}</TD>
                  <TD className="px-6 py-2 py-4 text-primary">{formatCurrency(totals.balanceDue)}</TD>
                  <TD className="px-6 py-4 text-left" colSpan={2}></TD>
                </TR>
              )}
            </TBody>
          </Table>
        )}
        <Pagination
          currentPage={currentPage}
          totalItems={totalReturns}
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

export default SalesReturns;



