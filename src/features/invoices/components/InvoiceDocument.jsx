import React from 'react';

const InvoiceDocument = ({ 
    invoiceData = {}, 
    companyData = {}, 
    templateId = 'modern', 
    visibility = {
        logo: true,
        businessDetails: true,
        taxSummary: true,
        upiQr: false,
        terms: true,
        notes: true
    } 
}) => {
    // Default dummy data if props are missing
    const defaultData = {
        invoice_number: 'INV-2024-001',
        date: '2026-03-15',
        due_date: '2026-03-30',
        customer_name: 'John Doe (Sample Customer)',
        mobile: '98730924334',
        address: '123 Innovation Drive, Tech Park, Pune, Maharashtra, 411001, India',
        gstin: '27XXXXX0000X1Z1',
        items: [
            { name: 'Syrotech XPON ONT (1GE + Wifi)', description: 'Installation Hardware', hsn: '8517', qty: 1, unit: 'NOS', price: 2350, total: 2350, gst: 0 },
            { name: 'Recharge Plan', description: '40Mbps Unlimited Internet', hsn: '9984', qty: 1, unit: 'NOS', price: 650, total: 650, gst: 0 }
        ],
        subtotal: 3000,
        tax_amount: 0,
        grand_total: 3000,
        balance_due: 3000,
        remark: 'Payments are due within 15 days of invoice date.',
        terms: 'All technical support is subject to maintenance terms.'
    };

    const data = { ...defaultData, ...invoiceData };
    const company = companyData || {};

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(val || 0);
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const templates = {
        classic: (
            <div className="flex flex-col flex-1 font-sans antialiased text-slate-900 bg-white p-4">
                <h1 className="text-center text-sm font-black uppercase mb-4 border-b-2 border-slate-900 pb-1">TAX INVOICE</h1>
                
                <div className="grid grid-cols-2 border-2 border-slate-900">
                    <div className="p-4 border-r-2 border-slate-900 space-y-1">
                        <h2 className="text-sm font-black uppercase tracking-tight">{company.name}</h2>
                        <p className="text-xs font-bold text-slate-600">Phone no.: {company.mobile || 'N/A'}</p>
                        <p className="text-xs font-bold text-slate-600">Email id: {company.email || 'N/A'}</p>
                        {company.gstin && <p className="text-xs font-bold text-slate-600">GSTIN: {company.gstin}</p>}
                    </div>
                    <div className="p-4 space-y-1">
                        <div className="flex justify-between items-center text-xs font-bold">
                            <span>Invoice No.</span>
                            <span className="border-b border-slate-900 min-w-[120px]">{data.invoice_number || data.invoiceNumber}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs font-bold">
                            <span>Date</span>
                            <span className="border-b border-slate-900 min-w-[120px]">{formatDate(data.date)}</span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-[3fr_2fr] border-x-2 border-b-2 border-slate-900">
                    <div className="p-3 border-r-2 border-slate-900">
                        <h3 className="text-xs font-bold mb-2">Bill To</h3>
                        <div className="space-y-0.5">
                            <p className="text-xs font-black uppercase">{data.customer_name || data.customer}</p>
                            <p className="text-[10px] font-medium text-slate-500">{data.address || 'N/A'}</p>
                            <p className="text-xs font-bold text-slate-900 mt-1">Contact No.: {data.mobile || 'N/A'}</p>
                            {data.gstin && <p className="text-xs font-bold text-slate-900">GSTIN: {data.gstin}</p>}
                        </div>
                    </div>
                    <div className="p-3"></div>
                </div>

                <div className="border-x-2 border-b-2 border-slate-900 flex-1">
                    <table className="w-full text-xs border-collapse border-b-2 border-slate-900">
                        <thead>
                            <tr className="border-b-2 border-slate-900 bg-slate-50">
                                <th className="p-1.5 border-r-2 border-slate-900 font-black text-center w-8">#</th>
                                <th className="p-1.5 border-r-2 border-slate-900 font-black text-left">Item name</th>
                                <th className="p-1.5 border-r-2 border-slate-900 font-black text-center w-16">Quantity</th>
                                <th className="p-1.5 border-r-2 border-slate-900 font-black text-center w-12">Unit</th>
                                <th className="p-1.5 border-r-2 border-slate-900 font-black text-right w-24">Price/unit</th>
                                <th className="p-1.5 font-black text-right w-24">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.items.map((item, idx) => (
                                <tr key={idx} className="border-b border-slate-200">
                                    <td className="p-1.5 border-r-2 border-slate-900 text-center">{idx + 1}</td>
                                    <td className="p-1.5 border-r-2 border-slate-900">
                                        <p>{item.name}</p>
                                        {item.description && <p className="text-[10px] text-slate-500 uppercase">{item.description}</p>}
                                    </td>
                                    <td className="p-1.5 border-r-2 border-slate-900 text-center">{item.qty}</td>
                                    <td className="p-1.5 border-r-2 border-slate-900 text-center">{item.unit}</td>
                                    <td className="p-1.5 border-r-2 border-slate-900 text-right">{formatCurrency(item.price)}</td>
                                    <td className="p-1.5 text-right font-bold">{formatCurrency((item.qty * item.price) || item.total)}</td>
                                </tr>
                            ))}
                            {/* Fill empty space */}
                            {data.items.length < 5 && Array.from({ length: 5 - data.items.length }).map((_, i) => (
                                <tr key={`empty-${i}`} className="h-8">
                                    <td className="p-1.5 border-r-2 border-slate-900"></td>
                                    <td className="p-1.5 border-r-2 border-slate-900"></td>
                                    <td className="p-1.5 border-r-2 border-slate-900"></td>
                                    <td className="p-1.5 border-r-2 border-slate-900"></td>
                                    <td className="p-1.5 border-r-2 border-slate-900"></td>
                                    <td className="p-1.5"></td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr className="bg-slate-50">
                                <td colSpan="2" className="p-1.5 border-r-2 border-slate-900 text-right font-bold">Total</td>
                                <td className="p-1.5 border-r-2 border-slate-900 text-center font-bold">
                                    {data.items.reduce((sum, item) => sum + (parseFloat(item.qty) || 0), 0)}
                                </td>
                                <td className="p-1.5 border-r-2 border-slate-900 font-bold"></td>
                                <td className="p-1.5 border-r-2 border-slate-900 font-bold"></td>
                                <td className="p-1.5 text-right font-black">{formatCurrency(data.grand_total || data.amount)}</td>
                            </tr>
                        </tfoot>
                    </table>

                    <div className="grid grid-cols-[3fr_2fr] border-b-2 border-slate-900">
                        <div className="p-3 border-r-2 border-slate-900 space-y-4">
                            <div className="flex gap-2 text-xs">
                                <span className="font-bold whitespace-nowrap">Invoice Amount in Words</span>
                                <div className="border-b border-slate-900 flex-1 relative top-[-2px]">
                                    <span className="italic px-2">Total Amount Only</span>
                                </div>
                            </div>
                        </div>
                        <div className="p-3 space-y-1 text-xs">
                            <h4 className="font-black mb-2 uppercase text-[10px] text-slate-400">Summary:</h4>
                            <div className="flex justify-between font-bold">
                                <span>Sub Total</span>
                                <span>{formatCurrency(data.subtotal)}</span>
                            </div>
                            {visibility.taxSummary && (
                                <div className="flex justify-between font-bold">
                                    <span>Tax Amount</span>
                                    <span>{formatCurrency(data.tax_amount || data.taxAmount)}</span>
                                </div>
                            )}
                            <div className="flex justify-between font-black border-t border-slate-900 pt-1">
                                <span>Grand Total</span>
                                <span>{formatCurrency(data.grand_total || data.amount)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2">
                        <div className="p-3 border-r-2 border-slate-900 min-h-[80px]">
                            {visibility.terms && (
                                <>
                                    <h4 className="text-xs font-bold mb-1">Terms and conditions:</h4>
                                    <p className="text-[10px] text-slate-500 italic leading-tight">{data.terms || 'Thanks for doing business with us!'}</p>
                                </>
                            )}
                        </div>
                        <div className="p-3 text-right flex flex-col justify-between items-start min-h-[80px]">
                            <h4 className="text-xs font-bold mb-2">For {company.name}:</h4>
                            <div className="w-full mt-auto">
                                <div className="border-b border-slate-900 w-3/4 ml-auto mb-1" />
                                <p className="text-[10px] font-bold text-slate-900 text-center w-full">Authorized Signatory</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        ),
        tally: (
            <div className="flex flex-col flex-1 text-left border border-slate-200 shadow-sm rounded-sm bg-white font-mono">
                <div className="bg-[#372fa2] text-white py-3 px-6 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-2xl">receipt_long</span>
                        <span className="font-black tracking-wider text-base uppercase italic">NowBilling24</span>
                    </div>
                    <h1 className="text-xl font-black tracking-[0.3em] uppercase">Tax Invoice</h1>
                    <div className="w-20"></div>
                </div>

                <div className="flex-1">
                    <div className="grid grid-cols-2 border-b border-slate-200">
                        <div className="p-5 border-r border-slate-200">
                            <h2 className="text-lg font-black text-[#372fa2] uppercase mb-3">{company.name}</h2>
                            <div className="space-y-1 text-xs font-bold text-slate-600">
                                <p><span className="text-slate-400 uppercase">GSTIN:</span> {company.gstin || 'N/A'}</p>
                                <p><span className="text-slate-400 uppercase">Address:</span> {company.address || 'N/A'}</p>
                                <p><span className="text-slate-400 uppercase">Contact:</span> {company.mobile || 'N/A'}</p>
                            </div>
                        </div>
                        <div className="bg-slate-50/50">
                            <div className="grid grid-cols-2 border-b border-slate-200">
                                <div className="p-3 border-r border-slate-200 space-y-1">
                                    <p className="text-[10px] uppercase font-black text-slate-400">Invoice No.</p>
                                    <p className="text-xs font-black uppercase">{data.invoice_number || data.invoiceNumber}</p>
                                </div>
                                <div className="p-3 space-y-1">
                                    <p className="text-[10px] uppercase font-black text-slate-400">Dated</p>
                                    <p className="text-xs font-black uppercase">{formatDate(data.date)}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-5 border-b border-slate-200 bg-white">
                        <p className="text-[10px] uppercase font-black text-slate-400 mb-2 tracking-[0.2em]">Buyer (Bill To)</p>
                        <h3 className="text-sm font-black text-slate-900 mb-1 uppercase tracking-tight">{data.customer_name || data.customer}</h3>
                        <p className="text-slate-500 text-xs max-w-md font-bold leading-relaxed mb-3">
                            {data.address || 'N/A'}
                        </p>
                        <div className="flex gap-6 text-xs font-black">
                            <p><span className="text-slate-400 uppercase mr-2">GSTIN:</span> {data.gstin || 'N/A'}</p>
                        </div>
                    </div>

                    <div className="border-b border-slate-200">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-100 border-b border-slate-200 text-[10px] uppercase font-black text-slate-500">
                                    <th className="py-2 px-3 w-10 text-center border-r border-slate-200">Sl No.</th>
                                    <th className="py-2 px-3 border-r border-slate-200">Description of Goods</th>
                                    <th className="py-2 px-3 text-center border-r border-slate-200 w-16">HSN/SAC</th>
                                    <th className="py-2 px-3 text-center border-r border-slate-200 w-16">Quantity</th>
                                    <th className="py-2 px-3 text-right border-r border-slate-200 w-20">Rate</th>
                                    <th className="py-2 px-3 text-center border-r border-slate-200 w-12">per</th>
                                    <th className="py-2 px-3 text-right w-24">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="text-xs font-bold">
                                {data.items.map((item, idx) => (
                                    <tr key={idx} className="border-b border-slate-100 align-top">
                                        <td className="py-3 px-3 text-center border-r border-slate-100">{idx + 1}</td>
                                        <td className="py-3 px-3 border-r border-slate-100 uppercase">
                                            <p className="text-slate-900 mb-0.5">{item.name}</p>
                                            {item.description && <p className="text-[8px] text-slate-400">{item.description}</p>}
                                        </td>
                                        <td className="py-3 px-3 text-center border-r border-slate-100">{item.hsn || 'N/A'}</td>
                                        <td className="py-3 px-3 text-center border-r border-slate-100">{item.qty} {item.unit}</td>
                                        <td className="py-3 px-3 text-right border-r border-slate-100">{formatCurrency(item.price)}</td>
                                        <td className="py-3 px-3 text-center border-r border-slate-100">{item.unit}</td>
                                        <td className="py-3 px-3 text-right text-slate-900 font-black tracking-tight">{formatCurrency((item.qty * item.price) || item.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr className="bg-slate-50 border-t-2 border-slate-200">
                                    <td className="py-2 px-3 text-right font-black border-r border-slate-200 uppercase text-xs" colSpan="3">Total</td>
                                    <td className="py-2 px-3 text-center border-r border-slate-200 font-black">
                                         {data.items.reduce((sum, item) => sum + (parseFloat(item.qty) || 0), 0)}
                                    </td>
                                    <td className="border-r border-slate-200 font-black" colSpan="2"></td>
                                    <td className="py-2 px-3 text-right font-black text-primary text-sm">₹ {formatCurrency(data.grand_total || data.amount)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    <div className="p-4 border-b border-slate-200 text-left">
                        <p className="text-[10px] uppercase font-black text-slate-400 mb-1">Amount Chargeable (in words)</p>
                        <p className="text-xs font-black text-slate-800 italic uppercase">INR Total Amount Only</p>
                    </div>

                    <div className="grid grid-cols-2 min-h-[140px]">
                        <div className="p-5 border-r border-slate-200 space-y-4">
                            <div className="space-y-1">
                                <p className="text-[10px] uppercase font-black text-slate-400 mb-2">Declaration</p>
                                <p className="text-xs text-slate-500 font-bold italic leading-relaxed">
                                    We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.
                                </p>
                            </div>
                        </div>
                        <div className="p-5 flex flex-col justify-between items-end bg-slate-50/30">
                            <div className="text-right">
                                <p className="text-[10px] uppercase font-black text-slate-400 mb-1">For {company.name}</p>
                            </div>
                            <div className="text-center w-full max-w-[180px] pt-8">
                                <div className="h-10 mb-2 border-b-2 border-dotted border-slate-300 flex items-center justify-center">
                                    <span className="text-[10px] text-slate-300 uppercase font-black tracking-widest opacity-60">Electronic Signature</span>
                                </div>
                                <p className="text-xs font-black uppercase text-slate-900 tracking-tight">Authorized Signatory</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        ),
        modern: (
            <div className="flex flex-col flex-1 p-8 md:p-12 relative bg-white font-sans tracking-tight text-slate-900">
                <div className="flex justify-between items-start mb-12">
                    <div className="space-y-4">
                        {visibility.logo && (
                            <div className="h-16 w-16 bg-[#372fa2]/10 rounded-2xl flex items-center justify-center">
                                <span className="material-symbols-outlined text-[#372fa2] text-4xl">domain</span>
                            </div>
                        )}
                        <div>
                            <h1 className="text-4xl font-black text-[#372fa2] tracking-tighter mb-1">INVOICE</h1>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Original for Recipient</p>
                        </div>
                    </div>
                    <div className="text-right space-y-4">
                        <div className="space-y-1">
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Invoice Date</p>
                            <p className="text-sm font-black text-slate-900">{formatDate(data.date)}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Invoice No.</p>
                            <p className="text-sm font-black text-slate-900">#{data.invoice_number || data.invoiceNumber}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-12 mb-12">
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">From</p>
                            <h2 className="text-lg font-black text-slate-900 mb-1">{company.name}</h2>
                            <p className="text-xs text-slate-500 font-medium leading-relaxed">
                                {company.address || 'N/A'}
                            </p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-[10px] font-bold text-slate-400 uppercase">GSTIN: <span className="text-slate-900">{company.gstin || 'N/A'}</span></p>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">To</p>
                            <h2 className="text-lg font-black text-slate-900 mb-1">{data.customer_name || data.customer}</h2>
                            <p className="text-xs text-slate-500 font-medium leading-relaxed">
                                {data.address || 'N/A'}
                            </p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-[10px] font-bold text-slate-400 uppercase">GSTIN: <span className="text-slate-900">{data.gstin || 'N/A'}</span></p>
                        </div>
                    </div>
                </div>

                <div className="mb-8 overflow-hidden">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b-2 border-slate-900">
                                <th className="py-3 px-2 text-xs font-black uppercase text-slate-900">Description</th>
                                <th className="py-3 px-2 text-xs font-black uppercase text-slate-900 text-center">HSN</th>
                                <th className="py-3 px-2 text-xs font-black uppercase text-slate-900 text-center">Qty</th>
                                <th className="py-3 px-2 text-xs font-black uppercase text-slate-900 text-right">Price</th>
                                <th className="py-3 px-2 text-xs font-black uppercase text-slate-900 text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {data.items.map((item, idx) => (
                                <tr key={idx} className="group">
                                    <td className="py-6 px-2">
                                        <p className="text-sm font-black text-slate-900 mb-1">{item.name}</p>
                                        {item.description && <p className="text-xs text-slate-400 font-medium uppercase">{item.description}</p>}
                                    </td>
                                    <td className="py-6 px-2 text-center text-xs font-bold text-slate-500">{item.hsn || 'N/A'}</td>
                                    <td className="py-6 px-2 text-center text-xs font-bold text-slate-900">{item.qty} {item.unit}</td>
                                    <td className="py-6 px-2 text-right text-xs font-bold text-slate-900">{formatCurrency(item.price)}</td>
                                    <td className="py-6 px-2 text-right text-sm font-black text-[#372fa2]">{formatCurrency((item.qty * item.price) || item.total)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="mt-auto grid grid-cols-2 gap-12 pt-12 border-t border-slate-100">
                    <div className="space-y-6">
                        {visibility.terms && (
                            <div className="space-y-2">
                                <h4 className="text-xs font-black uppercase text-slate-400 tracking-widest">Terms & Conditions</h4>
                                <p className="text-xs text-slate-500 font-medium leading-relaxed italic">
                                    {data.terms || 'Payments are due within 15 days of invoice date.'}
                                </p>
                            </div>
                        )}
                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
                            <div className="size-10 bg-white rounded-xl shadow-sm flex items-center justify-center shrink-0">
                                <span className="material-symbols-outlined text-[#372fa2]">payments</span>
                            </div>
                            <div className="space-y-0.5">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Total Receivable</p>
                                <p className="text-lg font-black text-[#372fa2]">₹{formatCurrency(data.grand_total || data.amount)}</p>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center px-2 py-1">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Subtotal</span>
                            <span className="text-sm font-black text-slate-900">₹{formatCurrency(data.subtotal)}</span>
                        </div>
                        {visibility.taxSummary && (
                            <div className="flex justify-between items-center px-2 py-1 bg-slate-50 rounded-lg">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tax Amount</span>
                                <span className="text-sm font-black text-slate-900">₹{formatCurrency(data.tax_amount || data.taxAmount)}</span>
                            </div>
                        )}
                        <div className="flex justify-between items-center px-4 py-4 bg-[#372fa2] rounded-2xl shadow-lg shadow-[#372fa2]/20">
                            <span className="text-xs font-black uppercase text-white/70 tracking-widest">Grand Total</span>
                            <span className="text-2xl font-black text-white">₹{formatCurrency(data.grand_total || data.amount)}</span>
                        </div>
                    </div>
                </div>

                <div className="mt-12 pt-8 border-t border-slate-50 flex justify-between items-center">
                    <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-900 uppercase">Authorized Signatory</p>
                        <p className="text-xs text-[#372fa2] font-bold italic">For {company.name}</p>
                    </div>
                    <p className="text-[10px] font-bold text-slate-400">This is a system generated invoice.</p>
                </div>
            </div>
        ),
        thermal: (
            <div className="flex flex-col flex-1 items-center bg-white p-4 font-mono text-xs uppercase text-black">
                <div className="w-full max-w-[400px] border-2 border-slate-200 p-6 space-y-6 shadow-lg bg-white overflow-hidden">
                    <div className="text-center space-y-2">
                        <h2 className="text-xl font-black tracking-tighter">{company.name}</h2>
                        <p className="font-bold text-slate-500">{company.address || 'N/A'}</p>
                        <p className="font-bold">GSTIN: {company.gstin || 'N/A'}</p>
                        <p className="font-bold border-y-2 border-black py-1 mt-4 text-sm tracking-widest text-[#372fa2]">TAX INVOICE</p>
                    </div>

                    <div className="space-y-1 font-bold">
                        <div className="flex justify-between">
                            <span>Invoice #: {data.invoice_number || data.invoiceNumber}</span>
                            <span>Date: {formatDate(data.date)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Cashier: Admin</span>
                        </div>
                    </div>

                    <div className="border-t border-dashed border-black" />

                    <table className="w-full font-bold">
                        <thead>
                            <tr className="border-b border-black">
                                <th className="text-left py-2 uppercase">Item</th>
                                <th className="text-right py-2 uppercase">Qty</th>
                                <th className="text-right py-2 uppercase">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-dashed divide-slate-200">
                            {data.items.map((item, idx) => (
                                <tr key={idx}>
                                    <td className="py-2 lowercase">{item.name}</td>
                                    <td className="text-right uppercase">{item.qty}</td>
                                    <td className="text-right uppercase">{formatCurrency((item.qty * item.price) || item.total)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="border-t border-dashed border-black pt-2 space-y-1 font-black">
                        <div className="flex justify-between">
                            <span>SUB TOTAL:</span>
                            <span>₹ {formatCurrency(data.subtotal)}</span>
                        </div>
                        {visibility.taxSummary && (
                            <div className="flex justify-between font-bold text-slate-600">
                                <span>TAX AMOUNT:</span>
                                <span>₹ {formatCurrency(data.tax_amount || data.taxAmount)}</span>
                            </div>
                        )}
                        <div className="flex justify-between text-lg border-t-2 border-black pt-2">
                            <span>GRAND TOTAL:</span>
                            <span>₹ {formatCurrency(data.grand_total || data.amount)}</span>
                        </div>
                    </div>

                    <div className="text-center pt-6 space-y-2 border-t border-dashed border-black">
                        <p className="font-black italic">THANK YOU!</p>
                        <p className="text-[10px] text-slate-400 font-black">VISIT AGAIN</p>
                    </div>
                </div>
            </div>
        ),
        professional: (
            <div className="bg-white text-slate-800 min-h-[1100px] flex flex-col p-12 relative overflow-hidden font-sans">
                {/* Header */}
                <header className="flex justify-between items-start mb-16">
                    <div>
                        <div className="text-primary text-3xl font-black tracking-tight mb-4 uppercase">
                            {company.name}
                        </div>
                        <div className="space-y-1">
                            <p className="text-xs font-semibold">{company.address || 'Company Address'}</p>
                            <p className="text-xs text-slate-500">{company.email || 'email@company.com'}</p>
                            <p className="text-xs text-slate-500">{company.mobile || 'Mobile No'}</p>
                            {company.gstin && <p className="text-xs text-slate-500">GST: {company.gstin}</p>}
                        </div>
                    </div>
                    <div className="text-right">
                        <h1 className="font-bold text-4xl text-slate-900 mb-2">INVOICE</h1>
                        <div className="space-y-1">
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">#{data.invoice_number || data.invoiceNumber}</p>
                            <p className="text-xs text-slate-500">{formatDate(data.date)}</p>
                            <span className="inline-flex mt-2 items-center px-2 py-0.5 rounded-sm bg-blue-100 text-blue-700 text-[10px] font-bold uppercase tracking-widest">
                                {data.status || 'UNPAID'}
                            </span>
                        </div>
                    </div>
                </header>

                {/* Billing Section */}
                <section className="grid grid-cols-2 gap-12 mb-16">
                    <div>
                        <h3 className="text-[10px] font-bold text-primary uppercase tracking-widest mb-4 border-b border-slate-200 pb-2">Bill To</h3>
                        <div className="space-y-1">
                            <p className="text-base font-bold text-slate-900">{data.customer_name || data.customer}</p>
                            <p className="text-sm text-slate-500">{data.mobile || 'No Mobile'}</p>
                            {data.gstin && <p className="text-xs text-slate-500">GST: {data.gstin}</p>}
                        </div>
                    </div>
                    <div>
                        <h3 className="text-[10px] font-bold text-primary uppercase tracking-widest mb-4 border-b border-slate-200 pb-2">Ship To</h3>
                        <div className="space-y-1">
                            <p className="text-base font-semibold text-slate-900">{data.customer_name || data.customer}</p>
                            <p className="text-sm text-slate-500">Same as billing address</p>
                        </div>
                    </div>
                </section>

                {/* Items Table */}
                <section className="mb-12 flex-grow">
                    <div className="w-full">
                        <div className="grid grid-cols-12 border-y border-slate-100 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                            <div className="col-span-6">Description</div>
                            <div className="col-span-2 text-center">Qty</div>
                            <div className="col-span-2 text-right">Rate</div>
                            <div className="col-span-2 text-right">Amount</div>
                        </div>
                        <div className="divide-y divide-slate-50">
                            {(data.items || []).map((item, idx) => (
                                <div key={idx} className="grid grid-cols-12 py-6 items-start border-b border-slate-50 last:border-0 group hover:bg-slate-50/20 transition-colors">
                                    <div className="col-span-6">
                                        <p className="font-bold text-slate-900 text-sm">{item?.name || 'Item Name'}</p>
                                        <div className="flex items-center gap-2 mt-1">
                                            {item?.hsn && <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">HSN: {item.hsn}</span>}
                                            {item?.gst && <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">GST: {item.gst}%</span>}
                                        </div>
                                        <p className="text-xs text-slate-500 mt-1 pr-8">{item?.description || ''}</p>
                                    </div>
                                    <div className="col-span-2 text-center text-sm font-medium">{item?.qty || 1} {item?.unit || 'Nos'}</div>
                                    <div className="col-span-2 text-right text-sm font-medium">{formatCurrency(item?.price || 0)}</div>
                                    <div className="col-span-2 text-right text-sm font-bold text-slate-900">
                                        {formatCurrency((parseFloat(item?.qty || 0) * parseFloat(item?.price || 0)) || item?.total || 0)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Footer Totals */}
                <section className="grid grid-cols-12 gap-12 pt-8 border-t-2 border-blue-50">
                    <div className="col-span-7 space-y-8">
                        <div>
                            <h4 className="text-[10px] font-bold text-primary uppercase tracking-widest mb-3">Payment Instructions</h4>
                            <div className="grid grid-cols-2 gap-y-4 gap-x-8 bg-slate-50 p-4 rounded-lg">
                                <div>
                                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">Bank Name</p>
                                    <p className="text-xs font-semibold">{company.bank_name || 'HDFC Bank'}</p>
                                </div>
                                <div>
                                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">IFSC CODE</p>
                                    <p className="text-xs font-semibold">{company.ifsc_code || 'HDFC0001234'}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">Account Number</p>
                                    <p className="text-xs font-semibold tracking-wider">{company.account_number || 'XXXX XXXX XXXX'}</p>
                                </div>
                            </div>
                        </div>
                        {visibility.terms && (
                            <div>
                                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Terms & Notes</h4>
                                <p className="text-[11px] text-slate-500 leading-relaxed italic">
                                    Please include invoice number <span className="font-bold text-slate-900">{data.invoice_number}</span> as a reference.
                                    {data.terms || 'Payments are due within 15 days of invoice date.'}
                                </p>
                            </div>
                        )}
                    </div>
                    <div className="col-span-5 space-y-6">
                        <div className="space-y-3">
                            <div className="flex justify-between items-center px-2 py-1">
                                <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Subtotal</span>
                                <span className="text-sm font-bold text-slate-900">{formatCurrency(data.subtotal)}</span>
                            </div>
                            {visibility.taxSummary && (
                                <div className="flex justify-between items-center px-2 py-1 bg-slate-50 rounded-lg">
                                    <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Tax Amount</span>
                                    <span className="text-sm font-bold text-slate-900">{formatCurrency(data.tax_amount || data.taxAmount)}</span>
                                </div>
                            )}
                            <div className="pt-4 border-t border-slate-100">
                                <div className="flex justify-between items-baseline mb-1">
                                    <span className="text-sm font-extrabold text-slate-900 uppercase">Total Due</span>
                                    <span className="text-[9px] font-bold text-primary uppercase tracking-widest">INR</span>
                                </div>
                                <div className="flex justify-between items-end">
                                    <span className="text-4xl font-black text-slate-900 tracking-tighter leading-none">₹{formatCurrency(data.grand_total || data.amount)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                
                {/* Final Signature */}
                <footer className="mt-auto flex justify-between items-end pt-8 border-t border-slate-100">
                    <div className="font-black text-[10px] text-slate-300 tracking-[0.2em] uppercase">{company.name}</div>
                    <div className="text-[10px] text-slate-400">© {new Date().getFullYear()}. Professional Invoice System.</div>
                </footer>
            </div>
        )
    };

    const renderTemplate = () => {
        try {
            return templates[templateId] || templates['modern'];
        } catch (error) {
            console.error('Error rendering template:', templateId, error);
            return (
                <div className="p-8 text-center text-rose-500 font-bold border-2 border-dashed border-rose-200 rounded-2xl">
                    <span className="material-symbols-outlined text-4xl mb-2">error</span>
                    <p>Failed to render template "{templateId}"</p>
                    <p className="text-[10px] text-slate-400 mt-2 font-mono">{error.message}</p>
                </div>
            );
        }
    };

    return (
        <div 
            id="invoice-document"
            className={`w-full bg-white text-slate-900 flex flex-col ${
                templateId === 'tally' ? 'font-mono' : 
                templateId === 'professional' ? 'font-display antialiased' :
                templateId === 'classic' ? 'font-sans antialiased' : 
                'font-sans tracking-tight'
            }`}
        >
            {renderTemplate()}
        </div>
    );
};

export default InvoiceDocument;



