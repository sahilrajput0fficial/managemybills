import React, { useState, useMemo } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import InventorySubNav from '../../../features/inventory/components/InventorySubNav';
import AddGodownModal from '../../../features/inventory/components/AddGodownModal';
import Dropdown from '../../../components/ui/Dropdown';
import Checkbox from '../../../components/ui/Checkbox';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';

const InventoryGodowns = () => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const itemsPerPage = 8;
  
  const godowns = useMemo(() => [
    { id: 1, name: 'Main Warehouse', location: 'Okhla Phase III, Delhi', items: 1240, status: 'Active' },
    { id: 2, name: 'Secondary Store', location: 'Noida Sector 63, UP', items: 450, status: 'Active' },
    { id: 3, name: 'Transit Point', location: 'Gurugram, HR', items: 230, status: 'Active' },
  ], []);

  const filteredGodowns = godowns.filter(godown => 
    godown.name.toLowerCase().includes(search.toLowerCase()) ||
    godown.location.toLowerCase().includes(search.toLowerCase())
  );

  const paginatedGodowns = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredGodowns.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredGodowns, currentPage]);

  const handleSelection = (id) => {
    setSelectedItems(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const handleSelectAll = () => {
    if (selectedItems.length === filteredGodowns.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredGodowns.map(p => p.id));
    }
  };

  const getActionItems = (godown) => [
    { label: 'Edit', icon: 'edit', onClick: () => console.log('Edit', godown) },
    { label: 'View Inventory', icon: 'inventory', onClick: () => console.log('View Inventory', godown) },
    { label: 'Delete', icon: 'delete', variant: 'danger', onClick: () => console.log('Delete', godown) },
  ];

  const bulkActions = [
    { label: 'Bulk Delete', icon: 'delete', variant: 'danger', onClick: () => console.log('Bulk Delete', selectedItems) },
    { label: 'Export Selected', icon: 'download', onClick: () => console.log('Export Selected', selectedItems) },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Godowns & Warehouses</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{filteredGodowns.length} Locations registered</p>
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
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold">add_circle</span>
            Add Godown
          </Button>
        </div>
      </div>

      <InventorySubNav />

      <div className="mb-6 relative max-w-md">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">search</span>
        <input 
          type="text"
          placeholder="Search name or location..." 
          className="w-full pl-11 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-primary/20 shadow-sm transition-all text-sm font-medium outline-none h-11"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
        />
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <Table>
          <THead className="bg-slate-50/50 dark:bg-slate-800/20">
            <TR className="border-b border-slate-100 dark:border-slate-800">
              <TH className="w-12"><Checkbox checked={selectedItems.length === filteredGodowns.length && filteredGodowns.length > 0} onChange={handleSelectAll} /></TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3">Godown Name</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3">Location</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Items Stock</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Status</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {paginatedGodowns.map(godown => (
              <TR key={godown.id}>
                <TD className="w-12"><Checkbox checked={selectedItems.includes(godown.id)} onChange={() => handleSelection(godown.id)} /></TD>
                <TD className="font-bold text-slate-900 dark:text-slate-100 text-sm">{godown.name}</TD>
                <TD className="text-xs font-semibold text-slate-500">{godown.location}</TD>
                <TD className="text-center font-bold text-xs">{godown.items}</TD>
                <TD className="text-center">
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400 text-[10px] font-black uppercase tracking-wider">{godown.status}</span>
                </TD>
                <TD className="text-right">
                  <Dropdown 
                    trigger={
                      <button className="size-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-all">
                        <span className="material-symbols-outlined text-[18px]">more_vert</span>
                      </button>
                    }
                    items={getActionItems(godown)}
                  />
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
        <Pagination 
          currentPage={currentPage}
          totalItems={filteredGodowns.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>

      <AddGodownModal 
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

export default InventoryGodowns;



