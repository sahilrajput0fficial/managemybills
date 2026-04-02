import React, { useState, useMemo } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Badge from '../../../components/ui/Badge';
import InventorySubNav from '../../../features/inventory/components/InventorySubNav';
import QuickRestockModal from '../../../features/inventory/components/QuickRestockModal';
import Dropdown from '../../../components/ui/Dropdown';
import Checkbox from '../../../components/ui/Checkbox';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';

const InventoryAlerts = () => {
  const [search, setSearch] = useState('');
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const itemsPerPage = 8;
  
  const alerts = useMemo(() => [
    { id: 1, name: 'Wireless Headphones Pro', brand: 'Sony', stock: 5, threshold: 20, priority: 'High', status: 'Pending' },
    { id: 2, name: 'Mechanical Keyboard RGB', brand: 'Keychron', stock: 8, threshold: 15, priority: 'Medium', status: 'Ordered' },
    { id: 3, name: 'iPhone 15 Pro Max', brand: 'Apple', stock: 2, threshold: 10, priority: 'Critical', status: 'Pending' },
  ], []);

  const filteredAlerts = alerts.filter(alert => 
    alert.name.toLowerCase().includes(search.toLowerCase()) ||
    alert.brand.toLowerCase().includes(search.toLowerCase())
  );

  const paginatedAlerts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAlerts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAlerts, currentPage]);

  const handleSelection = (id) => {
    setSelectedItems(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const handleSelectAll = () => {
    if (selectedItems.length === filteredAlerts.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredAlerts.map(p => p.id));
    }
  };

  const getActionItems = (alert) => [
    { label: 'Quick Restock', icon: 'shopping_cart', onClick: () => setIsRestockModalOpen(true) },
    { label: 'View Analytics', icon: 'analytics', onClick: () => console.log('Analytics', alert) },
    { label: 'Dismiss', icon: 'close', variant: 'secondary', onClick: () => console.log('Dismiss', alert) },
  ];

  const bulkActions = [
    { label: 'Bulk Restock', icon: 'shopping_cart', onClick: () => console.log('Bulk Restock', selectedItems) },
    { label: 'Dismiss Selected', icon: 'close', variant: 'secondary', onClick: () => console.log('Dismiss Selected', selectedItems) },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Low Stock Alerts</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
            <span className="size-2 rounded-full bg-rose-500 animate-pulse"></span>
            {filteredAlerts.length} Critical items need attention
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" className="h-9 px-3 shadow-sm">
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold text-red-500">picture_as_pdf</span>
            PDF
          </Button>
          <Button variant="secondary" className="h-9 px-3 shadow-sm" onClick={() => console.log('Create PO')}>
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold text-primary">shopping_bag</span>
            Create PO
          </Button>
          <Button variant="primary" className="h-9 px-4 shadow-md shadow-primary/10" onClick={() => setIsRestockModalOpen(true)}>
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold">bolt</span>
            Bulk Restock
          </Button>
        </div>
      </div>

      <InventorySubNav />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="md:col-span-2 relative">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">search</span>
          <input 
            type="text"
            placeholder="Search affected items..." 
            className="w-full pl-11 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-primary/20 shadow-sm transition-all text-sm font-medium outline-none h-11"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <Select defaultValue="High Priority" options={[{ label: 'All Priorities', value: 'All' }, { label: 'Critical Only', value: 'Critical' }, { label: 'High Priority', value: 'High' }]} className="h-11" />
        <Select defaultValue="Pending" options={[{ label: 'All Status', value: 'All' }, { label: 'Pending', value: 'Pending' }, { label: 'Ordered', value: 'Ordered' }]} className="h-11" />
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <Table>
          <THead className="bg-rose-50/30 dark:bg-rose-900/10">
            <TR className="border-b border-rose-100 dark:border-rose-900/30">
              <TH className="w-12"><Checkbox checked={selectedItems.length === filteredAlerts.length && filteredAlerts.length > 0} onChange={handleSelectAll} /></TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3">Item Details</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Priority</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Current Stock</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Threshold</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Status</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {paginatedAlerts.map(alert => (
              <TR key={alert.id} className="hover:bg-rose-50/20 dark:hover:bg-rose-900/5 transition-all">
                <TD className="w-12"><Checkbox checked={selectedItems.includes(alert.id)} onChange={() => handleSelection(alert.id)} /></TD>
                <TD className="py-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">{alert.name}</span>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{alert.brand}</span>
                  </div>
                </TD>
                <TD className="text-center">
                  <Badge variant={alert.priority === 'Critical' ? 'danger' : alert.priority === 'High' ? 'warning' : 'secondary'} className="text-[9px] font-black">
                    {alert.priority}
                  </Badge>
                </TD>
                <TD className="text-center font-black text-rose-600 text-sm bg-rose-50/50 dark:bg-rose-900/20">{alert.stock}</TD>
                <TD className="text-center font-bold text-slate-400 text-xs italic">{alert.threshold}</TD>
                <TD className="text-center">
                  <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase ${
                    alert.status === 'Ordered' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'
                  }`}>{alert.status}</span>
                </TD>
                <TD className="text-right">
                  <Dropdown 
                    trigger={
                      <button className="size-8 flex items-center justify-center rounded-lg hover:bg-white dark:hover:bg-slate-800 text-slate-400 transition-all shadow-sm border border-transparent hover:border-slate-200">
                        <span className="material-symbols-outlined text-[18px]">more_vert</span>
                      </button>
                    }
                    items={getActionItems(alert)}
                  />
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
        <Pagination 
          currentPage={currentPage}
          totalItems={filteredAlerts.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>

      <QuickRestockModal 
        isOpen={isRestockModalOpen}
        onClose={() => setIsRestockModalOpen(false)}
      />

      <BulkActionBar 
        selectedCount={selectedItems.length}
        onClear={() => setSelectedItems([])}
        actions={bulkActions}
      />
    </div>
  );
};

export default InventoryAlerts;



