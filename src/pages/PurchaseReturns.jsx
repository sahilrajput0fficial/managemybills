import React, { useState, useMemo } from 'react';
import Button from '../components/ui/Button';
import SalesFilters from '../components/sales/SalesFilters';
import { Table, THead, TBody, TR, TH, TD } from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Dropdown from '../components/ui/Dropdown';
import Checkbox from '../components/ui/Checkbox';
import BulkActionBar from '../components/ui/BulkActionBar';
import Pagination from '../components/ui/Pagination';
import ExportOptions from '../components/ui/ExportOptions';
import CreatePurchaseReturn from './CreatePurchaseReturn';

const PurchaseReturns = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const itemsPerPage = 5;
  const [isCreating, setIsCreating] = useState(false);
  
  const initialReturns = [
    { id: 'DN-2023-001', customer: 'Wholesale Depot', date: 'Oct 15, 2023', billNo: 'BILL-2023-001', amount: 2000.00, tdsAmt: 0.00, balanceDue: 0.00, status: 'confirmed', features: [] },
    { id: 'DN-2023-002', customer: 'Global Logistics', date: 'Sep 20, 2023', billNo: 'BILL-2023-002', amount: 1500.00, tdsAmt: 0.00, balanceDue: 1500.00, status: 'pending', features: ['defect'] },
    { id: 'DN-2023-003', customer: 'Prime Manufacturing', date: 'Oct 22, 2023', billNo: 'BILL-2023-003', amount: 890.00, tdsAmt: 17.80, balanceDue: 0.00, status: 'confirmed', features: [] },
    { id: 'DN-2023-004', customer: 'Tech Spares Ltd', date: 'Oct 25, 2023', billNo: 'BILL-2023-004', amount: 3000.00, tdsAmt: 60.00, balanceDue: 0.00, status: 'cancelled', features: [] },
    { id: 'DN-2023-005', customer: 'Cyberdyne Systems', date: 'Oct 10, 2023', billNo: 'BILL-2023-005', amount: 500.00, tdsAmt: 0.00, balanceDue: 0.00, status: 'confirmed', features: [] },
  ];

  const [returns, setReturns] = useState(initialReturns);

  const filteredReturns = useMemo(() => {
    return returns.filter(ret => {
      const matchesSearch = ret.id.toLowerCase().includes(search.toLowerCase()) ||
        ret.customer.toLowerCase().includes(search.toLowerCase()) ||
        ret.billNo.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'All' || ret.status.toLowerCase() === statusFilter.toLowerCase();
      
      let matchesDate = true;
      if (dateRange.start || dateRange.end) {
        const retDate = new Date(ret.date).getTime();
        const start = dateRange.start ? new Date(dateRange.start).getTime() : 0;
        const end = dateRange.end ? new Date(dateRange.end).getTime() : Infinity;
        matchesDate = retDate >= start && retDate <= end;
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [returns, search, statusFilter, dateRange]);

  const paginatedReturns = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredReturns.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredReturns, currentPage]);

  const totals = useMemo(() => {
    return filteredReturns.reduce((acc, ret) => ({
      amount: acc.amount + ret.amount,
      tdsAmt: acc.tdsAmt + (ret.tdsAmt || 0),
      balanceDue: acc.balanceDue + (ret.balanceDue || 0)
    }), { amount: 0, tdsAmt: 0, balanceDue: 0 });
  }, [filteredReturns]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', minimumFractionDigits: 2
    }).format(value);
  };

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

  const handleSaveReturn = (newReturn) => {
    setReturns(prev => [newReturn, ...prev]);
    setIsCreating(false);
  };

  if (isCreating) {
    return (
      <CreatePurchaseReturn 
        onSave={handleSaveReturn}
        onCancel={() => setIsCreating(false)}
        initialReturnNumber={`DBN-2023-00${returns.length + 1}`}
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
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{filteredReturns.length} Returns found</p>
        </div>
        <div className="flex items-center gap-2">
          <ExportOptions onExport={(type) => alert(`Exporting Returns as ${type}...`)} />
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

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <Table>
          <THead className="bg-slate-50/50 dark:bg-slate-800/20">
            <TR className="border-b border-slate-100 dark:border-slate-800">
              <TH className="w-12"><Checkbox checked={selectedItems.length === filteredReturns.length && filteredReturns.length > 0} onChange={handleSelectAll} /></TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">Date</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">DEBIT NOTE #</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">Vendor Name</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Features</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Amount</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">TDS AMT</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Balance Due</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Status</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {paginatedReturns.map(ret => (
              <TR key={ret.id} className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all ${ret.status === 'cancelled' ? 'opacity-60' : ''}`}>
                <TD className="w-12"><Checkbox checked={selectedItems.includes(ret.id)} onChange={() => handleSelection(ret.id)} /></TD>
                <TD className="text-xs font-semibold text-slate-500">{ret.date}</TD>
                <TD className={`py-4 font-bold text-sm ${ret.status === 'cancelled' ? 'text-slate-400 line-through' : 'text-primary'}`}>{ret.id}</TD>
                <TD className="py-4 font-bold text-slate-900 dark:text-slate-100 text-sm">{ret.customer}</TD>
                <TD className="text-center">
                  <div className="flex justify-center gap-1">
                    {ret.features && ret.features.map((feature, idx) => (
                      <span key={idx} className="size-2 rounded-full bg-primary" title={feature}></span>
                    ))}
                    {(!ret.features || ret.features.length === 0) && <span className="text-slate-300">—</span>}
                  </div>
                </TD>
                <TD className="text-right font-black text-rose-600 dark:text-rose-400 text-sm">{formatCurrency(ret.amount)}</TD>
                <TD className="text-right text-xs font-bold text-slate-400 italic">{formatCurrency(ret.tdsAmt)}</TD>
                <TD className="text-right font-black text-primary text-sm">{formatCurrency(ret.balanceDue)}</TD>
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
        <Pagination currentPage={currentPage} totalItems={filteredReturns.length} itemsPerPage={itemsPerPage} onPageChange={setCurrentPage} />
      </div>
      <BulkActionBar selectedCount={selectedItems.length} onClear={() => setSelectedItems([])} actions={[{ label: 'Bulk Print', icon: 'print' }]} />
    </div>
  );
};

export default PurchaseReturns;
