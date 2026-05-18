import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCustomers } from '../../../store/slices/customerSlice';
import { fetchItems } from '../../../store/slices/itemsSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import { fetchAccounts, selectAllAccounts } from '../../../store/slices/accountSlice';
import formatCurrency from "../../../utils/formatCurrency"
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { toast } from '@/lib/toast';
import { generateInvoicePDF } from '../../../utils/pdfGenerator';
import InvoiceDocument from '../components/InvoiceDocument';
import CreateParty from "../../parties/components/CreateParty";
import AddItemModal from '../../inventory/components/AddItemModal';
import Loader from '../../../components/ui/Loader';
import { isIntraState, STATE_GST_CODES } from '../../../utils/gstUtils';
import { INDIAN_STATES } from '../../../constants/parties';
import CreateBankAccountModal from '../../accounts/components/modals/CreateBankAccountModal';

const CreateInvoice = ({
  mode = 'create',
  id = null,
  onSave,
  onCancel,
  initialInvoiceNumber = 'INV-0001'
}) => {
  const isViewMode = mode === 'view';
  const isEditMode = mode === 'edit';
  const isDuplicateMode = mode === 'duplicate';

  const [invoiceData, setInvoiceData] = useState({
    invoiceNumber: initialInvoiceNumber,
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    customerName: '',
    mobile: '',
    gstType: 'EXC', // EXC or INC
    paymentMode: 'Cash',
    accountId: '',
    amountPaid: 0,
    remark: '',
    terms: '',
    customerId: null,
    placeOfSupply: '', // Selection of state
    items: [
      { id: Date.now(), name: '', description: '', qty: 1, unit: 'Unit', price: 0, discount: 0, gst: 18, cgst: 0, sgst: 0, igst: 0, cess: 0 }
    ]
  });

  const [isLoading, setIsLoading] = useState(false);

  const dispatch = useDispatch();
  const accounts = useSelector(selectAllAccounts);
  const { items: customers = [] } = useSelector(state => state.customer);
  const { products: inventoryItems = [] } = useSelector(state => state.items);
  const activeCompany = useSelector(selectActiveCompany);

  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [activeSearchItemId, setActiveSearchItemId] = useState(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const dropdownRef = useRef(null);
  const itemDropdownRef = useRef(null);

  const [isAddCustomerModalOpen, setIsAddCustomerModalOpen] = useState(false);
  const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [pendingItemRowId, setPendingItemRowId] = useState(null);

  const handleDownloadPDF = async () => {
    try {
      setIsGeneratingPDF(true);
      // Small timeout to allow React to render the hidden component
      setTimeout(async () => {
        try {
          // Use settings from company model, fall back to modern
          const settings = activeCompany?.invoice_settings || {};
          const templateId = settings.templateId || 'modern';
          const visibility = settings.visibility || {
            logo: true,
            businessDetails: true,
            taxSummary: true,
            upiQr: false,
            terms: true,
            notes: true,
            bankDetails: true,
            signature: true
          };

          await generateInvoicePDF(invoiceData, activeCompany, templateId, visibility);
          toast.success('Draft PDF generated!');
        } catch (error) {
          console.error(error);
          toast.error('Failed to generate PDF');
        } finally {
          setIsGeneratingPDF(false);
        }
      }, 500);
    } catch (error) {
      toast.error('Error preparing PDF');
    }
  };

  useEffect(() => {
    if (activeCompany?.id || activeCompany?._id) {
      const companyId = activeCompany.id || activeCompany._id;
      dispatch(fetchCustomers({ page: 1, limit: 100, companyId }));
      dispatch(fetchItems({ page: 1, limit: 100, companyId }));
      dispatch(fetchAccounts(companyId));
    }
  }, [dispatch, activeCompany]);

  // Fetch invoice data for edit/view/duplicate modes
  useEffect(() => {
    if ((isEditMode || isViewMode || isDuplicateMode) && id) {
      const loadInvoice = async () => {
        try {
          setIsLoading(true);
          const { fetchInvoiceById } = await import('../../../store/slices/invoiceSlice');
          const result = await dispatch(fetchInvoiceById(id)).unwrap();

          if (result) {
            console.log(result);
            setInvoiceData({
              ...result,
              invoiceNumber: isDuplicateMode ? `COPY-${result.invoice_number}` : result.invoice_number,
              date: isDuplicateMode ? new Date().toISOString().split('T')[0] : result.date?.split('T')[0],
              dueDate: result.due_date?.split('T')[0],
              customerName: result.customer_name,
              gstType: result.gst_type,
              paymentMode: result.payment_mode,
              accountId: result.account_id,
              amountPaid: isDuplicateMode ? 0 : result.amount_paid,
              placeOfSupply: result.place_of_supply || '',
              items: result.items.map(item => ({
                ...item,
                id: item.id || Date.now() + Math.random(),
                qty: parseFloat(item.qty),
                price: parseFloat(item.price),
                discount: parseFloat(item.discount),
                gst: parseFloat(item.gst),
                itemId: item.item_id
              }))
            });
          }
        } catch (error) {
          console.error(error);
          toast.error("Failed to load invoice data");
          onCancel();
        } finally {
          setIsLoading(false);
        }
      };
      loadInvoice();
    }
  }, [id, mode, dispatch]);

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

  useEffect(() => {
    document.body.classList.add('form-mode-active');
    return () => document.body.classList.remove('form-mode-active');
  }, []);

  const filteredCustomers = useMemo(() => {
    if (!invoiceData.customerName || !showCustomerDropdown) return [];
    return customers.filter(c =>
      c.name.toLowerCase().includes(invoiceData.customerName.toLowerCase()) ||
      (c.mobile && c.mobile.includes(invoiceData.customerName))
    ).slice(0, 10);
  }, [customers, invoiceData.customerName, showCustomerDropdown]);

  const selectCustomer = (customer) => {
    if (isViewMode) return;
    setInvoiceData(prev => ({
      ...prev,
      customerName: customer.name,
      mobile: customer.mobile || '',
      customerId: customer.id || customer._id,
      placeOfSupply: customer.place_of_supply || prev.placeOfSupply
    }));
    setShowCustomerDropdown(false);
  };

  const selectItem = (itemId, product) => {
    if (isViewMode) return;
    setInvoiceData(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.id === itemId
          ? {
            ...item,
            name: product.name,
            price: product.sale_price,
            unit: product.unit_short_name || 'Unit',
            gst: (product.gst !== undefined && product.gst !== null) ? parseFloat(product.gst) : 18,
            hsn: product.hsn || '',
            itemId: product.id // Store the actual inventory item ID
          }
          : item
      )
    }));
    setActiveSearchItemId(null);
  };

  const handleInputChange = (field, value) => {
    if (isViewMode) return;
    setInvoiceData(prev => ({ ...prev, [field]: value }));
  };

  const handleItemChange = (id, field, value) => {
    if (isViewMode) return;
    // Prevent negative values for numeric fields
    const numericFields = ['qty', 'price', 'discount', 'gst'];
    if (numericFields.includes(field)) {
      const numValue = parseFloat(value);
      if (!isNaN(numValue) && numValue < 0) {
        return; // Do not update if value is negative
      }
    }

    setInvoiceData(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const addItem = () => {
    if (isViewMode) return;
    setInvoiceData(prev => ({
      ...prev,
      items: [...prev.items, { id: Date.now(), name: '', description: '', qty: 1, unit: 'Unit', hsn: '', price: 0, discount: 0, gst: 18 }]
    }));
  };

  const removeItem = (id) => {
    if (isViewMode || invoiceData.items.length === 1) return;
    setInvoiceData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }));
  };

  const totals = useMemo(() => {
    const companyState = activeCompany?.state;
    const supplyState = invoiceData.placeOfSupply;
    const isIntra = isIntraState(companyState, supplyState);
    const isInclusive = invoiceData.gstType === 'INC';

    const calculatedItems = invoiceData.items.map(item => {
      const price = parseFloat(item.price) || 0;
      const qty = parseFloat(item.qty) || 0;
      const discountPercent = parseFloat(item.discount) || 0;
      const gstPercent = parseFloat(item.gst) || 0;

      // New Standard Flow:
      // 1. Gross Subtotal
      const grossLineTotal = price * qty;

      // 2. Taxable Discount (Percentage of gross price)
      const lineWeight = isInclusive ? (1 + (gstPercent / 100)) : 1;
      const grossTaxablePrice = price / lineWeight;
      const grossTaxableLineAmount = grossTaxablePrice * qty;
      const taxableDiscount = grossTaxableLineAmount * (discountPercent / 100);

      // 3. Taxable Value (Subtotal - Discount)
      const taxableAmount = grossTaxableLineAmount - taxableDiscount;

      // 4. GST Calculation
      const totalGST = taxableAmount * (gstPercent / 100);

      // 5. Line Total (Final payable after tax)
      const lineTotal = taxableAmount + totalGST;

      // Granular Tax Split
      let cgst = 0, sgst = 0, igst = 0;
      if (isIntra) {
        cgst = totalGST / 2;
        sgst = totalGST / 2;
        igst = 0;
      } else {
        cgst = 0;
        sgst = 0;
        igst = totalGST;
      }

      return {
        ...item,
        taxable_amount: taxableAmount,
        total_amount: lineTotal,
        cgst,
        sgst,
        igst,
        cess: 0,
        gross_taxable: grossTaxableLineAmount,
        taxable_discount: taxableDiscount
      };
    });

    const subtotal = calculatedItems.reduce((sum, item) => sum + item.gross_taxable, 0);
    const total_discount = calculatedItems.reduce((sum, item) => sum + item.taxable_discount, 0);
    const totalTaxable = subtotal - total_discount;
    const totalCGST = calculatedItems.reduce((sum, item) => sum + item.cgst, 0);
    const totalSGST = calculatedItems.reduce((sum, item) => sum + item.sgst, 0);
    const totalIGST = calculatedItems.reduce((sum, item) => sum + item.igst, 0);
    const totalGST = totalCGST + totalSGST + totalIGST;
    const grandTotal = totalTaxable + totalGST;
    const amountPaid = parseFloat(invoiceData.amountPaid) || 0;
    const balanceDue = grandTotal - amountPaid;

    return {
      items: calculatedItems,
      subtotal, // Gross Taxable
      totalDiscount: total_discount,
      totalTaxable,
      totalGST,
      cgst: totalCGST,
      sgst: totalSGST,
      igst: totalIGST,
      cess: 0,
      grandTotal,
      balanceDue,
      isIntra
    };
  }, [invoiceData.items, invoiceData.amountPaid, invoiceData.placeOfSupply, invoiceData.gstType, activeCompany?.state]);

  const accountOptions = useMemo(() => {
    const isCashMode = invoiceData.paymentMode === 'Cash';
    const filtered = accounts.filter(acc =>
      isCashMode ? (acc.type === 'Cash' || acc.type === 'Digital Wallet') : acc.type === 'Bank'
    );

    const options = filtered.map(acc => ({
      label: `${acc.name} (${formatCurrency(acc.current_balance)})`,
      value: acc.id
    }));

    return [
      { label: isCashMode ? 'Select Cash Account' : 'Select Bank Account', value: '' },
      ...options
    ];
  }, [invoiceData.paymentMode, accounts]);

  const selectedAccount = useMemo(() => {
    return accounts.find(acc => acc.id === invoiceData.accountId);
  }, [invoiceData.accountId, accounts]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isViewMode) return;

    // Mandatory HSN Validation for GST items
    const missingHsn = invoiceData.items.find(item => parseFloat(item.gst) > 0 && !item.hsn);
    if (missingHsn) {
      toast.error(`HSN Code is mandatory for item: ${missingHsn.name || 'Untitled Item'}`);
      return;
    }

    const isDraft = e.nativeEvent.submitter?.id === 'draft-invoice';

    // Build the final payload explicitly to avoid sending stale snake_case fields
    // loaded from the database in Edit Mode.
    const finalInvoiceData = {
      id: isEditMode ? id : undefined,
      invoiceNumber: invoiceData.invoiceNumber,
      customerId: invoiceData.customerId,
      date: invoiceData.date,
      dueDate: invoiceData.dueDate,
      customerName: invoiceData.customerName,
      mobile: invoiceData.mobile,
      gstType: invoiceData.gstType,
      paymentMode: invoiceData.paymentMode,
      amountPaid: parseFloat(invoiceData.amountPaid || 0),
      subtotal: totals.subtotal,
      totalDiscount: totals.totalDiscount,
      totalTaxable: totals.totalTaxable,
      taxAmount: totals.totalGST,
      cgst: totals.cgst,
      sgst: totals.sgst,
      igst: totals.igst,
      cess: totals.cess,
      placeOfSupply: invoiceData.placeOfSupply,
      grandTotal: totals.grandTotal,
      tdsAmount: 0,
      balanceDue: totals.balanceDue,
      companyId: invoiceData.company_id, // preserve system fields
      createdBy: invoiceData.created_by,
      accountId: invoiceData.accountId,
      status: isDraft ? 'draft' : (isEditMode ? (invoiceData.status === 'draft' ? 'confirmed' : invoiceData.status) : 'confirmed'),
      remark: invoiceData.remark,
      terms: invoiceData.terms,
      invoiceType: invoiceData.invoiceType || 'Invoice',
      items: totals.items.map(item => ({
        itemId: item.itemId || null,
        name: item.name,
        description: item.description || '',
        hsn: item.hsn || '',
        qty: parseFloat(item.qty || 0),
        unit: item.unit,
        price: parseFloat(item.price || 0),
        discount: parseFloat(item.discount || 0),
        discountType: 'percentage',
        discountValue: parseFloat(item.discount || 0),
        gst: parseFloat(item.gst || 0),
        taxableAmount: parseFloat(item.taxable_amount || 0),
        totalAmount: parseFloat(item.total_amount || 0),
        cgst: parseFloat(item.cgst || 0),
        sgst: parseFloat(item.sgst || 0),
        igst: parseFloat(item.igst || 0),
        cess: parseFloat(item.cess || 0)
      })),
      mode: isEditMode ? 'edit' : isDraft ? 'draft' : 'create'
    };

    console.log('Final Request Body Being Sent to Backend:', finalInvoiceData);

    onSave(finalInvoiceData);
  };

  if (isLoading) {
    return (
      // <div className="flex items-center justify-center h-full min-h-[400px]">
      //   <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      // </div>
      <Loader text="Loading..." fullScreen={true} />


    );
  }

  return (
    <div className="relative pb-24 min-h-full">
      {/* Top Navigation Bar */}
      <header className="sticky top-[-24px] z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 -mx-6 -mt-6 px-6 py-4 flex items-center justify-between shadow-sm transition-all duration-300">
        <div className="flex items-center gap-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-sm border border-primary/20">
            <span className="material-symbols-outlined font-bold">{isEditMode ? 'edit' : isViewMode ? 'visibility' : 'add_circle'}</span>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-800 dark:text-slate-100 uppercase">
              {isViewMode ? 'View Invoice' : isEditMode ? 'Edit Invoice' : isDuplicateMode ? 'Duplicate Invoice' : 'New Sales Invoice'}
            </h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
              {isViewMode ? 'Read Only' : isEditMode ? 'Editing' : 'Drafting Mode'}
            </p>
          </div>
          <div className="ml-4 px-3 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-400">
            {invoiceData.invoiceNumber}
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
        {/* Onboarding Banner for New Users */}
        {!isViewMode && (customers.length === 0 || accounts.length === 0) && (
          <div className="mb-6 p-4 bg-primary/5 border border-primary/20 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-left">
              <div className="size-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                <span className="material-symbols-outlined">info</span>
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">Onboarding: Initial Setup Required</h4>
                <p className="text-[11px] text-slate-500 font-medium">To create an invoice, you must have at least one customer and one bank/cash account.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {customers.length === 0 && (
                <button 
                  type="button" 
                  onClick={() => setIsAddCustomerModalOpen(true)}
                  className="px-4 py-2 bg-primary text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20"
                >
                  Create First Customer
                </button>
              )}
              {accounts.length === 0 && (
                <button 
                  type="button" 
                  onClick={() => setIsAddAccountModalOpen(true)}
                  className="px-4 py-2 bg-white dark:bg-slate-800 text-primary border border-primary/20 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
                >
                  Create First Account
                </button>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Top Section: Party & Invoice Info */}
          <div className="grid grid-cols-12 gap-6">
            {/* Party Details */}
            <div className="col-span-12 lg:col-span-8 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-slate-400 text-lg">groups</span>
                  <h2 className="text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400">Party Details</h2>
                </div>
                {!isViewMode && (
                  <button
                    type="button"
                    onClick={() => setIsAddCustomerModalOpen(true)}
                    className="text-[10px] font-bold text-primary flex items-center gap-1.5 hover:text-primary/80 transition-colors uppercase tracking-widest border border-primary/20 px-3 py-1.5 rounded-lg bg-primary/5"
                  >
                    <span className="material-symbols-outlined text-sm">person_add</span> Add New Party
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="relative">
                  <Input
                    label="Customer Name"
                    placeholder="Search or add customer"
                    icon="search"
                    disabled={isViewMode}
                    className="bg-white dark:bg-slate-950"
                    value={invoiceData.customerName}
                    onChange={(e) => {
                      handleInputChange('customerName', e.target.value);
                      setShowCustomerDropdown(true);
                    }}
                    onFocus={() => !isViewMode && setShowCustomerDropdown(true)}
                    required
                  />
                  {showCustomerDropdown && filteredCustomers.length > 0 && !isViewMode && (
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
                          {customer.gstin && (
                            <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded border border-emerald-100 dark:border-emerald-800/50 uppercase">
                              GST: {customer.gstin}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <Input
                  label="Mobile Number"
                  placeholder="Enter mobile number"
                  disabled={isViewMode}
                  icon="phone"
                  className="bg-white dark:bg-slate-950"
                  value={invoiceData.mobile}
                  onChange={(e) => handleInputChange('mobile', e.target.value)}
                />
                <div className="md:col-span-2">
                  <Select
                    label="Place of Supply"
                    placeholder="Select State"
                    disabled={isViewMode}
                    icon="location_on"
                    className="bg-white dark:bg-slate-950"
                    value={invoiceData.placeOfSupply}
                    onChange={(e) => handleInputChange('placeOfSupply', e.target.value)}
                    options={INDIAN_STATES.map(state => ({ label: state, value: state }))}
                    required
                  />
                  {invoiceData.placeOfSupply && (
                    <div className="absolute right-3 -bottom-5">
                      <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter border ${totals.isIntra ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-blue-50 text-blue-600 border-blue-200'}`}>
                        {totals.isIntra ? 'Intra-state (CGST + SGST)' : 'Inter-state (IGST)'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Invoice Info */}
            <div className="col-span-12 lg:col-span-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
              <div className="flex items-center gap-2 mb-6">
                <span className="material-symbols-outlined text-slate-400 text-lg">description</span>
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400">Invoice Info</h2>
              </div>
              <div className="space-y-5">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Input
                      label="Date"
                      type="date"
                      disabled={isViewMode}
                      className="py-2 bg-white dark:bg-slate-950"
                      value={invoiceData.date}
                      onChange={(e) => handleInputChange('date', e.target.value)}
                    />
                  </div>
                  <div className="flex-1">
                    <Input
                      label="Due Date"
                      type="date"
                      disabled={isViewMode}
                      className="py-2 bg-white dark:bg-slate-950"
                      value={invoiceData.dueDate}
                      onChange={(e) => handleInputChange('dueDate', e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">GST Pricing Type</label>
                  <div className="flex p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      disabled={isViewMode}
                      onClick={() => handleInputChange('gstType', 'EXC')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-300 ${invoiceData.gstType === 'EXC' ? 'bg-white dark:bg-slate-800 shadow-sm text-primary border border-slate-200 dark:border-slate-700' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                    >
                      EXCLUSIVE
                    </button>
                    <button
                      type="button"
                      disabled={isViewMode}
                      onClick={() => handleInputChange('gstType', 'INC')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-300 ${invoiceData.gstType === 'INC' ? 'bg-white dark:bg-slate-800 shadow-sm text-primary border border-slate-200 dark:border-slate-700' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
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
                <span className={`text-[10px] font-bold tracking-widest transition-colors duration-300 ${invoiceData.gstType === 'EXC' ? 'text-primary' : 'text-slate-400'}`}>GST EXCLUSIVE</span>
                <label className="relative inline-flex items-center cursor-pointer scale-90">
                  <input
                    type="checkbox"
                    disabled={isViewMode}
                    className="sr-only peer"
                    checked={invoiceData.gstType === 'INC'}
                    onChange={(e) => handleInputChange('gstType', e.target.checked ? 'INC' : 'EXC')}
                  />
                  <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-slate-600 peer-checked:bg-primary"></div>
                </label>
                <span className={`text-[10px] font-bold tracking-widest transition-colors duration-300 ${invoiceData.gstType === 'INC' ? 'text-primary' : 'text-slate-400'}`}>GST INCLUSIVE</span>
              </div>
            </div>
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[1100px]">
                <thead>
                  <tr className="bg-slate-50/80 dark:bg-slate-800/80 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <th className="px-5 py-4 w-12 text-center">#</th>
                    <th className="px-5 py-4">Item Details</th>
                    <th className="px-5 py-4 w-28 text-center">Qty / Unit</th>
                    <th className="px-5 py-4 w-36 text-right">Unit Price</th>
                    <th className="px-5 py-4 w-20 text-center">Disc%</th>
                    <th className="px-5 py-4 w-24 text-center">GST%</th>
                    <th className="px-5 py-4 w-32 text-right">Taxable</th>
                    <th className="px-5 py-4 w-44 text-right">Total</th>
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
                            disabled={isViewMode}
                            value={item.name}
                            onChange={(e) => {
                              handleItemChange(item.id, 'name', e.target.value);
                              setActiveSearchItemId(item.id);
                            }}
                            onFocus={() => !isViewMode && setActiveSearchItemId(item.id)}
                            required
                          />
                          {activeSearchItemId === item.id && item.name && !isViewMode && (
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
                                    <span className="text-[10px] font-bold text-primary bg-primary/5 px-2 py-0.5 rounded border border-primary/10 uppercase">
                                      Stock: {product.stock}
                                    </span>
                                  </button>
                                ))
                              }
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <input
                              className="w-2/3 bg-transparent border-none p-0 focus:ring-0 text-[11px] text-slate-400 dark:text-slate-500 font-medium placeholder:text-slate-300 italic"
                              placeholder="Add a short description (optional)"
                              type="text"
                              disabled={isViewMode}
                              value={item.description}
                              onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                            />
                            <div className="flex items-center gap-1 bg-slate-100/50 dark:bg-slate-800/50 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">HSN:</span>
                              <input
                                className="w-14 bg-transparent border-none p-0 focus:ring-0 text-[10px] text-slate-600 dark:text-slate-300 font-bold placeholder:text-slate-400"
                                placeholder="..."
                                type="text"
                                disabled={isViewMode}
                                value={item.hsn}
                                onChange={(e) => handleItemChange(item.id, 'hsn', e.target.value)}
                              />
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-5">
                        <div className="flex flex-col items-center gap-1">
                          <input
                            className="w-full bg-slate-100/50 dark:bg-slate-950/50 border border-transparent focus:border-primary/30 focus:bg-white dark:focus:bg-slate-900 rounded-md py-1 px-2 text-sm text-center font-bold text-slate-700 dark:text-slate-200 outline-none transition-all"
                            type="number"
                            min="0"
                            disabled={isViewMode}
                            value={item.qty}
                            onChange={(e) => handleItemChange(item.id, 'qty', e.target.value)}
                          />
                        </div>
                      </td>
                      <td className="px-5 py-5 text-right">
                        <div className="flex flex-col items-end gap-1">
                          <div className="relative w-full max-w-[140px]">
                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">₹</span>
                            <input
                              className="w-full bg-slate-100/50 dark:bg-slate-950/50 border border-transparent focus:border-primary/30 focus:bg-white dark:focus:bg-slate-900 rounded-md py-1.5 pl-5 pr-2 text-sm text-right font-bold text-slate-800 dark:text-white outline-none transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              type="number"
                              min="0"
                              disabled={isViewMode}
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
                          min="0"
                          max="100"
                          disabled={isViewMode}
                          value={item.discount}
                          onChange={(e) => handleItemChange(item.id, 'discount', e.target.value)}
                        />
                      </td>
                      <td className="px-5 py-5 text-center">
                        <select
                          className="w-16 bg-slate-100/50 dark:bg-slate-950/50 border border-transparent focus:border-primary/30 focus:bg-white dark:focus:bg-slate-900 rounded-md py-1.5 px-1 text-sm text-center font-bold text-slate-600 dark:text-slate-400 outline-none transition-all cursor-pointer"
                          value={item.gst}
                          disabled={isViewMode}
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
                        {(item.taxable_amount || 0)?.toFixed(2)}
                      </td>
                      <td className="px-5 py-5 text-right font-bold text-slate-900 dark:text-white tabular-nums">
                        {(item.total_amount || 0)?.toFixed(2)}
                      </td>
                      <td className="px-5 py-5 text-center">
                        {!isViewMode && (
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                            title="Remove Item"
                          >
                            <span className="material-symbols-outlined text-xl">delete</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!isViewMode && (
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
            )}
          </div>

          {/* Bottom Section: Payment & Totals */}
          <div className="grid grid-cols-12 gap-6 pb-20">
            {/* Left: Payment & Notes */}
            <div className="col-span-12 lg:col-span-7 space-y-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
                <div className="flex items-center gap-2 mb-6">
                  <span className="material-symbols-outlined text-slate-400 text-lg">payments</span>
                  <h2 className="text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400">Payment Details</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Select
                    label="Payment Mode"
                    disabled={isViewMode}
                    value={invoiceData.paymentMode}
                    onChange={(e) => handleInputChange('paymentMode', e.target.value)}
                    options={[
                      { label: 'Cash', value: 'Cash' },
                      { label: 'Bank Transfer', value: 'Bank Transfer' },
                      { label: 'UPI', value: 'UPI' },
                      { label: 'Cheque', value: 'Cheque' }
                    ]}
                  />
                  <div className="space-y-4">
                    <div className="relative">
                      <Select
                        label="Select Account"
                        disabled={isViewMode}
                        value={invoiceData.accountId}
                        onChange={(e) => handleInputChange('accountId', e.target.value)}
                        options={accountOptions}
                        className="h-11 border-emerald-500/30 font-bold"
                      />
                      {!isViewMode && (
                        <button
                          type="button"
                          onClick={() => setIsAddAccountModalOpen(true)}
                          className="absolute right-0 top-0 text-[9px] font-black text-primary hover:text-primary/80 uppercase tracking-[0.1em] bg-primary/5 px-2 py-0.5 rounded-lg border border-primary/10"
                        >
                          + New Account
                        </button>
                      )}
                    </div>
                    <div className="flex justify-between items-center px-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Selected Balance:</span>
                      <span className="text-xs font-black text-emerald-500">
                        {selectedAccount ? formatCurrency(selectedAccount.current_balance) : '₹ 0.00'}
                      </span>
                    </div>
                    <Input
                      label="Amount Collected"
                      type="number"
                      disabled={isViewMode}
                      className="text-right font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50/30 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800/50"
                      icon="account_balance_wallet"
                      value={invoiceData.amountPaid}
                      onChange={(e) => handleInputChange('amountPaid', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-slate-400 text-sm">chat_bubble</span>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Internal Remarks</label>
                    </div>
                    <textarea
                      disabled={isViewMode}
                      className="w-full bg-slate-100/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:border-primary/30 focus:bg-white dark:focus:bg-slate-900 rounded-xl text-sm p-4 outline-none text-slate-700 dark:text-slate-200 placeholder-slate-400 resize-none transition-all duration-300 shadow-inner"
                      placeholder="Reference notes for your team..."
                      rows="4"
                      value={invoiceData.remark}
                      onChange={(e) => handleInputChange('remark', e.target.value)}
                    ></textarea>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-slate-400 text-sm">gavel</span>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Terms & Conditions</label>
                    </div>
                    <textarea
                      disabled={isViewMode}
                      className="w-full bg-slate-100/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:border-primary/30 focus:bg-white dark:focus:bg-slate-900 rounded-xl text-sm p-4 outline-none text-slate-700 dark:text-slate-200 placeholder-slate-400 resize-none transition-all duration-300 shadow-inner"
                      placeholder="Standard payment terms..."
                      rows="4"
                      value={invoiceData.terms}
                      onChange={(e) => handleInputChange('terms', e.target.value)}
                    ></textarea>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Totals Breakdown */}
            <div className="col-span-12 lg:col-span-5">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden transition-all duration-300 ring-1 ring-slate-200/50 dark:ring-slate-800/50">
                <div className="p-6 space-y-5">
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                    <span>Gross Subtotal</span>
                    <span className="text-slate-900 dark:text-white tabular-nums">₹ {(totals.subtotal || 0)?.toFixed(2)}</span>
                  </div>
                  {totals.totalDiscount > 0 && (
                    <div className="flex justify-between items-center text-[10px] font-bold text-amber-600 uppercase tracking-[0.2em]">
                      <span>Discount (-)</span>
                      <span className="tabular-nums">₹ {(totals.totalDiscount || 0)?.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] pt-2 border-t border-slate-50 dark:border-slate-800/50">
                    <span>Taxable Value</span>
                    <span className="text-slate-900 dark:text-white tabular-nums">₹ {(totals.totalTaxable || 0)?.toFixed(2)}</span>
                  </div>
                  {totals.isIntra ? (
                    <>
                      <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                        <span>CGST (Central Tax)</span>
                        <span className="text-slate-900 dark:text-white tabular-nums">+ ₹ {(totals.cgst || 0)?.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                        <span>SGST (State Tax)</span>
                        <span className="text-slate-900 dark:text-white tabular-nums">+ ₹ {(totals.sgst || 0)?.toFixed(2)}</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                      <span>IGST (Integrated Tax)</span>
                      <span className="text-slate-900 dark:text-white tabular-nums">+ ₹ {(totals.igst || 0)?.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-between items-end">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Payable Amount</p>
                      <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded uppercase">Final</span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Grand Total</span>
                      <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter tabular-nums">₹ {totals.grandTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-emerald-500 p-6 flex justify-between items-center transition-all duration-300 relative overflow-hidden group">
                  <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                  <div className="relative z-10 flex flex-col">
                    <span className="text-[10px] font-black text-white/70 uppercase tracking-widest">Current Balance</span>
                    <span className="text-sm font-bold text-white">Remaining Due</span>
                  </div>
                  <div className="relative z-10 text-right">
                    <span className="text-2xl font-black text-white tabular-nums">₹ {totals.balanceDue.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center gap-3">
                <span className="material-symbols-outlined text-slate-400">info</span>
                <p className="text-[10px] font-medium text-slate-500 leading-relaxed uppercase tracking-wider">
                  Changes are calculated in real-time. GST compliance is automatically validated based on pricing type.
                </p>
              </div>
            </div>
          </div>

          {/* Fixed Footer Bar */}
          <footer className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 px-8 py-4 flex items-center justify-between z-50 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)]">
            <div className="hidden lg:flex items-center gap-8">
              {!isViewMode && (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <kbd className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded border-b-2 border-slate-300 dark:border-slate-700 text-[10px] font-black text-slate-600 dark:text-slate-300">CTRL</kbd>
                    <span className="text-slate-400 font-bold">+</span>
                    <kbd className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded border-b-2 border-slate-300 dark:border-slate-700 text-[10px] font-black text-slate-600 dark:text-slate-300">S</kbd>
                  </div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quick Save</span>
                </div>
              )}
              <div className="w-px h-4 bg-slate-200 dark:bg-slate-800"></div>
              <div className="flex items-center gap-3">
                <kbd className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded border-b-2 border-slate-300 dark:border-slate-700 text-[10px] font-black text-slate-600 dark:text-slate-300">ESC</kbd>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{isViewMode ? 'Exit' : 'Discard'}</span>
              </div>
            </div>
            <div className="flex items-center gap-4 w-full lg:w-auto">
              <Button
                type="button"
                variant="secondary"
                onClick={handleDownloadPDF}

                className={`flex-1 lg:flex-none uppercase tracking-wider text-[10px] h-11 px-6 rounded-xl border-slate-200 dark:border-slate-700 shadow-sm ${isViewMode ? 'hidden' : ''}`}
              >
                <span className="material-symbols-outlined text-lg pr-2">{isGeneratingPDF ? 'hourglass_empty' : 'picture_as_pdf'}</span>
                {isGeneratingPDF ? 'Generating...' : 'PDF'}
              </Button>
              <Button
                type="submit"
                variant="secondary"
                id="draft-invoice"
                disabled={isViewMode}
                className="flex-1 lg:flex-none uppercase tracking-wider text-[10px] h-11 px-6 rounded-xl border-slate-200 dark:border-slate-700 shadow-sm"
              >
                <span className="material-symbols-outlined text-lg pr-2">draft</span>
                {isEditMode ? 'Update Draft' : 'Save as Draft'}
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={isViewMode}
                className={`w-full lg:w-46 h-11 shadow-lg uppercase tracking-wider text-[10px] font-black rounded-xl ${isViewMode ? 'hidden' : 'shadow-primary/25'}`}
              >
                <span className="material-symbols-outlined text-lg pr-2">check_circle</span>
                {isEditMode ? (invoiceData.status === 'draft' ? 'Save & Confirm' : 'Update Invoice') : 'Save & Confirm'}
              </Button>
            </div>
          </footer>
        </form>
      </div>

      {!isViewMode && (
        <>
          <CreateParty
            isOpen={isAddCustomerModalOpen}
            onClose={() => setIsAddCustomerModalOpen(false)}
            onSave={(customer) => selectCustomer(customer)}
          />
          <CreateBankAccountModal 
            isOpen={isAddAccountModalOpen} 
            onClose={() => setIsAddAccountModalOpen(false)} 
          />
          <AddItemModal
            isOpen={isAddItemModalOpen}
            onClose={() => setIsAddItemModalOpen(false)}
            onAddItem={(product) => {
              if (pendingItemRowId) {
                selectItem(pendingItemRowId, product);
                setPendingItemRowId(null);
              }
            }}
          />
        </>
      )}
      <InvoiceDocument invoiceData={invoiceData} companyData={activeCompany} templateId={activeCompany?.invoice_settings?.templateId} />
    </div>
  );
};

export default CreateInvoice;
