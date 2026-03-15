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
import CreatePurchaseOrder from './CreatePurchaseOrder';

const PurchaseOrders = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const itemsPerPage = 5;
  const [isCreating, setIsCreating] = useState(false);
  
  const initialOrders = [
    { id: 'PO-2023-001', customer: 'Wholesale Depot', date: 'Oct 12, 2023', shipDate: 'Oct 20, 2023', amount: 120000.00, tdsAmt: 2400.00, balanceDue: 0.00, status: 'confirmed', features: [] },
    { id: 'PO-2023-002', customer: 'Global Logistics', date: 'Sep 15, 2023', shipDate: 'Sep-25, 2023', amount: 455000.00, tdsAmt: 0.00, balanceDue: 455000.00, status: 'shipped', features: ['express'] },
    { id: 'PO-2023-003', customer: 'Prime Manufacturing', date: 'Oct 18, 2023', shipDate: 'Oct 28, 2023', amount: 89000.00, tdsAmt: 1780.00, balanceDue: 87220.00, status: 'pending', features: [] },
    { id: 'PO-2023-004', customer: 'Tech Spares Ltd', date: 'Oct 20, 2023', shipDate: 'Oct 30, 2023', amount: 210000.00, tdsAmt: 4200.00, balanceDue: 205800.00, status: 'cancelled', features: [] },
    { id: 'PO-2023-005', customer: 'Metro Hardware', date: 'Oct 05, 2023', shipDate: 'Oct 15, 2023', amount: 50000.00, tdsAmt: 0.00, balanceDue: 50000.00, status: 'delivered', features: [] },
  ];

  const [orders, setOrders] = useState(initialOrders);

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.customer.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'All' || order.status.toLowerCase() === statusFilter.toLowerCase();
      
      let matchesDate = true;
      if (dateRange.start || dateRange.end) {
        const orderDate = new Date(order.date).getTime();
        const start = dateRange.start ? new Date(dateRange.start).getTime() : 0;
        const end = dateRange.end ? new Date(dateRange.end).getTime() : Infinity;
        matchesDate = orderDate >= start && orderDate <= end;
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [orders, search, statusFilter, dateRange]);

  const paginatedOrders = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredOrders.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredOrders, currentPage]);

  const totals = useMemo(() => {
    return filteredOrders.reduce((acc, order) => ({
      amount: acc.amount + order.amount,
      tdsAmt: acc.tdsAmt + (order.tdsAmt || 0),
      balanceDue: acc.balanceDue + (order.balanceDue || 0)
    }), { amount: 0, tdsAmt: 0, balanceDue: 0 });
  }, [filteredOrders]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', minimumFractionDigits: 2
    }).format(value);
  };

  const handleSelection = (id) => {
    setSelectedItems(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const handleSelectAll = () => {
    if (selectedItems.length === filteredOrders.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredOrders.map(p => p.id));
    }
  };

  const handleSaveOrder = (newOrder) => {
    setOrders(prev => [newOrder, ...prev]);
    setIsCreating(false);
  };

  if (isCreating) {
    return (
      <CreatePurchaseOrder 
        onSave={handleSaveOrder}
        onCancel={() => setIsCreating(false)}
        initialOrderNumber={`PO-2023-00${orders.length + 1}`}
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
            <span className="text-slate-900 dark:text-white">Purchase Orders</span>
          </nav>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Purchase Orders</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{filteredOrders.length} Orders found</p>
        </div>
        <div className="flex items-center gap-2">
          <ExportOptions onExport={(type) => alert(`Exporting POs as ${type}...`)} />
          <Button variant="primary" className="h-9 px-4 shadow-md shadow-primary/10" onClick={() => setIsCreating(true)}>
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold">add_circle</span>
            New Purchase Order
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
        statuses={['All', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled']}
        placeholder="Search orders by number or vendor..."
      />

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <Table>
          <THead className="bg-slate-50/50 dark:bg-slate-800/20">
            <TR className="border-b border-slate-100 dark:border-slate-800">
              <TH className="w-12"><Checkbox checked={selectedItems.length === filteredOrders.length && filteredOrders.length > 0} onChange={handleSelectAll} /></TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">Date</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">ORDER #</TH>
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
            {paginatedOrders.map(order => (
              <TR key={order.id} className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all ${order.status === 'cancelled' ? 'opacity-60' : ''}`}>
                <TD className="w-12"><Checkbox checked={selectedItems.includes(order.id)} onChange={() => handleSelection(order.id)} /></TD>
                <TD className="text-xs font-semibold text-slate-500">{order.date}</TD>
                <TD className={`py-4 font-bold text-sm ${order.status === 'cancelled' ? 'text-slate-400 line-through' : 'text-primary'}`}>{order.id}</TD>
                <TD className="py-4 font-bold text-slate-900 dark:text-slate-100 text-sm">{order.customer}</TD>
                <TD className="text-center">
                  <div className="flex justify-center gap-1">
                    {order.features && order.features.map((feature, idx) => (
                      <span key={idx} className="size-2 rounded-full bg-primary" title={feature}></span>
                    ))}
                    {(!order.features || order.features.length === 0) && <span className="text-slate-300">—</span>}
                  </div>
                </TD>
                <TD className="text-right font-black text-slate-900 dark:text-white text-sm">{formatCurrency(order.amount)}</TD>
                <TD className="text-right text-xs font-bold text-slate-400 italic">{formatCurrency(order.tdsAmt)}</TD>
                <TD className="text-right font-black text-primary text-sm">{formatCurrency(order.balanceDue)}</TD>
                <TD className="text-center">
                  <Badge variant={order.status === 'confirmed' ? 'confirmed' : order.status === 'shipped' ? 'pending' : order.status === 'delivered' ? 'paid' : order.status}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </Badge>
                </TD>
                <TD className="text-right">
                  <Dropdown 
                    trigger={<button className="size-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-all"><span className="material-symbols-outlined text-[18px]">more_vert</span></button>}
                    items={[
                      { label: 'View PO', icon: 'visibility' },
                      { label: 'Print PO', icon: 'print' },
                      { label: 'Convert to Bill', icon: 'receipt' },
                      { label: 'Cancel', icon: 'cancel', variant: 'danger' },
                    ]}
                  />
                </TD>
              </TR>
            ))}
            {filteredOrders.length > 0 && (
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
        <Pagination currentPage={currentPage} totalItems={filteredOrders.length} itemsPerPage={itemsPerPage} onPageChange={setCurrentPage} />
      </div>
      <BulkActionBar selectedCount={selectedItems.length} onClear={() => setSelectedItems([])} actions={[{ label: 'Bulk Print', icon: 'print' }]} />
    </div>
  );
};

export default PurchaseOrders;
