import React, { useState, useEffect } from 'react';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Checkbox from '../../../components/ui/Checkbox';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategories, fetchBrands, fetchUnits, fetchModels, addItem } from '../../../store/slices/itemsSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';

// Sub-modals
import AddCategoryModal from './AddCategoryModal';
import AddBrandModal from './AddBrandModal';
import AddUnitModal from './AddUnitModal';
import AddModelModal from './AddModelModal';

const UNITS = [
  { label: 'Bags (BAG)', value: 'BAG' },
  { label: 'Bottles (BTL)', value: 'BTL' },
  { label: 'Boxes (BOX)', value: 'BOX' },
  { label: 'Bundles (BDL)', value: 'BDL' },
  { label: 'Cans (CAN)', value: 'CAN' },
  { label: 'Cartons (CTN)', value: 'CTN' },
  { label: 'Dozens (DOZ)', value: 'DOZ' },
  { label: 'Grams (GMS)', value: 'GMS' },
  { label: 'Kilograms (KGS)', value: 'KGS' },
  { label: 'Liters (LTR)', value: 'LTR' },
  { label: 'Meters (MTR)', value: 'MTR' },
  { label: 'Numbers (NOS)', value: 'NOS' },
  { label: 'Pairs (PRS)', value: 'PRS' },
  { label: 'Pieces (PCS)', value: 'PCS' },
  { label: 'Rolls (ROL)', value: 'ROL' },
  { label: 'Sets (SET)', value: 'SET' },
  { label: 'Square Feet (SQF)', value: 'SQF' },
  { label: 'Square Meters (SQM)', value: 'SQM' },
  { label: 'Tonne (TON)', value: 'TON' },
  { label: 'Units (UNT)', value: 'UNT' },
  // ... Simplified for the form but keeping it comprehensive
];

const GST_RATES = [
  { label: 'GST @ 0%', value: '0' },
  { label: 'GST @ 5%', value: '5' },
  { label: 'GST @ 12%', value: '12' },
  { label: 'GST @ 18%', value: '18' },
  { label: 'GST @ 28%', value: '28' },
];

const AddItemModal = ({ isOpen, onClose, onSave }) => {
  const dispatch = useDispatch();
  const activeCompany = useSelector(selectActiveCompany);
  const { categories, brands, units, models, loading } = useSelector(state => state.items);

  const [formData, setFormData] = useState({
    name: '',
    sku: '', // Added SKU
    category_id: '', // Using category_id instead of name
    brand_id: '', // Changed brand to brand_id
    model: '',
    type: 'Product',
    hsn: '',
    gstRate: '18',
    gstType: 'Exclusive',
    mrp: '',
    salePrice: '',
    purchasePrice: '',
    openingStock: '',
    minStock: '', // Added Min Stock
    unit_id: '', // Using unit_id instead of name
    barcode: '',
    batchNumber: '',
    expiryDate: '',
    description: '',
    printDescription: true,
    serialNumber: '',
    printSerial: false,
    image: null
  });

  // Sub-modal visibility state
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showAddBrand, setShowAddBrand] = useState(false);
  const [showAddUnit, setShowAddUnit] = useState(false);
  const [showAddModel, setShowAddModel] = useState(false);

  useEffect(() => {
    if (isOpen && activeCompany) {
      const companyId = activeCompany.id || activeCompany._id;
      dispatch(fetchCategories({ companyId, page: 1, limit: 100 }));
      dispatch(fetchBrands({ companyId, page: 1, limit: 100 }));
      dispatch(fetchUnits({ companyId, page: 1, limit: 100 }));
      dispatch(fetchModels({ companyId, page: 1, limit: 100 }));
    }
  }, [isOpen, activeCompany, dispatch]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = async () => {
    if (!formData.name || !formData.hsn || !formData.unit_id) {
      console.error('Required fields missing');
      return;
    }

    try {
      const companyId = activeCompany.id || activeCompany._id;
      const itemData = {
        company_id: companyId,
        name: formData.name,
        sku: formData.sku || `${formData.name.substring(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`,
        barcode: formData.barcode,
        category_id: formData.category_id || null,
        brand_id: formData.brand_id || null, // Changed to brand_id
        model: formData.model,
        hsn: formData.hsn,
        unit_id: formData.unit_id,
        type: formData.type,
        sale_price: parseFloat(formData.salePrice) || 0,
        purchase_price: parseFloat(formData.purchasePrice) || 0,
        stock: parseFloat(formData.openingStock) || 0,
        min_stock: parseFloat(formData.minStock) || null,
        gst: parseFloat(formData.gstRate) || 0,
        expiry: formData.expiryDate || null,
        status: 'Active'
      };

      const result = await dispatch(addItem(itemData)).unwrap();
      if (onSave) onSave(result.item || itemData);
      onClose();
    } catch (err) {
      console.error('Failed to save item:', err);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Item"
      maxWidth="max-w-5xl"
      footer={
        <div className="flex justify-end gap-3 w-full">
          <Button variant="outline" onClick={onClose} disabled={loading} className="px-6 h-10">Cancel</Button>
          <Button
            onClick={handleSave}
            loading={loading}
            disabled={!formData.name || !formData.hsn || !formData.unit_id || loading}
            className="px-10 h-10 shadow-md shadow-primary/20"
          >
            Save Item
          </Button>
        </div>
      }
    >
      <div className="space-y-10 py-2">
        {/* Section 1: Basic Information */}
        <div>
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary mb-6 flex items-center gap-2">
            <span className="size-2 rounded-full bg-primary animate-pulse"></span>
            Basic Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-5">
              <Input
                label="Item Name"
                name="name"
                placeholder="Wireless Mouse M235"
                required
                value={formData.name}
                onChange={handleChange}
                className="h-11"
              />
            </div>
            <div className="md:col-span-3">
              <Input
                label="SKU / Item Code"
                name="sku"
                placeholder="PROD-001"
                value={formData.sku}
                onChange={handleChange}
                className="h-11 font-mono uppercase"
              />
            </div>
            <div className="md:col-span-4 relative group">
              <Select
                label="Category"
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                options={[
                  { label: 'Select Category', value: '' },
                  ...categories.map(c => ({ label: c.name, value: c.id }))
                ]}
                className="h-11"
              />
              <button
                type="button"
                onClick={() => setShowAddCategory(true)}
                className="absolute right-0 top-0 text-[10px] text-primary font-black uppercase tracking-widest hover:underline"
              >
                + Add New
              </button>
            </div>
            <div className="md:col-span-6 relative group">
              <Select
                label="Brand"
                name="brand_id"
                value={formData.brand_id}
                onChange={handleChange}
                options={[
                  { label: 'Select Brand', value: '' },
                  ...brands.map(b => ({ label: b.name, value: b.id }))
                ]}
                className="h-11"
              />
              <button
                type="button"
                onClick={() => setShowAddBrand(true)}
                className="absolute right-0 top-0 text-[10px] text-primary font-black uppercase tracking-widest hover:underline"
              >
                + Add New
              </button>
            </div>
            <div className="md:col-span-6 relative group">
              <Select
                label="Model"
                name="model"
                value={formData.model}
                onChange={handleChange}
                options={[
                  { label: 'Select Model', value: '' },
                  ...models.map(m => ({ label: m.name, value: m.name }))
                ]}
                className="h-11"
              />
              <button
                type="button"
                onClick={() => setShowAddModel(true)}
                className="absolute right-0 top-0 text-[10px] text-primary font-black uppercase tracking-widest hover:underline"
              >
                + Add New
              </button>
            </div>
          </div>
        </div>

        {/* Section 2: Classification & GST */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-8 border-t border-slate-100 dark:border-slate-800">
          <div className="space-y-6">
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Item Classification</h3>
            <div className="bg-slate-100/50 dark:bg-slate-800/50 p-1.5 rounded-xl flex gap-1">
              <button
                onClick={() => setFormData(p => ({ ...p, type: 'Product' }))}
                className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${formData.type === 'Product' ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
              >
                Product (Inventory)
              </button>
              <button
                onClick={() => setFormData(p => ({ ...p, type: 'Service' }))}
                className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${formData.type === 'Service' ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
              >
                Service (Non-Inventory)
              </button>
            </div>
          </div>
          <div className="space-y-6">
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">GST Compliance</h3>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="HSN/SAC Code"
                name="hsn"
                placeholder="e.g. 8518"
                value={formData.hsn}
                onChange={handleChange}
                className="h-11"
              />
              <Select
                label="Tax Rate"
                name="gstRate"
                value={formData.gstRate}
                onChange={handleChange}
                options={GST_RATES}
                className="h-11"
              />
            </div>
            <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800/50">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setFormData(p => ({ ...p, gstType: 'Exclusive' }))}
                  className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${formData.gstType === 'Exclusive' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}`}
                >
                  Excl. GST
                </button>
                <button
                  onClick={() => setFormData(p => ({ ...p, gstType: 'Inclusive' }))}
                  className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${formData.gstType === 'Inclusive' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}`}
                >
                  Incl. GST
                </button>
              </div>
              <p className="text-[10px] text-slate-400 font-bold italic">GST will be added on top.</p>
            </div>
          </div>
        </div>

        {/* Section 3: Pricing & Stock */}
        <div className="pt-8 border-t border-slate-100 dark:border-slate-800">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-x-12 gap-y-8">
            <div className="md:col-span-4 space-y-5">
              <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Pricing Fields</h3>
              <Input label="MRP" placeholder="₹ 0.00" name="mrp" type="number" value={formData.mrp} onChange={handleChange} className="h-11" />
              <Input label="Sale Price" placeholder="₹ 0.00" name="salePrice" type="number" value={formData.salePrice} onChange={handleChange} className="h-11" />
              <Input label="Purchase Price" placeholder="₹ 0.00" name="purchasePrice" type="number" value={formData.purchasePrice} onChange={handleChange} className="h-11" />
            </div>
            <div className="md:col-span-4 space-y-5 border-x border-slate-50 dark:border-slate-800 px-6 relative group">
              <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Stock Management</h3>
              <Input label="Opening Stock" placeholder="0" name="openingStock" type="number" value={formData.openingStock} onChange={handleChange} className="h-11" />
              <div className="relative">
                <Select
                  label="Unit of Measure"
                  name="unit_id"
                  value={formData.unit_id}
                  onChange={handleChange}
                  options={[
                    { label: 'Select Unit', value: '' },
                    ...units.map(u => ({ label: `${u.name} (${u.short_name})`, value: u.id }))
                  ]}
                  className="h-11"
                />
                <button
                  type="button"
                  onClick={() => setShowAddUnit(true)}
                  className="absolute right-0 top-0 text-[10px] text-primary font-black uppercase tracking-widest hover:underline"
                >
                  + Add New
                </button>
              </div>
            </div>
            <div className="md:col-span-4 space-y-5">
              <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Inventory Details</h3>
              <Input label="Min Stock Alert" placeholder="0" name="minStock" type="number" value={formData.minStock} onChange={handleChange} className="h-11 border-amber-200" />
              <Input label="Barcode" placeholder="Scan or enter barcode" name="barcode" value={formData.barcode} onChange={handleChange} icon="barcode_scanner" className="h-11" />
              <Input label="Expiry Date" type="date" name="expiryDate" value={formData.expiryDate} onChange={handleChange} className="h-11 text-xs" />
            </div>
          </div>
        </div>

        {/* Section 4: Documentation & Image */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Documentation</h3>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Item Description</label>
                <textarea
                  name="description"
                  rows="3"
                  className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-800 border-0 focus:ring-2 focus:ring-primary rounded-lg text-sm transition-all outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400 resize-none"
                  placeholder="Tell us more about the product..."
                  value={formData.description}
                  onChange={handleChange}
                ></textarea>
                <Checkbox label="Print on Invoice" name="printDescription" checked={formData.printDescription} onChange={handleChange} />
              </div>
              <div className="space-y-3 pt-2">
                <Input label="Serial Number" placeholder="e.g. S/N-123456" name="serialNumber" value={formData.serialNumber} onChange={handleChange} />
                <Checkbox label="Print Serial No. on Invoice" name="printSerial" checked={formData.printSerial} onChange={handleChange} />
              </div>
            </div>
            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Item Image</h3>
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-8 flex flex-col items-center justify-center text-center group hover:border-primary/50 transition-all cursor-pointer bg-slate-50/50 dark:bg-slate-900/50 h-[220px]">
                <div className="size-12 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-slate-400 group-hover:text-primary">upload_file</span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">Click to upload or drag</p>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest font-black">PNG, JPG up to 2MB</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-modals */}
      <AddCategoryModal
        isOpen={showAddCategory}
        onClose={() => setShowAddCategory(false)}
      />
      <AddBrandModal
        isOpen={showAddBrand}
        onClose={() => setShowAddBrand(false)}
      />
      <AddUnitModal
        isOpen={showAddUnit}
        onClose={() => setShowAddUnit(false)}
      />
      <AddModelModal
        isOpen={showAddModel}
        onClose={() => setShowAddModel(false)}
      />
    </Modal>
  );
};

export default AddItemModal;



