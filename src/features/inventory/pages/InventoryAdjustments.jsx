import React, { useState, useMemo } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Badge from '../../../components/ui/Badge';
import InventorySubNav from '../../../features/inventory/components/InventorySubNav';
import AddAdjustmentModal from '../../../features/inventory/components/AddAdjustmentModal';
import Dropdown from '../../../components/ui/Dropdown';
import Checkbox from '../../../components/ui/Checkbox';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';

const InventoryAdjustments = () => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const itemsPerPage = 8;
  
  const adjustments = useMemo(() => [
    { id: 1, date: 'Mar 14, 2024', item: 'Wireless Headphones Pro', type: 'Addition', qty: 50, reason: 'Restock', ref: 'ADJ-001' },
    { id: 2, date: 'Mar 12, 2024', item: 'Mechanical Keyboard RGB', type: 'Reduction', qty: 2, reason: 'Damaged', ref: 'ADJ-002' },
    { id: 3, date: 'Mar 10, 2024', item: 'Sony WH-1000XM5', type: 'Addition', qty: 10, reason: 'Correction', ref: 'ADJ-003' },
  ], []);

  const filteredAdjustments = adjustments.filter(adj => 
    adj.ref.toLowerCase().includes(search.toLowerCase()) ||
    adj.item.toLowerCase().includes(search.toLowerCase()) ||
    adj.reason.toLowerCase().includes(search.toLowerCase())
  );

  const paginatedAdjustments = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAdjustments.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAdjustments, currentPage]);

  const handleSelection = (id) => {
    setSelectedItems(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const handleSelectAll = () => {
    if (selectedItems.length === filteredAdjustments.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredAdjustments.map(p => p.id));
    }
  };

  const getActionItems = (adj) => [
    { label: 'View Details', icon: 'visibility', onClick: () => console.log('View', adj) },
    { label: 'Print Slip', icon: 'print', onClick: () => console.log('Print', adj) },
    { label: 'Delete', icon: 'delete', variant: 'danger', onClick: () => console.log('Delete', adj) },
  ];

  const bulkActions = [
    { label: 'Bulk Delete', icon: 'delete', variant: 'danger', onClick: () => console.log('Bulk Delete', selectedItems) },
    { label: 'Bulk Print', icon: 'print', onClick: () => console.log('Bulk Print', selectedItems) },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Stock Adjustments</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{filteredAdjustments.length} Adjustment records found</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" className="h-9 px-3 shadow-sm">
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold text-red-500">picture_as_pdf</span>
            PDF
          </Button>
          <Button variant="secondary" className="h-9 px-3 shadow-sm">
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold text-emerald-500">description</span>
            Excel
          </Button>
          <Button variant="primary" className="h-9 px-4 shadow-md shadow-primary/10" onClick={() => setIsModalOpen(true)}>
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold">tune</span>
            New Adjustment
          </Button>
        </div>
      </div>

      <InventorySubNav />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="md:col-span-2 relative">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">search</span>
          <input 
            type="text"
            placeholder="Search Reference, Item or Reason..." 
            className="w-full pl-11 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-primary/20 shadow-sm transition-all text-sm font-medium outline-none h-11"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <Select defaultValue="All Types" options={[{ label: 'All Types', value: 'All' }, { label: 'Addition', value: 'Addition' }, { label: 'Reduction', value: 'Reduction' }]} className="h-11" />
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <Table>
          <THead className="bg-slate-50/50 dark:bg-slate-800/20">
            <TR className="border-b border-slate-100 dark:border-slate-800">
              <TH className="w-12"><Checkbox checked={selectedItems.length === filteredAdjustments.length && filteredAdjustments.length > 0} onChange={handleSelectAll} /></TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3">Reference</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3">Date</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3">Item Details</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Type</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Qty</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Reason</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {paginatedAdjustments.map(adj => (
              <TR key={adj.id}>
                <TD className="w-12"><Checkbox checked={selectedItems.includes(adj.id)} onChange={() => handleSelection(adj.id)} /></TD>
                <TD className="font-bold text-slate-900 dark:text-slate-100 text-sm">{adj.ref}</TD>
                <TD className="text-[11px] font-medium text-slate-500">{adj.date}</TD>
                <TD className="font-bold text-slate-900 dark:text-slate-100 text-xs">{adj.item}</TD>
                <TD className="text-center">
                  <Badge variant={adj.type === 'Addition' ? 'success' : 'danger'} className="text-[9px] font-black uppercase tracking-wider">
                    {adj.type}
                  </Badge>
                </TD>
                <TD className="text-center font-bold text-xs">{adj.qty}</TD>
                <TD className="text-center font-bold text-[10px] text-slate-500 uppercase tracking-tight">{adj.reason}</TD>
                <TD className="text-right">
                  <Dropdown 
                    trigger={
                      <button className="size-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-all">
                        <span className="material-symbols-outlined text-[18px]">more_vert</span>
                      </button>
                    }
                    items={getActionItems(adj)}
                  />
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
        <Pagination 
          currentPage={currentPage}
          totalItems={filteredAdjustments.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>

      <AddAdjustmentModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      <BulkActionBar 
        selectedCount={selectedItems.length}
        onClear={() => setSelectedItems([])}
        actions={bulkActions}
      />
    </div>
  );
};

export default InventoryAdjustments;



