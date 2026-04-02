import React, { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPurchaseBills } from '../store/slices/purchaseSlice';
import { selectActiveCompany } from '../store/slices/companySlice';
import Button from '../components/ui/Button';
import SalesFilters from '../components/sales/SalesFilters';
import InvoiceTable from '../components/sales/InvoiceTable';
import BulkActionBar from '../components/ui/BulkActionBar';
import Pagination from '../components/ui/Pagination';
import ExportOptions from '../components/ui/ExportOptions';
import CreatePurchaseBill from './CreatePurchaseBill';
import Loader from '../components/ui/Loader';
import { toast } from 'react-hot-toast';

const PurchaseBills = () => {
  const dispatch = useDispatch();
  const activeCompany = useSelector(selectActiveCompany);
  const { items: bills = [], totalItems, loading, error } = useSelector(state => state.purchase.bills);

  const [selectedBills, setSelectedBills] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (activeCompany) {
      dispatch(fetchPurchaseBills({ 
        page: currentPage, 
        limit: itemsPerPage, 
        search, 
        companyId: activeCompany.id || activeCompany._id ,
        supplierId : ''
      }));
    }
  }, [dispatch, activeCompany, currentPage, search]);

  const totals = useMemo(() => {
    return bills.reduce((acc, bill) => ({
      amount: acc.amount + (Number(bill.grand_total) || 0),
      tdsAmt: acc.tdsAmt + (Number(bill.tds_amount) || 0),
      balanceDue: acc.balanceDue + (Number(bill.balance_due) || 0)
    }), { amount: 0, tdsAmt: 0, balanceDue: 0 });
  }, [bills]);

  const formattedBills = useMemo(() => {
    return bills.map(bill => ({
        id: bill.id,
        invoice_number: bill.bill_number,
        customer_name: bill.supplier_name || 'Walk-in Vendor',
        date: bill.date,
        due_date: bill.due_date,
        grand_total: Number(bill.grand_total) || 0,
        tds_amount: Number(bill.tds_amount) || 0,
        balance_due: Number(bill.balance_due) || 0,
        status: (Number(bill.balance_due) || 0) <= 0 ? 'paid' : (new Date(bill.due_date) < new Date() ? 'overdue' : 'confirmed')
    }));
  }, [bills]);

  const handleSelectionChange = (id) => {
    setSelectedBills(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  };

  const handleToggleAll = () => {
    if (selectedBills.length === formattedBills.length) {
      setSelectedBills([]);
    } else {
      setSelectedBills(formattedBills.map(bill => bill.id));
    }
  };

  const handleExport = (format = 'csv') => {
    toast.success(`Exporting ${format.toUpperCase()}...`);
  };

  const handleSaveBill = () => {
    setIsCreating(false);
    dispatch(fetchPurchaseBills({ 
      page: 1, 
      limit: itemsPerPage, 
      search, 
      companyId: activeCompany.id || activeCompany._id 
    }));
  };

  if (isCreating) {
    const lastBillNum = bills.reduce((max, bill) => {
      const parts = (bill.bill_number || '').split('-');
      const num = parseInt(parts[parts.length - 1]) || 0;
      return Math.max(max, num);
    }, 0);
    const nextBillId = `PB-${new Date().getFullYear()}-${(lastBillNum + 1).toString().padStart(4, '0')}`;

    return (
      <CreatePurchaseBill 
        onSave={handleSaveBill}
        onCancel={() => setIsCreating(false)}
        initialBillNumber={nextBillId}
      />
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        <span>Purchases</span>
        <span className="material-symbols-outlined text-xs">chevron_right</span>
        <span className="text-slate-900 dark:text-white">Purchase Bills</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Purchase Bills</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Record and track your vendor invoices.</p>
        </div>
        <div className="flex items-center gap-4">
          <ExportOptions onExport={handleExport} />
          <Button variant='primary' className='shrink-0' onClick={() => setIsCreating(true)}>
            <span className="material-symbols-outlined text-lg mr-2 font-bold">add_circle</span>
            New Purchase Bill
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
        placeholder="Search bills by number or vendor..."
      />

      <BulkActionBar 
        selectedCount={selectedBills.length}
        onClear={() => setSelectedBills([])}
        actions={[
          { label: 'Export CSV', icon: 'download', onClick: () => handleExport('csv') },
        ]}
      />

      <div className="flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden transition-colors duration-300">
        {loading ? (
            <div className="p-20">
              <Loader text="Fetching Purchase Bills..." />
            </div>
        ) : (
            <InvoiceTable
                invoices={formattedBills}
                selectedInvoices={selectedBills}
                onSelectionChange={handleSelectionChange}
                onToggleAll={handleToggleAll}
                totals={totals}
                emptyTitle="No Purchase Bills Found"
                emptyDescription="Record your first vendor bill to track inventory stock and supplier balances."
                emptyActionLabel="New Purchase Bill"
                onEmptyAction={() => setIsCreating(true)}
            />
        )}
        <Pagination 
          currentPage={currentPage}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
};

export default PurchaseBills;
