import React, { useState, useMemo } from 'react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Table, THead, TBody, TR, TH, TD } from '../components/ui/Table';
import InventorySubNav from '../components/inventory/InventorySubNav';
import AddUnitModal from '../components/inventory/AddUnitModal';
import Dropdown from '../components/ui/Dropdown';
import Checkbox from '../components/ui/Checkbox';
import BulkActionBar from '../components/ui/BulkActionBar';
import Pagination from '../components/ui/Pagination';

const InventoryUnits = () => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const itemsPerPage = 8;
  
  const units = useMemo(() => [
    { id: 1, code: 'PCS', name: 'Pieces', description: 'Individual units', status: 'Active' },
    { id: 2, code: 'KGS', name: 'Kilograms', description: 'Weight-based measurement', status: 'Active' },
    { id: 3, code: 'NOS', name: 'Numbers', description: 'Count measurement', status: 'Active' },
    { id: 4, code: 'SET', name: 'Sets', description: 'Group of items', status: 'Active' },
    { id: 5, code: 'BDL', name: 'Bundles', description: 'Group of sets/items', status: 'Active' },
  ], []);

  const filteredUnits = units.filter(unit => 
    unit.code.toLowerCase().includes(search.toLowerCase()) ||
    unit.name.toLowerCase().includes(search.toLowerCase())
  );

  const paginatedUnits = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredUnits.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredUnits, currentPage]);

  const handleSelection = (id) => {
    setSelectedItems(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const handleSelectAll = () => {
    if (selectedItems.length === filteredUnits.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredUnits.map(p => p.id));
    }
  };

  const getActionItems = (unit) => [
    { label: 'Edit', icon: 'edit', onClick: () => console.log('Edit', unit) },
    { label: 'Duplicate', icon: 'content_copy', onClick: () => console.log('Duplicate', unit) },
    { label: 'Delete', icon: 'delete', variant: 'danger', onClick: () => console.log('Delete', unit) },
  ];

  const bulkActions = [
    { label: 'Bulk Delete', icon: 'delete', variant: 'danger', onClick: () => console.log('Bulk Delete', selectedItems) },
    { label: 'Export Selected', icon: 'download', onClick: () => console.log('Export Selected', selectedItems) },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Measurement Units</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{filteredUnits.length} Units defined</p>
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
            Add Unit
          </Button>
        </div>
      </div>

      <InventorySubNav />

      <div className="mb-6 relative max-w-md">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">search</span>
        <input 
          type="text"
          placeholder="Search codes or names..." 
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
              <TH className="w-12"><Checkbox checked={selectedItems.length === filteredUnits.length && filteredUnits.length > 0} onChange={handleSelectAll} /></TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3">Unit Code</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Formal Name</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Status</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {paginatedUnits.map(unit => (
              <TR key={unit.id}>
                <TD className="w-12"><Checkbox checked={selectedItems.includes(unit.id)} onChange={() => handleSelection(unit.id)} /></TD>
                <TD className="font-bold text-slate-900 dark:text-slate-100 text-sm">{unit.code}</TD>
                <TD className="text-center text-xs font-semibold text-slate-500">{unit.name}</TD>
                <TD className="text-center">
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400 text-[10px] font-black uppercase tracking-wider">{unit.status}</span>
                </TD>
                <TD className="text-right">
                  <Dropdown 
                    trigger={
                      <button className="size-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-all">
                        <span className="material-symbols-outlined text-[18px]">more_vert</span>
                      </button>
                    }
                    items={getActionItems(unit)}
                  />
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
        <Pagination 
          currentPage={currentPage}
          totalItems={filteredUnits.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>

      <AddUnitModal 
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

export default InventoryUnits;
