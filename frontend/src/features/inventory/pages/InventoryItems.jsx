import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Checkbox from '../../../components/ui/Checkbox';
import Badge from '../../../components/ui/Badge';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import ImportProductsModal from '../components/ImportProductsModal';
import InventorySubNav from '../components/InventorySubNav';
import AddItemModal from '../components/AddItemModal';
import Dropdown from '../../../components/ui/Dropdown';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';
import { useDispatch, useSelector } from 'react-redux';
import { fetchItems, setCurrentProductsPage, deleteItem } from '../../../store/slices/itemsSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import Loader from '../../../components/ui/Loader';
import FeatureGate from '../../../components/FeatureGate';
import { FEATURE_KEYS } from '../../../constants/plans';

const debounce = (func, wait) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};
const UNITS = [
  { label: 'KGS (Kilograms)', value: 'KGS' },
  { label: 'GMS (Grams)', value: 'GMS' },
  { label: 'QTL (Quintal)', value: 'QTL' },
  { label: 'TON (Tonnes)', value: 'TON' },
  { label: 'MTS (Metric Ton)', value: 'MTS' },
  { label: 'MTR (Meters)', value: 'MTR' },
  { label: 'KME (Kilometre)', value: 'KME' },
  { label: 'CMS (Centimeters)', value: 'CMS' },
  { label: 'MLT (Millilitre)', value: 'MLT' },
  { label: 'KLR (Kiloliter)', value: 'KLR' },
  { label: 'NOS (Numbers)', value: 'NOS' },
  { label: 'PCS (Pieces)', value: 'PCS' },
  { label: 'DOZ (Dozen)', value: 'DOZ' },
  { label: 'PAC (Packs)', value: 'PAC' },
  { label: 'BDL (Bundles)', value: 'BDL' },
  { label: 'SET (Sets)', value: 'SET' },
  { label: 'SQM (Square Meters)', value: 'SQM' },
  { label: 'SQF (Square Feet)', value: 'SQF' },
  { label: 'SQY (Square Yards)', value: 'SQY' },
];

const GST_RATES = [
  { label: 'All GST Rates', value: 'All' },
  { label: 'Exempt (0%)', value: '0' },
  { label: 'GST @ 5%', value: '5' },
  { label: 'GST @ 12%', value: '12' },
  { label: 'GST @ 18%', value: '18' },
  { label: 'GST @ 28%', value: '28' },
];

const CATEGORIES = [
  { label: 'All Categories', value: 'All' },
  { label: 'Electronics', value: 'Electronics' },
  { label: 'Audio & Sound', value: 'Audio & Sound' },
  { label: 'Accessories', value: 'Accessories' },
  { label: 'Health & Food', value: 'Health & Food' },
  { label: 'Photography', value: 'Photography' },
  { label: 'Storage', value: 'Storage' },
];

const InventoryItems = () => {
  const dispatch = useDispatch();
  const activeCompany = useSelector(selectActiveCompany);
  const { products, totalProducts, currentProductsPage, categories, units, loading } = useSelector(state => state.items);

  const [selectedItems, setSelectedItems] = useState([]);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [barcode, setBarcode] = useState('');
  const [category, setCategory] = useState('All');
  const [unit, setUnit] = useState('All');
  const [gstRate, setGstRate] = useState('All');
  const itemsPerPage = 8;

  const debouncedFetch = useCallback(
    debounce((searchVal, companyId) => {
      dispatch(fetchItems({ companyId, page: 1, limit: itemsPerPage, search: searchVal }));
    }, 500),
    []
  );

  useEffect(() => {
    if (activeCompany) {
      const companyId = activeCompany.id || activeCompany._id;
      dispatch(fetchItems({ companyId, page: currentProductsPage, limit: itemsPerPage, search }));
    }
  }, [activeCompany, currentProductsPage, dispatch]);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);
    if (activeCompany) {
      const companyId = activeCompany.id || activeCompany._id;
      debouncedFetch(value, companyId);
    }
  };

  const handlePageChange = (page) => {
    dispatch(setCurrentProductsPage(page));
  };


  const handleSelection = (id) => {
    setSelectedItems(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const handleSelectAll = () => {
    if (selectedItems.length === products.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(products.map(p => p.id));
    }
  };




  const handleDeleteItem = async (item) => {
    if (confirm(`Are you sure you want to delete "${item.name}"? It will be moved to the Recycle Bin.`)) {
      try {
        await dispatch(deleteItem(item.id)).unwrap();
        alert('Item moved to Recycle Bin');
      } catch (err) {
        alert(err || 'Failed to delete item');
      }
    }
  };

  const getActionItems = (item) => [
    { label: 'View Details', icon: 'visibility', onClick: () => console.log('View', item) },
    { label: 'Edit Item', icon: 'edit', onClick: () => console.log('Edit', item) },
    { label: 'Duplicate', icon: 'content_copy', onClick: () => console.log('Duplicate', item) },
    { label: 'Delete', icon: 'delete', variant: 'danger', onClick: () => handleDeleteItem(item) },
  ];

  const bulkActions = [
    { label: 'Bulk Delete', icon: 'delete', variant: 'danger', onClick: () => console.log('Bulk Delete', selectedItems) },
    { label: 'Export Selected', icon: 'download', feature: FEATURE_KEYS.DATA_EXPORT_IMPORT, onClick: () => console.log('Export Selected', selectedItems) },
    { label: 'Update Status', icon: 'sync', onClick: () => console.log('Update Status', selectedItems) },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8 w-full">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Inventory Items</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-primary animate-pulse"></span>
            {totalProducts.toLocaleString()} Items found in inventory
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap w-full lg:w-auto justify-between lg:justify-start">
          <FeatureGate feature={FEATURE_KEYS.DATA_EXPORT_IMPORT} mode="lock">
            <Button variant="secondary" className="h-9 px-3 shadow-sm flex-1 sm:flex-none justify-center">
              <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold text-red-500">picture_as_pdf</span>
              PDF
            </Button>
          </FeatureGate>
          <FeatureGate feature={FEATURE_KEYS.DATA_EXPORT_IMPORT} mode="lock">
            <Button variant="secondary" className="h-9 px-3 shadow-sm flex-1 sm:flex-none justify-center">
              <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold text-emerald-500">description</span>
              Excel
            </Button>
          </FeatureGate>
          <FeatureGate feature={FEATURE_KEYS.DATA_EXPORT_IMPORT} mode="lock">
            <Button variant="secondary" className="h-9 px-3 shadow-sm flex-1 sm:flex-none justify-center" onClick={() => setIsImportModalOpen(true)}>
              <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold text-slate-400">upload</span>
              Import
            </Button>
          </FeatureGate>
          <Button variant="primary" className="h-9 px-4 shadow-md shadow-primary/10 flex-1 sm:flex-none justify-center whitespace-nowrap" onClick={() => setIsAddItemModalOpen(true)}>
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold">bolt</span>
            Quick Create
          </Button>
          <Button variant="primary" className="h-9 px-4 shadow-md shadow-primary/10 flex-1 sm:flex-none justify-center whitespace-nowrap" onClick={() => setIsAddItemModalOpen(true)}>
            <span className="material-symbols-outlined text-[18px] mr-1.5 font-bold">add_circle</span>
            Add Item
          </Button>
        </div>
      </div>

      <InventorySubNav />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
        <div className="lg:col-span-2 relative">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">search</span>
          <input
            type="text"
            placeholder="Search items by name, HSN..."
            className="w-full pl-11 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-primary/20 shadow-sm transition-all text-sm font-medium outline-none h-11"
            value={search}
            onChange={handleSearchChange}
          />
        </div>
        <div className="lg:col-span-2 flex gap-3">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">barcode_scanner</span>
            <input
              type="text"
              placeholder="Scan/Enter Barcode"
              className="w-full pl-11 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-primary/20 shadow-sm transition-all text-sm font-medium outline-none h-11"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
            />
          </div>
          <button className="h-11 px-4 bg-slate-900 dark:bg-slate-800 text-white rounded-xl flex items-center justify-center hover:bg-slate-800 transition-all shadow-md active:scale-95 group">
            <span className="material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform">center_focus_weak</span>
            <span className="ml-2 text-xs font-bold uppercase tracking-wider hidden sm:inline">Scan</span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center gap-3 mb-6">
        <div className="flex-1 min-w-[180px]">
          <Select value={category} onChange={(e) => setCategory(e.target.value)} className="h-10 text-xs" options={CATEGORIES} />
        </div>
        <div className="flex-1 min-w-[180px]">
          <Select value={unit} onChange={(e) => setUnit(e.target.value)} className="h-10 text-xs" options={[{ label: 'All Units', value: 'All' }, ...UNITS]} />
        </div>
        <div className="flex-1 min-w-[180px]">
          <Select value={gstRate} onChange={(e) => setGstRate(e.target.value)} className="h-10 text-xs" options={GST_RATES} />
        </div>
        <Button variant="secondary" className="h-10 px-3 text-xs" onClick={() => { setSearch(''); setBarcode(''); setCategory('All'); setUnit('All'); setGstRate('All'); }}>
          <span className="material-symbols-outlined text-lg mr-2">filter_list_off</span>
          Reset
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[400px]">
        {loading && products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24">
            <Loader text="Fetching Inventory..." />
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="size-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-3xl text-slate-400">inventory_2</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No items found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">Adjust filters or add your first item.</p>
            <div className="flex gap-3 mt-6">
              <Button variant="primary" className="h-9 px-6 text-xs">Add New Item</Button>
              <FeatureGate feature={FEATURE_KEYS.DATA_EXPORT_IMPORT} mode="lock">
                <Button variant="secondary" className="h-9 px-6 text-xs" onClick={() => setIsImportModalOpen(true)}>Import Items</Button>
              </FeatureGate>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <Table>
              <THead className="bg-slate-50/50 dark:bg-slate-800/20">
                <TR className="border-b border-slate-100 dark:border-slate-800">
                  <TH className="w-12"><Checkbox checked={selectedItems.length === products.length && products.length > 0} onChange={handleSelectAll} /></TH>
                  <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 min-w-[180px]">Item Name</TH>
                  <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 min-w-[120px]">Category</TH>
                  <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 min-w-[100px]">Brand / Model</TH>
                  <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 min-w-[100px]">HSN/SAC</TH>
                  <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right min-w-[110px]">Sale Price</TH>
                  <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right min-w-[110px]">Purchase</TH>
                  <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-center min-w-[80px]">Stock</TH>
                  <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 min-w-[70px]">Unit</TH>
                  <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 min-w-[80px]">GST</TH>
                  <TH className="text-[10px] font-black uppercase tracking-widest text-slate-500 py-3 text-right w-24">Actions</TH>
                </TR>
              </THead>
              <TBody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
                {products.map(item => (
                  <TR key={item.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all">
                    <TD className="w-12"><Checkbox checked={selectedItems.includes(item.id)} onChange={() => handleSelection(item.id)} /></TD>
                    <TD className="py-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-slate-900 dark:text-slate-100 text-sm whitespace-nowrap">{item.name}</span>
                        {item.sku && <span className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-tighter">SKU: {item.sku}</span>}
                      </div>
                    </TD>
                    <TD className="text-[11px] font-semibold text-slate-500 min-w-[120px]">{item.category_name || '—'}</TD>
                    <TD className="min-w-[120px]">
                      <div className="flex flex-col">
                        <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                          {item.model || item.brand_name || '—'}
                        </span>
                      </div>
                    </TD>
                    <TD className="min-w-[100px]">
                      <span className="text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded inline-block">{item.hsn}</span>
                    </TD>
                    <TD className="text-right text-xs font-black text-slate-900 dark:text-white min-w-[110px]">₹{item.sale_price?.toLocaleString()}</TD>
                    <TD className="text-right text-[11px] font-bold text-slate-400 italic min-w-[110px]">₹{item.purchase_price?.toLocaleString() || '0'}</TD>
                    <TD className="text-center min-w-[80px]">
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${(parseFloat(item.stock) < (parseFloat(item.min_stock) || 10)) ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
                        {item.stock}
                      </span>
                    </TD>
                    <TD className="text-[10px] font-bold text-slate-500 min-w-[70px] uppercase">{item.unit_short_name || '—'}</TD>
                    <TD className="text-xs font-bold text-slate-900 dark:text-white min-w-[80px]">{item.gst}%</TD>
                    <TD className="py-4 text-right pr-6 mx-auto">
                      <Dropdown
                        trigger={
                          <button className="size-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-all border border-transparent hover:border-slate-200 dark:hover:border-slate-700">
                            <span className="material-symbols-outlined text-[18px]">more_vert</span>
                          </button>
                        }
                        items={getActionItems(item)}
                      />
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
            <Pagination
              currentPage={currentProductsPage}
              totalItems={totalProducts}
              itemsPerPage={itemsPerPage}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </div>

      <ImportProductsModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onConfirm={() => setIsImportModalOpen(false)}
      />

      <AddItemModal
        isOpen={isAddItemModalOpen}
        onClose={() => setIsAddItemModalOpen(false)}
      />

      <BulkActionBar
        selectedCount={selectedItems.length}
        onClear={() => setSelectedItems([])}
        actions={bulkActions}
      />
    </div>
  );
};

export default InventoryItems;



