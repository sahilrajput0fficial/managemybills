import { useDispatch, useSelector } from 'react-redux';
import { useState, useEffect, useMemo } from "react"
import { fetchSalesOrders } from '../../../store/slices/salesOrderSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import Button from '../../../components/ui/Button';
import CreateOrder from './CreateOrder';
import SalesFilters from '../../../components/sales/SalesFilters';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Badge from '../../../components/ui/Badge';
import Dropdown from '../../../components/ui/Dropdown';
import Checkbox from '../../../components/ui/Checkbox';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';
import ExportOptions from '../../../components/ui/ExportOptions';
import Skeleton from '../../../components/ui/Skeleton';
import Loader from '../../../components/ui/Loader';
import EmptyState from '../../../components/ui/EmptyState';
import formatCurrency from "../../../utils/formatCurrency"
const SalesOrders = () => {
  const dispatch = useDispatch();
  const { orders = [], loading, error, pagination } = useSelector(state => state.salesOrders);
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
      dispatch(fetchSalesOrders({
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

  const filteredOrders = useMemo(() => orders, [orders]);

  const handleCreateOrder = (newOrder) => {
    dispatch(fetchSalesOrders({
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


  if (isCreating) {
    const lastOrderNum = orders.length > 0 ? orders.reduce((max, order) => {
      const num = parseInt(order.order_number?.split('-')?.pop()) || 0;
      return Math.max(max, num);
    }, 0) : 0;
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
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{pagination?.total || 0} Orders found</p>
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

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[300px]">
        {loading ? (
          <div className="p-20">
            <Loader text="Fetching Sales Orders..." />
          </div>
        ) : orders.length === 0 ? (
          <div className="flex justify-center items-center w-full p-10">
            <EmptyState
              icon="shopping_basket"
              title="No Sales Orders"
              description="List your expected sales here to track customer delivery."
              action={<Button onClick={() => setIsCreating(true)}>Create Order</Button>}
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
                      selectedItems.length === filteredOrders.length && filteredOrders.length > 0 
                        ? 'bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-900 shadow-sm' 
                        : 'border-slate-355 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600 bg-transparent'
                    }`}
                  >
                    {selectedItems.length === filteredOrders.length && filteredOrders.length > 0 && (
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
                    Order #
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
              {orders.map(order => {
                const isSelected = selectedItems.includes(order.id);
                return (
                  <TR
                    key={order.id}
                    className={`group/row transition-all duration-200 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 border-b border-slate-100 dark:border-slate-800/60 ${
                      isSelected 
                        ? 'bg-slate-50/70 dark:bg-slate-800/40 font-medium' 
                        : 'bg-transparent'
                    } ${order.status === 'cancelled' ? 'opacity-60' : ''}`}
                  >
                    <TD className="w-12 py-4">
                      <div 
                        onClick={() => handleSelection(order.id)}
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
                    <TD className="text-xs font-semibold text-slate-500">{new Date(order.date).toLocaleDateString()}</TD>
                    <TD className={`py-4 font-bold text-sm ${order.status === 'cancelled' ? 'text-slate-400 line-through' : 'text-primary'}`}>{order.order_number}</TD>
                    <TD className="py-4 font-bold text-slate-900 dark:text-slate-100 text-sm">{order.customer_name}</TD>
                    <TD className="text-center">
                      <div className="flex justify-center gap-1">
                        {order.amount_paid > 0 && <span className="size-2 rounded-full bg-emerald-500" title="Partially/Fully Paid"></span>}
                        {order.expected_ship_date && <span className="size-2 rounded-full bg-blue-500" title="Scheduled Shipment"></span>}
                      </div>
                    </TD>
                    <TD className="text-right font-black text-slate-900 dark:text-white text-sm">{formatCurrency(order.grand_total)}</TD>
                    <TD className="text-right text-xs font-bold text-slate-400 italic">{formatCurrency(0)}</TD>
                    <TD className="text-right font-black text-primary text-sm">{formatCurrency(order.grand_total - order.amount_paid)}</TD>
                    <TD className="text-center">
                      <Badge variant={order.status === 'pending' ? 'pending' : order.status === 'confirmed' ? 'confirmed' : 'paid'}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </Badge>
                    </TD>
                    <TD className="text-right pr-6 py-4">
                      <div className="flex justify-end items-center gap-1.5 opacity-90 group-hover/row:opacity-100 transition-opacity duration-200">
                        <button 
                          onClick={() => console.log('Print', order)}
                          className="size-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-all duration-200"
                          title="Print PDF"
                        >
                          <span className="material-symbols-outlined text-[19px]">download</span>
                        </button>
                        <button 
                          onClick={() => console.log('Delete', order)}
                          className="size-8 flex items-center justify-center rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-600 transition-all duration-200"
                          title="Delete"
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
                          items={getActionItems(order)}
                        />
                      </div>
                    </TD>
                  </TR>
                );
              })}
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
        )}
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

export default SalesOrders;



