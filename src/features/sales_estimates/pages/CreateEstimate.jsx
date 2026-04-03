import { useState, useEffect, useMemo, useRef } from "react"
import CreateParty from "../../parties/components/CreateParty";
import AddItemModal from "../../inventory/components/AddItemModal";
import { useDispatch, useSelector } from 'react-redux';
import { addSalesEstimate } from '../../../store/slices/salesEstimateSlice';
import { fetchCustomers } from '../../../store/slices/customerSlice';
import { fetchItems } from '../../../store/slices/itemsSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { toast } from 'react-hot-toast';
const CreateEstimate = ({ onSave, onCancel, initialEstimateNumber = 'EST-0001' }) => {
  const dispatch = useDispatch();
  const { items: customers = [] } = useSelector(state => state.customer);
  const { products: inventoryItems = [] } = useSelector(state => state.items);
  const activeCompany = useSelector(selectActiveCompany);

  const [estimateData, setEstimateData] = useState({
    estimateNumber: initialEstimateNumber,
    date: new Date().toISOString().split('T')[0],
    expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    customerName: '',
    mobile: '',
    gstType: 'EXC', // EXC or INC
    remark: '',
    terms: '',
    customerId: null,
    items: [
      { id: Date.now(), name: '', description: '', qty: 1, unit: 'Unit', price: 0, discount: 0, gst: 18, itemId: null }
    ]
  });

  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [activeSearchItemId, setActiveSearchItemId] = useState(null);
  const [isCreatePartyOpen, setIsCreatePartyOpen] = useState(false);
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [clickedRowId, setClickedRowId] = useState(null);
  const dropdownRef = useRef(null);
  const itemDropdownRef = useRef(null);

  useEffect(() => {
    if (activeCompany?.id || activeCompany?._id) {
      const companyId = activeCompany.id || activeCompany._id;
      dispatch(fetchCustomers({ page: 1, limit: 100, companyId }));
      dispatch(fetchItems({ page: 1, limit: 100, companyId }));
    }
  }, [dispatch, activeCompany]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowCustomerDropdown(false);
      }
      if (itemDropdownRef.current && !itemDropdownRef.current.contains(event.target)) {
        setActiveSearchItemId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredCustomers = useMemo(() => {
    if (!estimateData.customerName || !showCustomerDropdown) return [];
    return customers.filter(c =>
      c.name.toLowerCase().includes(estimateData.customerName.toLowerCase()) ||
      (c.mobile && c.mobile.includes(estimateData.customerName))
    ).slice(0, 10);
  }, [customers, estimateData.customerName, showCustomerDropdown]);

  const selectCustomer = (customer) => {
    setEstimateData(prev => ({
      ...prev,
      customerName: customer.name,
      mobile: customer.mobile || '',
      customerId: customer.id || customer._id
    }));
    setShowCustomerDropdown(false);
  };

  const selectItem = (itemId, product) => {
    setEstimateData(prev => ({
      ...prev,
      items: prev.items.map(item => 
        item.id === itemId 
          ? { 
              ...item, 
              name: product.name, 
              price: product.sale_price, 
              unit: product.unit_short_name || 'Unit',
              gst: (product.gst !== undefined && product.gst !== null) ? parseFloat(product.gst) : 18,
              itemId: product.id 
            } 
          : item
      )
    }));
    setActiveSearchItemId(null);
  };

  const handlePartyCreated = (newParty) => {
    setEstimateData(prev => ({
      ...prev,
      customerName: newParty.name,
      mobile: newParty.mobile || '',
      customerId: newParty.id || newParty._id
    }));
    setIsCreatePartyOpen(false);
    setShowCustomerDropdown(false);
    dispatch(fetchCustomers({ page: 1, limit: 100, companyId: activeCompany.id || activeCompany._id }));
  };

  const handleItemCreated = (newItem) => {
    if (clickedRowId) {
      selectItem(clickedRowId, newItem);
    }
    setIsAddItemOpen(false);
    setClickedRowId(null);
    dispatch(fetchItems({ page: 1, limit: 100, companyId: activeCompany.id || activeCompany._id }));
  };

  const handleInputChange = (field, value) => {
    setEstimateData(prev => ({ ...prev, [field]: value }));
  };

  const handleItemChange = (id, field, value) => {
    setEstimateData(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const addItem = () => {
    setEstimateData(prev => ({
      ...prev,
      items: [...prev.items, { id: Date.now(), name: '', description: '', qty: 1, unit: 'Unit', price: 0, discount: 0, gst: 18 }]
    }));
  };

  const removeItem = (id) => {
    if (estimateData.items.length === 1) return;
    setEstimateData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }));
  };

  const totals = useMemo(() => {
    const calculatedItems = estimateData.items.map(item => {
      const price = parseFloat(item.price) || 0;
      const qty = parseFloat(item.qty) || 0;
      const discountPercent = parseFloat(item.discount) || 0;
      const gstPercent = parseFloat(item.gst) || 0;

      const subtotal = price * qty;
      const discountAmt = subtotal * (discountPercent / 100);
      const taxable = subtotal - discountAmt;
      
      let total;
      let taxAmt;
      
      if (estimateData.gstType === 'EXC') {
        taxAmt = taxable * (gstPercent / 100);
        total = taxable + taxAmt;
      } else {
        total = taxable;
        taxAmt = total - (total / (1 + gstPercent / 100));
      }

      return { ...item, taxable, taxAmt, total };
    });

    const subtotal = calculatedItems.reduce((acc, item) => acc + (parseFloat(item.price) * parseFloat(item.qty) || 0), 0);
    const totalTaxable = calculatedItems.reduce((acc, item) => acc + item.taxable, 0);
    const totalGST = calculatedItems.reduce((acc, item) => acc + item.taxAmt, 0);
    const grandTotal = totalTaxable + (estimateData.gstType === 'EXC' ? totalGST : 0);

    return {
      items: calculatedItems,
      subtotal,
      totalTaxable,
      totalGST,
      grandTotal
    };
  }, [estimateData.items, estimateData.gstType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        estimate_number: estimateData.estimateNumber,
        customer_id: estimateData.customerId,
        customer_name: estimateData.customerName,
        mobile: estimateData.mobile,
        date: estimateData.date,
        expiry_date: estimateData.expiryDate,
        gst_type: estimateData.gstType,
        subtotal: totals.subtotal,
        tax_amount: totals.totalGST,
        grand_total: totals.grandTotal,
        remark: estimateData.remark,
        terms: estimateData.terms,
        items: totals.items.map(item => ({
          item_id: item.itemId,
          name: item.name,
          description: item.description,
          qty: item.qty,
          unit: item.unit,
          price: item.price,
          discount: item.discount,
          gst: item.gst,
          taxable_amount: item.taxable,
          total_amount: item.total
        }))
      };

      const result = await dispatch(addSalesEstimate(payload)).unwrap();
      toast.success('Sales Estimate saved successfully!');
      onSave(result);
    } catch (err) {
      toast.error(err.message || 'Failed to save sales estimate');
    }
  };

  return (
    <div className="relative pb-24 min-h-full">
      {/* Top Navigation Bar - Sticky to parent scroll container */}
      <header className="sticky top-[-24px] z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 -mx-6 -mt-6 px-6 py-4 flex items-center justify-between shadow-sm transition-all duration-300">
        <div className="flex items-center gap-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-sm border border-primary/20">
            <span className="material-symbols-outlined font-bold">request_quote</span>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-800 dark:text-slate-100 uppercase">New Sales Estimate</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Quotation Mode</p>
          </div>
          <div className="ml-4 px-3 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-400">
            {estimateData.estimateNumber}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            type="button" 
            onClick={onCancel}
            className="flex items-center gap-2 px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-500 dark:text-slate-400 transition-all font-bold text-[10px] uppercase tracking-widest"
          >
            <span className="material-symbols-outlined text-lg">close</span>
            Close
          </button>
        </div>
      </header>

      <div className="mt-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <form onSubmit={handleSubmit} className="space-y-6">
        {/* Top Section: Party & Estimate Info */}
        <div className="grid grid-cols-12 gap-6">
          {/* Party Details */}
          <div className="col-span-12 lg:col-span-8 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-slate-400 text-lg">groups</span>
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400">Party Details</h2>
              </div>
              <button 
                type="button"
                onClick={() => setIsCreatePartyOpen(true)}
                className="text-[10px] font-bold text-primary flex items-center gap-1.5 hover:text-primary/80 transition-colors uppercase tracking-widest border border-primary/20 px-3 py-1.5 rounded-lg bg-primary/5"
              >
                <span className="material-symbols-outlined text-sm">person_add</span> Add New Party
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="relative">
                <Input
                  label="Customer Name"
                  placeholder="Search or add customer"
                  icon="search"
                  className="bg-white dark:bg-slate-950"
                  value={estimateData.customerName}
                  onChange={(e) => {
                    handleInputChange('customerName', e.target.value);
                    setShowCustomerDropdown(true);
                  }}
                  onFocus={() => setShowCustomerDropdown(true)}
                  required
                />
                {showCustomerDropdown && filteredCustomers.length > 0 && (
                  <div
                    ref={dropdownRef}
                    className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden max-h-60 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200"
                  >
                    {filteredCustomers.map(customer => (
                      <button
                        key={customer.id || customer._id}
                        type="button"
                        onClick={() => selectCustomer(customer)}
                        className="w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors border-b border-slate-50 dark:border-slate-800 last:border-0 flex items-center justify-between group"
                      >
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-primary transition-colors">{customer.name}</span>
                          <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{customer.mobile || 'No Mobile'}</span>
                        </div>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setIsCreatePartyOpen(true)}
                      className="w-full px-4 py-3 text-left hover:bg-primary/5 transition-colors border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-primary group"
                    >
                      <span className="material-symbols-outlined text-sm group-hover:rotate-90 transition-transform">person_add</span>
                      <span className="text-xs font-bold uppercase tracking-widest">Add New Customer</span>
                    </button>
                  </div>
                )}
              </div>
              <Input
                label="Mobile Number"
                placeholder="Enter mobile number"
                icon="phone"
                className="bg-white dark:bg-slate-950"
                value={estimateData.mobile}
                onChange={(e) => handleInputChange('mobile', e.target.value)}
              />
            </div>
          </div>

          {/* Estimate Info */}
          <div className="col-span-12 lg:col-span-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-slate-400 text-lg">calendar_month</span>
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400">Estimate Info</h2>
            </div>
            <div className="space-y-5">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Input
                    label="Date"
                    type="date"
                    className="py-2 bg-white dark:bg-slate-950"
                    value={estimateData.date}
                    onChange={(e) => handleInputChange('date', e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <Input
                    label="Expiry Date"
                    type="date"
                    className="py-2 bg-white dark:bg-slate-950"
                    value={estimateData.expiryDate}
                    onChange={(e) => handleInputChange('expiryDate', e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">GST Pricing Type</label>
                <div className="flex p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                  <button 
                    type="button"
                    onClick={() => handleInputChange('gstType', 'EXC')}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-300 ${estimateData.gstType === 'EXC' ? 'bg-white dark:bg-slate-800 shadow-sm text-primary border border-slate-200 dark:border-slate-700' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                  >
                    EXCLUSIVE
                  </button>
                  <button 
                    type="button"
                    onClick={() => handleInputChange('gstType', 'INC')}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-300 ${estimateData.gstType === 'INC' ? 'bg-white dark:bg-slate-800 shadow-sm text-primary border border-slate-200 dark:border-slate-700' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                  >
                    INCLUSIVE
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Line Items Section */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors duration-300">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-slate-400 text-lg">list_alt</span>
              <h3 className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest">Pricing & Line Items</h3>
            </div>
            <div className="flex items-center gap-4 bg-white dark:bg-slate-950 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className={`text-[10px] font-bold tracking-widest transition-colors duration-300 ${estimateData.gstType === 'EXC' ? 'text-primary' : 'text-slate-400'}`}>GST EXCLUSIVE</span>
              <label className="relative inline-flex items-center cursor-pointer scale-90">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={estimateData.gstType === 'INC'} 
                  onChange={(e) => handleInputChange('gstType', e.target.checked ? 'INC' : 'EXC')}
                />
                <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-slate-600 peer-checked:bg-primary"></div>
              </label>
              <span className={`text-[10px] font-bold tracking-widest transition-colors duration-300 ${estimateData.gstType === 'INC' ? 'text-primary' : 'text-slate-400'}`}>GST INCLUSIVE</span>
            </div>
          </div>
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[1100px]">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-800/80 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <th className="px-5 py-4 w-12 text-center">#</th>
                  <th className="px-5 py-4">Item Details</th>
                  <th className="px-5 py-4 w-28 text-center">Qty / Unit</th>
                  <th className="px-5 py-4 w-32 text-right">Unit Price</th>
                  <th className="px-5 py-4 w-20 text-center">Disc%</th>
                  <th className="px-5 py-4 w-24 text-center">GST%</th>
                  <th className="px-5 py-4 w-28 text-right">Taxable</th>
                  <th className="px-5 py-4 w-32 text-right">Total</th>
                  <th className="px-5 py-4 w-14 text-center"></th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-slate-100 dark:divide-slate-800/50">
                {totals.items.map((item, index) => (
                  <tr key={item.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all duration-300">
                    <td className="px-5 py-5 text-center text-slate-400 font-bold text-xs">{index + 1}</td>
                    <td className="px-5 py-5">
                      <div className="space-y-1 relative">
                        <input 
                          className="w-full bg-transparent border-none p-0 focus:ring-0 text-sm font-bold text-slate-800 dark:text-white placeholder:text-slate-300" 
                          placeholder="What was sold? Name item..."
                          type="text" 
                          value={item.name}
                          onChange={(e) => {
                            handleItemChange(item.id, 'name', e.target.value);
                            setActiveSearchItemId(item.id);
                          }}
                          onFocus={() => setActiveSearchItemId(item.id)}
                          required
                        />
                        {activeSearchItemId === item.id && item.name && (
                          <div
                            ref={itemDropdownRef}
                            className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden max-h-60 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200 left-0"
                          >
                            {inventoryItems
                              .filter(p => p.name.toLowerCase().includes(item.name.toLowerCase()) || (p.sku && p.sku.toLowerCase().includes(item.name.toLowerCase())))
                              .slice(0, 10)
                              .map(product => (
                                <button
                                  key={product.id}
                                  type="button"
                                  onClick={() => selectItem(item.id, product)}
                                  className="w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors border-b border-slate-50 dark:border-slate-800 last:border-0 flex items-center justify-between group"
                                >
                                  <div className="flex flex-col">
                                    <span className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-primary transition-colors">{product.name}</span>
                                    <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                                      SKU: {product.sku || 'N/A'} | Price: ₹{product.sale_price}
                                    </span>
                                  </div>
                                </button>
                              ))
                            }
                            <button
                              type="button"
                              onClick={() => {
                                setClickedRowId(item.id);
                                setIsAddItemOpen(true);
                              }}
                              className="w-full px-4 py-3 text-left hover:bg-primary/5 transition-colors border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-primary group"
                            >
                              <span className="material-symbols-outlined text-sm group-hover:rotate-90 transition-transform">add_circle</span>
                              <span className="text-xs font-bold uppercase tracking-widest">Add New Item</span>
                            </button>
                          </div>
                        )}
                        <input 
                          className="w-full bg-transparent border-none p-0 focus:ring-0 text-[11px] text-slate-400 dark:text-slate-500 font-medium placeholder:text-slate-300 italic" 
                          placeholder="Add a short description (optional)"
                          type="text" 
                          value={item.description}
                          onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-5">
                      <div className="flex flex-col items-center gap-1">
                        <input 
                          className="w-full bg-slate-100/50 dark:bg-slate-950/50 border border-transparent focus:border-primary/30 focus:bg-white dark:focus:bg-slate-900 rounded-md py-1 px-2 text-sm text-center font-bold text-slate-700 dark:text-slate-200 outline-none transition-all" 
                          type="number" 
                          value={item.qty}
                          onChange={(e) => handleItemChange(item.id, 'qty', e.target.value)}
                        />
                        <select 
                          className="w-full bg-transparent border-none p-0 focus:ring-0 text-[10px] text-center font-black text-slate-400 hover:text-primary transition-colors cursor-pointer uppercase tracking-tighter"
                          value={item.unit}
                          onChange={(e) => handleItemChange(item.id, 'unit', e.target.value)}
                        >
                          <option>Unit</option>
                          <option>Month</option>
                          <option>Hour</option>
                          <option>Kg</option>
                          <option>Pcs</option>
                        </select>
                      </div>
                    </td>
                    <td className="px-5 py-5 text-right">
                      <div className="flex flex-col items-end gap-1">
                        <div className="relative w-full max-w-[120px]">
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">₹</span>
                          <input 
                            className="w-full bg-slate-100/50 dark:bg-slate-950/50 border border-transparent focus:border-primary/30 focus:bg-white dark:focus:bg-slate-900 rounded-md py-1.5 pl-5 pr-2 text-sm text-right font-bold text-slate-800 dark:text-white outline-none transition-all" 
                            type="number" 
                            value={item.price}
                            onChange={(e) => handleItemChange(item.id, 'price', e.target.value)}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-5 text-center">
                      <input 
                        className="w-14 bg-slate-100/50 dark:bg-slate-950/50 border border-transparent focus:border-primary/30 focus:bg-white dark:focus:bg-slate-900 rounded-md py-1.5 px-1 text-sm text-center font-bold text-slate-600 dark:text-slate-400 outline-none transition-all" 
                        type="number" 
                        value={item.discount}
                        onChange={(e) => handleItemChange(item.id, 'discount', e.target.value)}
                      />
                    </td>
                    <td className="px-5 py-5 text-center">
                      <select 
                        className="w-16 bg-slate-100/50 dark:bg-slate-950/50 border border-transparent focus:border-primary/30 focus:bg-white dark:focus:bg-slate-900 rounded-md py-1.5 px-1 text-sm text-center font-bold text-slate-600 dark:text-slate-400 outline-none transition-all cursor-pointer"
                        value={item.gst}
                        onChange={(e) => handleItemChange(item.id, 'gst', e.target.value)}
                      >
                        <option value="0">0%</option>
                        <option value="5">5%</option>
                        <option value="12">12%</option>
                        <option value="18">18%</option>
                        <option value="28">28%</option>
                      </select>
                    </td>
                    <td className="px-5 py-5 text-right font-medium text-slate-500 dark:text-slate-400 text-xs tabular-nums">
                      {item.taxable.toFixed(2)}
                    </td>
                    <td className="px-5 py-5 text-right font-bold text-slate-900 dark:text-white tabular-nums">
                      {item.total.toFixed(2)}
                    </td>
                    <td className="px-5 py-5 text-center">
                      <button 
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                        title="Remove Item"
                      >
                        <span className="material-symbols-outlined text-xl">delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-5 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800">
            <button 
              type="button"
              onClick={addItem}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-slate-500 hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-all w-full justify-center group"
            >
              <span className="material-symbols-outlined text-lg group-hover:rotate-90 transition-transform">add_circle</span>
              <span className="text-xs font-black uppercase tracking-widest">Add New Line Item</span>
            </button>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-12 gap-6 pb-20">
          {/* Remarks & Terms */}
          <div className="col-span-12 lg:col-span-7 space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-slate-400 text-sm">chat_bubble</span>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Internal Remarks</label>
                  </div>
                  <textarea 
                    className="w-full bg-slate-100/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:border-primary/30 focus:bg-white dark:focus:bg-slate-900 rounded-xl text-sm p-4 outline-none text-slate-700 dark:text-slate-200 placeholder-slate-400 resize-none transition-all duration-300 shadow-inner" 
                    placeholder="Reference notes for your team..." 
                    rows="4"
                    value={estimateData.remark}
                    onChange={(e) => handleInputChange('remark', e.target.value)}
                  ></textarea>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-slate-400 text-sm">gavel</span>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Terms & Conditions</label>
                  </div>
                  <textarea 
                    className="w-full bg-slate-100/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:border-primary/30 focus:bg-white dark:focus:bg-slate-900 rounded-xl text-sm p-4 outline-none text-slate-700 dark:text-slate-200 placeholder-slate-400 resize-none transition-all duration-300 shadow-inner" 
                    placeholder="Standard quotation validity terms..." 
                    rows="4"
                    value={estimateData.terms}
                    onChange={(e) => handleInputChange('terms', e.target.value)}
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-5">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden transition-all duration-300 ring-1 ring-slate-200/50 dark:ring-slate-800/50">
              <div className="p-6 space-y-5">
                <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                  <span>Subtotal Amount</span>
                  <span className="text-slate-900 dark:text-white tabular-nums">₹ {totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                  <span>Taxable Value</span>
                  <span className="text-slate-900 dark:text-white tabular-nums">₹ {totals.totalTaxable.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                  <span>Total Tax ({estimateData.gstType})</span>
                  <span className="text-slate-900 dark:text-white tabular-nums">+ ₹ {totals.totalGST.toFixed(2)}</span>
                </div>
                <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-between items-end">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Grand Total</p>
                    <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded uppercase">Quotation</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Total Quote</span>
                    <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter tabular-nums">₹ {totals.grandTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              <div className="bg-emerald-500 p-6 flex justify-between items-center transition-all duration-300 relative overflow-hidden group">
                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                <div className="relative z-10 flex flex-col">
                  <span className="text-[10px] font-black text-white/70 uppercase tracking-widest">Quotation Balance</span>
                  <span className="text-sm font-bold text-white">Total Estimate</span>
                </div>
                <div className="relative z-10 text-right">
                  <span className="text-2xl font-black text-white tabular-nums">₹ {totals.grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            <div className="mt-6 p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center gap-3">
              <span className="material-symbols-outlined text-slate-400">info</span>
              <p className="text-[10px] font-medium text-slate-500 leading-relaxed uppercase tracking-wider">
                This is a commercial quotation. GST compliance is automatically validated based on pricing type.
              </p>
            </div>
          </div>
        </div>

        {/* Fixed Footer Bar */}
        <footer className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 px-8 py-4 flex items-center justify-between z-50 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)]">
          <div className="hidden lg:flex items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <kbd className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded border-b-2 border-slate-300 dark:border-slate-700 text-[10px] font-black text-slate-600 dark:text-slate-300">CTRL</kbd>
                <span className="text-slate-400 font-bold">+</span>
                <kbd className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded border-b-2 border-slate-300 dark:border-slate-700 text-[10px] font-black text-slate-600 dark:text-slate-300">S</kbd>
              </div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quick Save</span>
            </div>
            <div className="w-px h-4 bg-slate-200 dark:bg-slate-800"></div>
            <div className="flex items-center gap-3">
              <kbd className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded border-b-2 border-slate-300 dark:border-slate-700 text-[10px] font-black text-slate-600 dark:text-slate-300">ESC</kbd>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Discard</span>
            </div>
          </div>
          <div className="flex items-center gap-4 w-full lg:w-auto">
            <div className="flex items-center gap-2 flex-1 lg:flex-none">
              <Button 
                type="button"
                variant="secondary"
                className="flex-1 lg:flex-none uppercase tracking-widest text-[10px] h-11 px-6 rounded-xl border-slate-200 dark:border-slate-700 shadow-sm"
              >
                <span className="material-symbols-outlined text-lg">share</span> Share
              </Button>
              <Button 
                type="button"
                variant="secondary"
                className="flex-1 lg:flex-none uppercase tracking-widest text-[10px] h-11 px-6 rounded-xl border-slate-200 dark:border-slate-700 shadow-sm"
              >
                <span className="material-symbols-outlined text-lg">picture_as_pdf</span> PDF
              </Button>
            </div>
            <Button 
              type="submit"
              variant="primary" 
              className="w-full lg:w-48 h-11 shadow-lg shadow-primary/25 uppercase tracking-[0.2em] text-[10px] font-black rounded-xl"
            >
              <span className="material-symbols-outlined text-lg">check_circle</span> Save & Send Estimate
            </Button>
          </div>
        </footer>
      </form>
      </div>

      <CreateParty 
        isOpen={isCreatePartyOpen}
        onClose={() => setIsCreatePartyOpen(false)}
        onSuccess={handlePartyCreated}
        type="customer"
      />

      <AddItemModal 
        isOpen={isAddItemOpen}
        onClose={() => setIsAddItemOpen(false)}
        onSuccess={handleItemCreated}
      />
    </div>
  );
};

export default CreateEstimate;



