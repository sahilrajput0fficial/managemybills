import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import InventorySubNav from '../../../features/inventory/components/InventorySubNav';
import AddBrandModal from '../../../features/inventory/components/AddBrandModal';
import Dropdown from '../../../components/ui/Dropdown';
import Checkbox from '../../../components/ui/Checkbox';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import { fetchBrands } from '../../../store/slices/itemsSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';

const InventoryBrands = () => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const itemsPerPage = 8;

  const dispatch = useDispatch();
  const { brands, totalBrands, loading, error } = useSelector(state => state.items);
  const activeCompany = useSelector(selectActiveCompany);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (activeCompany?.id || activeCompany?._id) {
        const companyId = activeCompany.id || activeCompany._id;
        dispatch(fetchBrands({ 
          page: currentPage, 
          limit: itemsPerPage, 
          companyId, 
          search 
        }));
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [dispatch, activeCompany, currentPage, search, itemsPerPage]);

  const handleSelection = (id) => {
    setSelectedItems(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const handleSelectAll = () => {
    if (selectedItems.length === brands.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(brands.map(p => p.id));
    }
  };

  const getActionItems = (brand) => [
    { label: 'Edit', icon: 'edit', onClick: () => console.log('Edit', brand) },
    { label: 'View Products', icon: 'inventory_2', onClick: () => console.log('View Products', brand) },
    { label: 'Delete', icon: 'delete', variant: 'danger', onClick: () => console.log('Delete', brand) },
  ];

  const bulkActions = [
    { label: 'Bulk Delete', icon: 'delete', variant: 'danger', onClick: () => console.log('Bulk Delete', selectedItems) },
    { label: 'Export Selected', icon: 'download', onClick: () => console.log('Export Selected', selectedItems) },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Product Brands</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{totalBrands} Brands registered</p>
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
            Add Brand
          </Button>
        </div>
      </div>

      <InventorySubNav />

      <div className="mb-6 relative max-w-md">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">search</span>
        <input
          type="text"
          placeholder="Search brands..."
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
              <TH className="w-12"><Checkbox checked={selectedItems.length === brands.length && brands.length > 0} onChange={handleSelectAll} /></TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3">Brand Name</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Items Stock</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center">Status</TH>
              <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {brands.map(brand => (
              <TR key={brand.id}>
                <TD className="w-12"><Checkbox checked={selectedItems.includes(brand.id)} onChange={() => handleSelection(brand.id)} /></TD>
                <TD className="font-bold text-slate-900 dark:text-slate-100 text-sm">{brand.name}</TD>
                <TD className="text-center font-bold text-xs">{brand.total_items || 0}</TD>
                <TD className="text-center">
                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                    brand.status === 'Active' 
                      ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' 
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}>
                    {brand.status}
                  </span>
                </TD>
                <TD className="text-right">
                  <Dropdown
                    trigger={
                      <button className="size-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-all">
                        <span className="material-symbols-outlined text-[18px]">more_vert</span>
                      </button>
                    }
                    items={getActionItems(brand)}
                  />
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
        <Pagination 
          currentPage={currentPage}
          totalItems={totalBrands}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>

      <AddBrandModal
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

export default InventoryBrands;


