import React, { useState, useMemo } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Badge from '../../../components/ui/Badge';
import InventorySubNav from '../../../features/inventory/components/InventorySubNav';
import AddTransferModal from '../../../features/inventory/components/AddTransferModal';
import Dropdown from '../../../components/ui/Dropdown';
import Checkbox from '../../../components/ui/Checkbox';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';

const InventoryTransfers = () => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const itemsPerPage = 8;
  
  const transfers = useMemo(() => [
    { id: 1, date: 'Mar 14, 2024', from: 'Main Warehouse', to: 'Secondary Store', items: 25, status: 'Completed', ref: 'TRF-001' },
    { id: 2, date: 'Mar 12, 2024', from: 'Transit Point', to: 'Main Warehouse', items: 120, status: 'In Transit', ref: 'TRF-002' },
    { id: 3, date: 'Mar 10, 2024', from: 'Secondary Store', to: 'Transit Point', items: 15, status: 'Pending', ref: 'TRF-003' },
  ], []);

  const filteredTransfers = transfers.filter(transfer => 
    transfer.ref.toLowerCase().includes(search.toLowerCase()) ||
    transfer.from.toLowerCase().includes(search.toLowerCase()) ||
    transfer.to.toLowerCase().includes(search.toLowerCase())
  );

  const paginatedTransfers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredTransfers.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredTransfers, currentPage]);

  const handleSelection = (id) => {
    setSelectedItems(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const handleSelectAll = () => {
    if (selectedItems.length === filteredTransfers.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredTransfers.map(p => p.id));
    }
  };

  const getActionItems = (transfer) => [
    { label: 'View Details', icon: 'visibility', onClick: () => console.log('View', transfer) },
    { label: 'Print Challan', icon: 'print', onClick: () => console.log('Print', transfer) },
    { label: 'Cancel', icon: 'cancel', variant: 'danger', onClick: () => console.log('Cancel', transfer) },
  ];

  const bulkActions = [
    { label: 'Bulk Cancel', icon: 'cancel', variant: 'danger', onClick: () => console.log('Bulk Cancel', selectedItems) },
    { label: 'Bulk Print', icon: 'print', onClick: () => console.log('Bulk Print', selectedItems) },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Stock Transfers</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{filteredTransfers.length} Transfer records found</p>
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
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold">swap_horiz</span>
            New Transfer
          </Button>
        </div>
      </div>

      <InventorySubNav />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="md:col-span-2 relative">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">search</span>
          <input 
            type="text"
            placeholder="Search Reference, From or To..." 
            className="w-full pl-11 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-primary/20 shadow-sm transition-all text-sm font-medium outline-none h-11"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <Select defaultValue="All Status" options={[{ label: 'All Status', value: 'All' }, { label: 'Completed', value: 'Completed' }, { label: 'In Transit', value: 'In Transit' }, { label: 'Pending', value: 'Pending' }]} className="h-11" />
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <Table>
          <THead className="bg-slate-50/50 dark:bg-slate-800/20">
            <TR className="border-b border-slate-100 dark:border-slate-800">
              <TH className="w-12"><Checkbox checked={selectedItems.length === filteredTransfers.length && filteredTransfers.length > 0} onChange={handleSelectAll} /></TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3">Reference</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3">Date</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3">From Godown</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3">To Godown</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Items</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Status</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {paginatedTransfers.map(transfer => (
              <TR key={transfer.id}>
                <TD className="w-12"><Checkbox checked={selectedItems.includes(transfer.id)} onChange={() => handleSelection(transfer.id)} /></TD>
                <TD className="font-bold text-slate-900 dark:text-slate-100 text-sm">{transfer.ref}</TD>
                <TD className="text-[11px] font-medium text-slate-500">{transfer.date}</TD>
                <TD className="text-xs font-semibold text-slate-700 dark:text-slate-300">{transfer.from}</TD>
                <TD className="text-xs font-semibold text-slate-700 dark:text-slate-300">{transfer.to}</TD>
                <TD className="text-center font-bold text-xs">{transfer.items}</TD>
                <TD className="text-center">
                  <Badge variant={transfer.status === 'Completed' ? 'success' : transfer.status === 'In Transit' ? 'warning' : 'secondary'} className="text-[9px] font-black uppercase tracking-wider">
                    {transfer.status}
                  </Badge>
                </TD>
                <TD className="text-right">
                  <Dropdown 
                    trigger={
                      <button className="size-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-all">
                        <span className="material-symbols-outlined text-[18px]">more_vert</span>
                      </button>
                    }
                    items={getActionItems(transfer)}
                  />
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
        <Pagination 
          currentPage={currentPage}
          totalItems={filteredTransfers.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>

      <AddTransferModal 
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

export default InventoryTransfers;



