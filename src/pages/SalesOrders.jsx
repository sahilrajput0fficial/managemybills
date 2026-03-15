import React, { useState, useMemo } from 'react';
import Button from '../components/ui/Button';
import CreateOrder from './CreateOrder';
import SalesFilters from '../components/sales/SalesFilters';
import { Table, THead, TBody, TR, TH, TD } from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Dropdown from '../components/ui/Dropdown';
import Checkbox from '../components/ui/Checkbox';
import BulkActionBar from '../components/ui/BulkActionBar';
import Pagination from '../components/ui/Pagination';
import ExportOptions from '../components/ui/ExportOptions';

const SalesOrders = () => {
  const [isCreating, setIsCreating] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const itemsPerPage = 5;
    const initialOrders = [
    { id: 'SO-2023-001', customer: 'Acme Corp', date: 'Oct 12, 2023', shipDate: 'Oct 20, 2023', amount: 1200.00, tdsAmt: 24.00, balanceDue: 0.00, status: 'confirmed', features: [] },
    { id: 'SO-2023-002', customer: 'Global Industries', date: 'Sep 15, 2023', shipDate: 'Sep-25, 2023', amount: 4550.00, tdsAmt: 0.00, balanceDue: 4550.00, status: 'shipped', features: ['express'] },
    { id: 'SO-2023-003', customer: 'Stark Ventures', date: 'Oct 18, 2023', shipDate: 'Oct 28, 2023', amount: 890.00, tdsAmt: 17.80, balanceDue: 872.20, status: 'pending', features: [] },
    { id: 'SO-2023-004', customer: 'Wayne Ent.', date: 'Oct 20, 2023', shipDate: 'Oct 30, 2023', amount: 2100.00, tdsAmt: 42.00, balanceDue: 2058.00, status: 'cancelled', features: [] },
    { id: 'SO-2023-005', customer: 'Cyberdyne Systems', date: 'Oct 05, 2023', shipDate: 'Oct 15, 2023', amount: 500.00, tdsAmt: 0.00, balanceDue: 500.00, status: 'delivered', features: [] },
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

  const handleCreateOrder = (newOrder) => {
    setOrders(prev => [newOrder, ...prev]);
    setIsCreating(false);
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setDateRange({ start: '', end: '' });
    setCurrentPage(1);
  };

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

  const getActionItems = (order) => [
    { label: 'View Details', icon: 'visibility', onClick: () => console.log('View', order) },
    { label: 'Convert to Invoice', icon: 'description', onClick: () => console.log('Convert', order) },
    { label: 'Mark as Shipped', icon: 'local_shipping', onClick: () => console.log('Ship', order) },
    { label: 'Print Order', icon: 'print', onClick: () => console.log('Print', order) },
    { label: 'Cancel Order', icon: 'cancel', variant: 'danger', onClick: () => console.log('Cancel', order) },
  ];

  const bulkActions = [
    { label: 'Bulk Ship', icon: 'local_shipping', onClick: () => console.log('Bulk Ship', selectedItems) },
    { label: 'Bulk Print', icon: 'print', onClick: () => console.log('Bulk Print', selectedItems) },
    { label: 'Bulk Cancel', icon: 'cancel', variant: 'danger', onClick: () => console.log('Bulk Cancel', selectedItems) },
  ];

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(value);
  };

  if (isCreating) {
    const lastOrderNum = orders.reduce((max, order) => {
      const num = parseInt(order.id.split('-').pop()) || 0;
      return Math.max(max, num);
    }, 0);
    const nextOrderId = `SO-${(lastOrderNum + 1).toString().padStart(4, '0')}`;

    return (
      <CreateOrder 
        onSave={handleCreateOrder}
        onCancel={() => setIsCreating(false)}
        initialOrderNumber={nextOrderId}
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
            <span className="text-slate-900 dark:text-white">Orders</span>
          </nav>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Sales Orders</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{filteredOrders.length} Orders found</p>
        </div>
        <div className="flex items-center gap-2">
          <ExportOptions onExport={(type) => alert(`Exporting Orders as ${type}...`)} />
          <Button variant="primary" className="h-9 px-4 shadow-md shadow-primary/10" onClick={() => setIsCreating(true)}>
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold">add_circle</span>
            New Sales Order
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
        statuses={['All', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled']}
        placeholder="Search orders by number or customer..."
      />

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <Table>
          <THead className="bg-slate-50/50 dark:bg-slate-800/20">
            <TR className="border-b border-slate-100 dark:border-slate-800">
              <TH className="w-12"><Checkbox checked={selectedItems.length === filteredOrders.length && filteredOrders.length > 0} onChange={handleSelectAll} /></TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">Date</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-left">ORDER #</TH>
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
            {paginatedOrders.map(order => (
              <TR 
                key={order.id} 
                className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all ${
                  order.status === 'cancelled' ? 'opacity-60' : ''
                }`}
              >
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
                    trigger={
                      <button className="size-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-all">
                        <span className="material-symbols-outlined text-[18px]">more_vert</span>
                      </button>
                    }
                    items={getActionItems(order)}
                  />
                </TD>
              </TR>
            ))}
            {/* Total Row */}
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
        <Pagination 
          currentPage={currentPage}
          totalItems={filteredOrders.length}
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

export default SalesOrders;
