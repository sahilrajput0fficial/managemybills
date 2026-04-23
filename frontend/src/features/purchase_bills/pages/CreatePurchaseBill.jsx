import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSuppliers } from '../../../store/slices/supplierSlice';
import { fetchItems } from '../../../store/slices/itemsSlice';
import { fetchAccounts, selectAllAccounts } from '../../../store/slices/accountSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import { createPurchaseBill } from '../../../store/slices/purchaseSlice';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { toast } from '@/lib/toast';
import CreateParty from '../../parties/components/CreateParty';
import AddItemModal from '../../inventory/components/AddItemModal';

const CreatePurchaseBill = ({ onSave, onCancel, initialBillNumber = 'PB-0001' }) => {
  const [billData, setBillData] = useState({
    billNumber: initialBillNumber,
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    vendorName: '',
    mobile: '',
    supplier_id: null,
    gstType: 'EXC', // EXC or INC
    paymentMode: 'Cash',
    accountId: '',
    amountPaid: 0,
    remark: '',
    terms: '',
    items: [
      { id: Date.now(), name: '', description: '', qty: 1, unit: 'Unit', price: 0, discount: 0, gst: 18 }
    ]
  });

  const dispatch = useDispatch();
  const accounts = useSelector(selectAllAccounts);
  const { items: suppliers = [] } = useSelector(state => state.supplier);
  const { products: inventoryItems = [] } = useSelector(state => state.items);
  const activeCompany = useSelector(selectActiveCompany);

  const [showSupplierDropdown, setShowSupplierDropdown] = useState(false);
  const [activeSearchItemId, setActiveSearchItemId] = useState(null);
  const dropdownRef = useRef(null);
  const itemDropdownRef = useRef(null);

  const [isAddSupplierModalOpen, setIsAddSupplierModalOpen] = useState(false);
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [pendingItemRowId, setPendingItemRowId] = useState(null);

  useEffect(() => {
    if (activeCompany?.id || activeCompany?._id) {
      const companyId = activeCompany.id || activeCompany._id;
      dispatch(fetchSuppliers({ page: 1, limit: 100, companyId }));
      dispatch(fetchItems({ page: 1, limit: 100, companyId }));
      dispatch(fetchAccounts(companyId));
    }
  }, [dispatch, activeCompany]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowSupplierDropdown(false);
      }
      if (itemDropdownRef.current && !itemDropdownRef.current.contains(event.target)) {
        setActiveSearchItemId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredSuppliers = useMemo(() => {
    if (!billData.vendorName || !showSupplierDropdown) return [];
    return suppliers.filter(s =>
      s.name.toLowerCase().includes(billData.vendorName.toLowerCase()) ||
      (s.mobile && s.mobile.includes(billData.vendorName))
    ).slice(0, 10);
  }, [suppliers, billData.vendorName, showSupplierDropdown]);

  const selectSupplier = (supplier) => {
    setBillData(prev => ({
      ...prev,
      vendorName: supplier.name,
      mobile: supplier.mobile || '',
      supplier_id: supplier.id || supplier._id
    }));
    setShowSupplierDropdown(false);
  };

  const selectItem = (itemId, product) => {
    setBillData(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.id === itemId
          ? {
            ...item,
            name: product.name,
            price: product.purchase_price || 0,
            unit: product.unit_short_name || 'Unit',
            gst: product.gst || 18,
            item_id: product.id
          }
          : item
      )
    }));
    setActiveSearchItemId(null);
  };

  const handleInputChange = (field, value) => {
    setBillData(prev => ({ ...prev, [field]: value }));
  };

  const handleItemChange = (id, field, value) => {
    setBillData(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const addItem = () => {
    setBillData(prev => ({
      ...prev,
      items: [...prev.items, { id: Date.now(), name: '', description: '', qty: 1, unit: 'Unit', price: 0, discount: 0, gst: 18 }]
    }));
  };

  const removeItem = (id) => {
    if (billData.items.length === 1) return;
    setBillData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }));
  };

  const totals = useMemo(() => {
    const calculatedItems = billData.items.map(item => {
      const price = parseFloat(item.price) || 0;
      const qty = parseFloat(item.qty) || 0;
      const discountPercent = parseFloat(item.discount) || 0;
      const gstPercent = parseFloat(item.gst) || 0;

      const subtotal = price * qty;
      const discountAmt = subtotal * (discountPercent / 100);
      const taxable = subtotal - discountAmt;

      let total;
      let taxAmt;

      if (billData.gstType === 'EXC') {
        taxAmt = taxable * (gstPercent / 100);
        total = taxable + taxAmt;
      } else {
        total = taxable;
        taxAmt = total - (total / (1 + gstPercent / 100));
      }

      return { ...item, taxable_amount: taxable, taxAmt, total_amount: total };
    });

    const subtotal = calculatedItems.reduce((acc, item) => acc + (parseFloat(item.price) * parseFloat(item.qty) || 0), 0);
    const totalTaxable = calculatedItems.reduce((acc, item) => acc + item.taxable_amount, 0);
    const totalGST = calculatedItems.reduce((acc, item) => acc + item.taxAmt, 0);
    const grandTotal = totalTaxable + (billData.gstType === 'EXC' ? totalGST : 0);

    return {
      items: calculatedItems,
      subtotal,
      totalTaxable,
      totalGST,
      grandTotal,
      balanceDue: grandTotal - (parseFloat(billData.amountPaid) || 0)
    };
  }, [billData.items, billData.gstType, billData.amountPaid]);

  const accountOptions = useMemo(() => {
    return [
      { label: 'Select Account', value: '' },
      ...accounts.map(acc => ({ label: `${acc.name} (₹${acc.current_balance})`, value: acc.id }))
    ];
  }, [accounts]);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();

    if (!billData.supplier_id && !billData.vendorName) {
      toast.error('Please select or enter a vendor');
      return;
    }

    const payload = {
      bill_number: billData.billNumber,
      date: billData.date,
      due_date: billData.dueDate,
      supplier_id: billData.supplier_id,
      supplier_name: billData.vendorName,
      mobile: billData.mobile,
      gst_type: billData.gstType,
      payment_mode: billData.paymentMode,
      account_id: billData.accountId,
      amount_paid: billData.amountPaid,
      subtotal: totals.subtotal,
      tax_amount: totals.totalGST,
      grand_total: totals.grandTotal,
      balance_due: totals.balanceDue,
      remark: billData.remark,
      terms: billData.terms,
      items: totals.items.map(item => ({
        ...item,
        item_id: item.item_id || null
      }))
    };

    dispatch(createPurchaseBill(payload))
      .unwrap()
      .then((res) => {
        toast.success('Purchase Bill saved successfully');
        onSave(res.data);
      })
      .catch((err) => {
        toast.error(err || 'Failed to save purchase bill');
      });
  };

  return (
    <div className="relative pb-24 min-h-full">
      {/* Top Navigation Bar */}
      <header className="sticky top-[-24px] z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 -mx-6 -mt-6 px-6 py-4 flex items-center justify-between shadow-sm transition-all duration-300">
        <div className="flex items-center gap-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-sm border border-primary/20">
            <span className="material-symbols-outlined font-bold">receipt</span>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-800 dark:text-slate-100 uppercase">New Purchase Bill</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Recording Purchase</p>
          </div>
          <div className="ml-4 px-3 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-400">
            {billData.billNumber}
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
          {/* Top Section */}
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 lg:col-span-8 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-slate-400 text-lg">groups</span>
                  <h2 className="text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400">Vendor Details</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddSupplierModalOpen(true)}
                  className="text-[10px] font-bold text-primary flex items-center gap-1.5 hover:text-primary/80 transition-colors uppercase tracking-widest border border-primary/20 px-3 py-1.5 rounded-lg bg-primary/5"
                >
                  <span className="material-symbols-outlined text-sm">person_add</span> Add New Vendor
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="relative">
                  <Input
                    label="Vendor Name"
                    placeholder="Search or add vendor"
                    icon="search"
                    className="bg-white dark:bg-slate-950"
                    value={billData.vendorName}
                    onChange={(e) => {
                      handleInputChange('vendorName', e.target.value);
                      setShowSupplierDropdown(true);
                    }}
                    onFocus={() => setShowSupplierDropdown(true)}
                    required
                  />
                  {showSupplierDropdown && filteredSuppliers.length > 0 && (
                    <div ref={dropdownRef} className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl max-h-60 overflow-y-auto">
                      {filteredSuppliers.map(supplier => (
                        <button
                          key={supplier.id || supplier._id}
                          type="button"
                          onClick={() => selectSupplier(supplier)}
                          className="w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 border-b border-slate-50 last:border-0 flex items-center justify-between"
                        >
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{supplier.name}</span>
                            <span className="text-[10px] text-slate-400 uppercase tracking-wider">{supplier.mobile || 'No Mobile'}</span>
                          </div>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setIsAddSupplierModalOpen(true)}
                        className="w-full px-4 py-3 text-left hover:bg-primary/5 transition-colors border-t border-slate-100 dark:border-slate-800 flex items-center gap-3 group"
                      >
                        <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                          <span className="material-symbols-outlined text-sm">person_add</span>
                        </div>
                        <span className="text-sm font-black text-primary uppercase tracking-widest">Add New Vendor</span>
                      </button>
                    </div>
                  )}
                </div>
                <Input
                  label="Mobile Number"
                  placeholder="Enter mobile number"
                  icon="phone"
                  className="bg-white dark:bg-slate-950"
                  value={billData.mobile}
                  onChange={(e) => handleInputChange('mobile', e.target.value)}
                />
              </div>
            </div>

            <div className="col-span-12 lg:col-span-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
              <div className="flex items-center gap-2 mb-6">
                <span className="material-symbols-outlined text-slate-400 text-lg">description</span>
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400">Bill Info</h2>
              </div>
              <div className="space-y-5">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Input
                      label="Bill Date"
                      type="date"
                      className="py-2 bg-white dark:bg-slate-950"
                      value={billData.date}
                      onChange={(e) => handleInputChange('date', e.target.value)}
                    />
                  </div>
                  <div className="flex-1">
                    <Input
                      label="Due Date"
                      type="date"
                      className="py-2 bg-white dark:bg-slate-950"
                      value={billData.dueDate}
                      onChange={(e) => handleInputChange('dueDate', e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">GST Pricing Type</label>
                  <div className="flex p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => handleInputChange('gstType', 'EXC')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-300 ${billData.gstType === 'EXC' ? 'bg-white dark:bg-slate-800 shadow-sm text-primary border border-slate-200 dark:border-slate-700' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                    >
                      EXCLUSIVE
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInputChange('gstType', 'INC')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-300 ${billData.gstType === 'INC' ? 'bg-white dark:bg-slate-800 shadow-sm text-primary border border-slate-200 dark:border-slate-700' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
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
                <h3 className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest">Purchased Items</h3>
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
                            placeholder="What was purchased? Name item..."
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
                            <div ref={itemDropdownRef} className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl max-h-60 overflow-y-auto">
                              {inventoryItems.filter(p => p.name.toLowerCase().includes(item.name.toLowerCase())).slice(0, 10).map(product => (
                                <button
                                  key={product.id}
                                  type="button"
                                  onClick={() => selectItem(item.id, product)}
                                  className="w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 border-b border-slate-50 last:border-0 flex items-center justify-between"
                                >
                                  <div className="flex flex-col">
                                    <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{product.name}</span>
                                    <span className="text-[10px] text-slate-400 uppercase">Stock: {product.stock} | Price: ₹{product.purchase_price}</span>
                                  </div>
                                </button>
                              ))}
                              <button
                                type="button"
                                onClick={() => {
                                  setPendingItemRowId(item.id);
                                  setIsAddItemModalOpen(true);
                                }}
                                className="w-full px-4 py-3 text-left hover:bg-primary/5 transition-colors border-t border-slate-100 dark:border-slate-800 flex items-center gap-3 group"
                              >
                                <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                                  <span className="material-symbols-outlined text-sm">add_box</span>
                                </div>
                                <span className="text-sm font-black text-primary uppercase tracking-widest">Add New Item</span>
                              </button>
                            </div>
                          )}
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
                        </div>
                      </td>
                      <td className="px-5 py-5 text-right">
                        <div className="relative w-full max-w-[120px] ml-auto">
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">₹</span>
                          <input
                            className="w-full bg-slate-100/50 dark:bg-slate-950/50 border border-transparent focus:border-primary/30 focus:bg-white dark:focus:bg-slate-900 rounded-md py-1.5 pl-5 pr-2 text-sm text-right font-bold text-slate-800 dark:text-white outline-none transition-all"
                            type="number"
                            value={item.price}
                            onChange={(e) => handleItemChange(item.id, 'price', e.target.value)}
                          />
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
                        {item.taxable_amount.toFixed(2)}
                      </td>
                      <td className="px-5 py-5 text-right font-bold text-slate-900 dark:text-white tabular-nums">
                        {item.total_amount.toFixed(2)}
                      </td>
                      <td className="px-5 py-5 text-center">
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-all opacity-0 group-hover:opacity-100"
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
            <div className="col-span-12 lg:col-span-7 space-y-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
                <div className="flex items-center gap-2 mb-6">
                  <span className="material-symbols-outlined text-slate-400 text-lg">payments</span>
                  <h2 className="text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400">Payment Details</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Select
                    label="Payment Mode"
                    value={billData.paymentMode}
                    onChange={(e) => handleInputChange('paymentMode', e.target.value)}
                    options={[
                      { label: 'Cash', value: 'Cash' },
                      { label: 'Bank Transfer', value: 'Bank Transfer' },
                      { label: 'UPI', value: 'UPI' },
                      { label: 'Cheque', value: 'Cheque' }
                    ]}
                  />
                  <div className="space-y-4">
                    <Select
                      label="Select Account"
                      value={billData.accountId}
                      onChange={(e) => handleInputChange('accountId', e.target.value)}
                      options={accountOptions}
                    />
                    <Input
                      label="Amount Paid"
                      type="number"
                      className="text-right font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50/30 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800/50"
                      icon="account_balance_wallet"
                      value={billData.amountPaid}
                      onChange={(e) => handleInputChange('amountPaid', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-slate-400 text-sm">chat_bubble</span>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Internal Remarks</label>
                  </div>
                  <textarea
                    className="w-full bg-slate-100/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:border-primary/30 focus:bg-white dark:focus:bg-slate-900 rounded-xl text-sm p-4 outline-none text-slate-700 dark:text-slate-200 placeholder-slate-400 resize-none transition-all duration-300 shadow-inner"
                    placeholder="Notes about this purchase..."
                    rows="4"
                    value={billData.remark}
                    onChange={(e) => handleInputChange('remark', e.target.value)}
                  ></textarea>
                </div>
              </div>
            </div>

            <div className="col-span-12 lg:col-span-5">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden transition-all duration-300">
                <div className="p-6 space-y-5">
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                    <span>Subtotal Amount</span>
                    <span className="text-slate-900 dark:text-white tabular-nums">₹ {totals.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                    <span>Total Tax ({billData.gstType})</span>
                    <span className="text-slate-900 dark:text-white tabular-nums">+ ₹ {totals.totalGST.toFixed(2)}</span>
                  </div>
                  <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-between items-end">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Payable</p>
                    </div>
                    <div className="text-right">
                      <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter tabular-nums">₹ {totals.grandTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-emerald-500 p-6 flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-white/70 uppercase tracking-widest">Balance Due</span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-white tabular-nums">₹ {totals.balanceDue.toFixed(2)}</span>
                  </div>
                </div>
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
            <div className="flex items-center gap-4">
              <Button type="button" variant="outline" onClick={onCancel} className="uppercase tracking-widest text-[10px] h-11 px-6 rounded-xl">Discard</Button>
              <Button
                type="submit"
                variant="primary"
                className="w-48 h-11 shadow-lg shadow-primary/25 uppercase tracking-[0.2em] text-[10px] font-black rounded-xl"
              >
                <span className="material-symbols-outlined text-lg mr-2">check_circle</span>
                Save Bill
              </Button>
            </div>
          </footer>
        </form>
        <CreateParty
          isOpen={isAddSupplierModalOpen}
          onClose={() => setIsAddSupplierModalOpen(false)}
          type="Supplier"
          onSave={(newVendor) => {
            selectSupplier(newVendor);
            setIsAddSupplierModalOpen(false);
            toast.success('Vendor added successfully!');
          }}
        />

        <AddItemModal
          isOpen={isAddItemModalOpen}
          onClose={() => setIsAddItemModalOpen(false)}
          onSave={(newItem) => {
            if (pendingItemRowId) {
              selectItem(pendingItemRowId, newItem);
            }
            setIsAddItemModalOpen(false);
            setPendingItemRowId(null);
            toast.success('Item added successfully!');
          }}
        />
      </div>
    </div>
  );
};

export default CreatePurchaseBill;



