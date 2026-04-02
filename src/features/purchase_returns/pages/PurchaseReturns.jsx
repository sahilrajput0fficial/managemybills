import React, { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPurchaseReturns } from '../../../store/slices/purchaseSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import Button from '../../../components/ui/Button';
import SalesFilters from '../../../components/sales/SalesFilters';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Badge from '../../../components/ui/Badge';
import Dropdown from '../../../components/ui/Dropdown';
import Checkbox from '../../../components/ui/Checkbox';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';
import ExportOptions from '../../../components/ui/ExportOptions';
import CreatePurchaseReturn from './CreatePurchaseReturn';
import Loader from '../../../components/ui/Loader';
import EmptyState from '../../../components/ui/EmptyState';
import { toast } from 'react-hot-toast';

const PurchaseReturns = () => {
  const dispatch = useDispatch();
  const activeCompany = useSelector(selectActiveCompany);
  const { items: returns = [], totalItems, loading, error } = useSelector(state => state.purchase.returns);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const itemsPerPage = 10;
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (activeCompany) {
      dispatch(fetchPurchaseReturns({ 
        page: currentPage, 
        limit: itemsPerPage, 
        search 
      }));
    }
  }, [dispatch, activeCompany, currentPage, search]);

  const formattedReturns = useMemo(() => {
    return returns.map(ret => ({
        id: ret.return_number,
        dbId: ret.id,
        customer: ret.supplier_name || 'Walk-in Vendor',
        date: new Date(ret.date).toLocaleDateString(),
        billNo: ret.bill_number || 'N/A',
        amount: Number(ret.grand_total),
        status: ret.status
    }));
  }, [returns]);

  const totals = useMemo(() => {
    return formattedReturns.reduce((acc, ret) => ({
      amount: acc.amount + ret.amount,
    }), { amount: 0 });
  }, [formattedReturns]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', minimumFractionDigits: 2
    }).format(value);
  };

  const handleSelection = (id) => {
    setSelectedItems(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const handleSelectAll = () => {
    if (selectedItems.length === formattedReturns.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(formattedReturns.map(p => p.id));
    }
  };

  const handleSaveReturn = () => {
    setIsCreating(false);
    dispatch(fetchPurchaseReturns({ 
      page: 1, 
      limit: itemsPerPage, 
      search 
    }));
  };

  if (isCreating) {
    return (
      <CreatePurchaseReturn 
        onSave={handleSaveReturn}
        onCancel={() => setIsCreating(false)}
        initialReturnNumber={`DN-${Date.now().toString().slice(-4)}`}
      />
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
            <span>Purchases</span>
            <span className="material-symbols-outlined text-xs">chevron_right</span>
            <span className="text-slate-900 dark:text-white">Returns</span>
          </nav>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Purchase Returns</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{totalItems} Returns found</p>
        </div>
        <div className="flex items-center gap-2">
          <ExportOptions onExport={(type) => toast.success(`Exporting as ${type}...`)} />
          <Button variant="primary" className="h-9 px-4 shadow-md shadow-primary/10" onClick={() => setIsCreating(true)}>
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold">add_circle</span>
            Add Purchase Return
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
        onReset={() => { setSearch(''); setStatusFilter('All'); setDateRange({ start: '', end: '' }); }}
        statuses={['All', 'Pending', 'Confirmed', 'Cancelled']}
        placeholder="Search returns by number, vendor or bill..."
      />

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[300px]">
        {loading ? (
            <div className="p-20">
              <Loader text="Fetching Purchase Returns..." />
            </div>
        ) : formattedReturns.length === 0 ? (
          <div className="flex justify-center items-center w-full p-10">
            <EmptyState 
              icon="assignment_return"
              title="No Purchase Returns"
              description="Record debit notes here for returned goods or damaged stock."
              action={<Button onClick={() => setIsCreating(true)}>Add Return</Button>}
            />
          </div>
        ) : (
            <Table>
              <THead className="bg-slate-50/50 dark:bg-slate-800/20">
                <TR className="border-b border-slate-100 dark:border-slate-800">
                  <TH className="w-12"><Checkbox checked={selectedItems.length === formattedReturns.length && formattedReturns.length > 0} onChange={handleSelectAll} /></TH>
                  <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">Date</TH>
                  <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">DEBIT NOTE #</TH>
                  <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">Vendor Name</TH>
                  <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Amount</TH>
                  <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Status</TH>
                  <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {formattedReturns.map(ret => (
                  <TR key={ret.dbId} className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all ${ret.status === 'cancelled' ? 'opacity-60' : ''}`}>
                    <TD className="w-12"><Checkbox checked={selectedItems.includes(ret.id)} onChange={() => handleSelection(ret.id)} /></TD>
                    <TD className="text-xs font-semibold text-slate-500">{ret.date}</TD>
                    <TD className={`py-4 font-bold text-sm ${ret.status === 'cancelled' ? 'text-slate-400 line-through' : 'text-primary'}`}>{ret.id}</TD>
                    <TD className="py-4 font-bold text-slate-900 dark:text-slate-100 text-sm">{ret.customer}</TD>
                    <TD className="text-right font-black text-rose-600 dark:text-rose-400 text-sm">{formatCurrency(ret.amount)}</TD>
                    <TD className="text-center">
                      <Badge variant={ret.status === 'confirmed' ? 'paid' : ret.status}>
                        {ret.status.charAt(0).toUpperCase() + ret.status.slice(1)}
                      </Badge>
                    </TD>
                    <TD className="text-right">
                      <Dropdown 
                        trigger={<button className="size-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-all"><span className="material-symbols-outlined text-[18px]">more_vert</span></button>}
                        items={[
                          { label: 'View Details', icon: 'visibility' },
                          { label: 'Print Debit Note', icon: 'print' },
                          { label: 'Delete', icon: 'delete', variant: 'danger' },
                        ]}
                      />
                    </TD>
                  </TR>
                ))}
                {formattedReturns.length > 0 && (
                  <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-black border-t-2 border-slate-200 dark:border-slate-700 text-sm text-right">
                    <TD className="px-6 py-4 text-left" colSpan={4}>Total</TD>
                    <TD className="px-6 py-2 py-4 text-rose-600 dark:text-rose-400">{formatCurrency(totals.amount)}</TD>
                    <TD className="px-6 py-4 text-left" colSpan={2}></TD>
                  </TR>
                )}
              </TBody>
            </Table>
        )}
        <Pagination currentPage={currentPage} totalItems={totalItems} itemsPerPage={itemsPerPage} onPageChange={setCurrentPage} />
      </div>
      <BulkActionBar selectedCount={selectedItems.length} onClear={() => setSelectedItems([])} actions={[{ label: 'Bulk Print', icon: 'print' }]} />
    </div>
  );
};

export default PurchaseReturns;



