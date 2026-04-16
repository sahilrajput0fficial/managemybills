import React from 'react';
import formatCurrency from '../../../utils/formatCurrency';
import numberToWords from '../../../utils/numberToWords';
import { formatAddressWithStateCode } from '../../../utils/gstUtils';

// ─── Shared sub-components (Moved outside to prevent re-creation during render) ────────────────

const Label = ({ children, className = '' }) => (
    <p className={`text-[9px] font-semibold uppercase tracking-widest text-slate-400 ${className}`}>{children}</p>
);

const BankBlock = ({ bankDetails, dark = false }) => (
    <div>
        <Label className={dark ? '!text-white/40' : ''}>Bank Details</Label>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 mt-3">
            {[
                { l: 'Bank', v: bankDetails?.bank_name, mono: false },
                { l: 'IFSC', v: bankDetails?.ifsc, mono: true },
                { l: 'Account No', v: bankDetails?.account_number, mono: true },
                { l: 'Account Holder', v: bankDetails?.account_holder, mono: false },
            ].map(({ l, v, mono }) => (
                <div key={l}>
                    <p className={`text-[9px] uppercase tracking-wide ${dark ? 'text-white/30' : 'text-slate-400'}`}>{l}</p>
                    <p className={`text-xs font-medium mt-0.5 ${mono ? 'font-mono' : ''} ${dark ? 'text-white/80' : 'text-slate-700'}`}>{v}</p>
                </div>
            ))}
        </div>
    </div>
);

const SigBlock = ({ company, align = 'right', dark = false }) => (
    <div className={align === 'right' ? 'text-right' : ''}>
        <div className={`h-10 w-40 mb-2 border-b ${dark ? 'border-white/30' : 'border-slate-300'} ${align === 'right' ? 'ml-auto' : ''}`} />
        <Label className={dark ? '!text-white/40' : ''}>Authorized Signatory</Label>
        <p className={`text-xs font-medium mt-0.5 ${dark ? 'text-white/70' : 'text-slate-600'}`}>For {company?.name}</p>
    </div>
);

const TotalsStack = ({ data, visibility, dark = false }) => (
    <div className="space-y-2">
        <div className={`flex justify-between text-xs ${dark ? 'text-white/50' : 'text-slate-500'}`}>
            <span>Subtotal</span>
            <span className="font-mono"> {formatCurrency(data?.subtotal)}</span>
        </div>
        {visibility?.taxSummary && (
            <div className="space-y-2">
                {data.total_igst > 0 && (
                    <div className={`flex justify-between text-[11px] ${dark ? 'text-white/50' : 'text-slate-500'}`}>
                        <span>IGST</span>
                        <span className="font-mono font-medium"> {formatCurrency(data.total_igst)}</span>
                    </div>
                )}
                {(data.total_cgst > 0 || data.total_sgst > 0) && (
                    <>
                        <div className={`flex justify-between text-[11px] ${dark ? 'text-white/50' : 'text-slate-500'}`}>
                            <span>CGST</span>
                            <span className="font-mono font-medium"> {formatCurrency(data.total_cgst)}</span>
                        </div>
                        <div className={`flex justify-between text-[11px] ${dark ? 'text-white/50' : 'text-slate-500'}`}>
                            <span>SGST</span>
                            <span className="font-mono font-medium"> {formatCurrency(data.total_sgst)}</span>
                        </div>
                    </>
                )}
                {data.total_cess > 0 && (
                    <div className={`flex justify-between text-[11px] ${dark ? 'text-white/50' : 'text-slate-500'}`}>
                        <span>CESS</span>
                        <span className="font-mono font-medium"> {formatCurrency(data.total_cess)}</span>
                    </div>
                )}
                {!data.total_igst && !data.total_cgst && !data.total_sgst && !data.total_cess && data.tax_amount > 0 && (
                    <div className={`flex justify-between text-[11px] ${dark ? 'text-white/50' : 'text-slate-500'}`}>
                        <span>Tax</span>
                        <span className="font-mono font-medium"> {formatCurrency(data.tax_amount)}</span>
                    </div>
                )}
            </div>
        )}
        <div className={`border-t pt-3 flex justify-between items-baseline ${dark ? 'border-white/10' : 'border-slate-200'}`}>
            <span className={`text-xs font-semibold ${dark ? 'text-white/70' : 'text-slate-600'}`}>Total Due</span>
            <span className={`text-xl font-bold font-mono ${dark ? 'text-white' : 'text-slate-900'}`}>
                {formatCurrency(data?.grand_total || 0)}
            </span>
        </div>
    </div>
);

const HsnSummaryTable = ({ items, dark = false }) => {
    // Group items by HSN
    const hsnGroups = {};
    (items || []).forEach(item => {
        const hsn = item.hsn_code || item.hsn || '—';
        if (!hsnGroups[hsn]) {
            hsnGroups[hsn] = { taxable: 0, cgst: 0, sgst: 0, igst: 0, total: 0 };
        }
        // Approximate taxable by subtracting taxes from total if taxable_amount is missing
        const taxable = item.taxable_amount || (item.total - (item.cgst || 0) - (item.sgst || 0) - (item.igst || 0));
        hsnGroups[hsn].taxable += taxable;
        hsnGroups[hsn].cgst += item.cgst || 0;
        hsnGroups[hsn].sgst += item.sgst || 0;
        hsnGroups[hsn].igst += item.igst || 0;
        hsnGroups[hsn].total += (item.cgst || 0) + (item.sgst || 0) + (item.igst || 0);
    });

    const entries = Object.entries(hsnGroups);
    if (entries.length === 0) return null;

    return (
        <div className="mt-8 border rounded-lg overflow-hidden border-slate-200">
            <div className={`bg-slate-50 px-4 py-2 border-b border-slate-200`}>
                <p className="text-[10px] font-bold text-slate-800 uppercase tracking-wider">HSN Wise Tax Summary</p>
            </div>
            <table className="w-full text-[10px]">
                <thead>
                    <tr className="bg-white border-b border-slate-100">
                        <th className="px-4 py-2 text-left font-semibold text-slate-400">HSN</th>
                        <th className="px-4 py-2 text-right font-semibold text-slate-400">Taxable Value</th>
                        <th className="px-4 py-2 text-right font-semibold text-slate-400">CGST</th>
                        <th className="px-4 py-2 text-right font-semibold text-slate-400">SGST</th>
                        <th className="px-4 py-2 text-right font-semibold text-slate-400">IGST</th>
                        <th className="px-4 py-2 text-right font-semibold text-slate-400">Total Tax</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                    {entries.map(([hsn, g]) => (
                        <tr key={hsn}>
                            <td className="px-4 py-2 font-mono text-slate-600">{hsn}</td>
                            <td className="px-4 py-2 text-right font-mono text-slate-600">{formatCurrency(g.taxable)}</td>
                            <td className="px-4 py-2 text-right font-mono text-slate-600">{g.cgst > 0 ? formatCurrency(g.cgst) : '—'}</td>
                            <td className="px-4 py-2 text-right font-mono text-slate-600">{g.sgst > 0 ? formatCurrency(g.sgst) : '—'}</td>
                            <td className="px-4 py-2 text-right font-mono text-slate-600">{g.igst > 0 ? formatCurrency(g.igst) : '—'}</td>
                            <td className="px-4 py-2 text-right font-mono text-slate-900 font-semibold">{formatCurrency(g.total)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const AmountInWords = ({ amount, dark = false }) => {
    if (!amount) return null;
    return (
        <div className="mt-6">
            <p className={`text-[9px] uppercase tracking-widest font-semibold ${dark ? 'text-white/40' : 'text-slate-400'}`}>Amount in Words</p>
            <p className={`text-xs mt-1.5 leading-relaxed font-medium ${dark ? 'text-white/70' : 'text-slate-700'}`}>
                {numberToWords(amount)}
            </p>
        </div>
    );
};

const ItemTable = ({ items, compact = false }) => (
    <table className="w-full">
        <thead>
            <tr className="border-y border-slate-200 bg-black text-white px-2 ">
                <th className={`${compact ? 'py-2' : 'py-3'} px-2 text-white text-left text-[9px] font-semibold uppercase tracking-widest pr-4`}>Description</th>
                <th className={`${compact ? 'py-2' : 'py-3'} text-white text-center text-[9px] font-semibold uppercase tracking-widest w-16`}>HSN</th>
                <th className={`${compact ? 'py-2' : 'py-3'} text-white text-center text-[9px] font-semibold uppercase tracking-widest w-20`}>Qty</th>
                <th className={`${compact ? 'py-2' : 'py-3'} text-white text-right  text-[9px] font-semibold uppercase tracking-widest w-24`}>Price</th>
                <th className={`${compact ? 'py-2' : 'py-3'} text-white text-right  text-[9px] font-semibold uppercase tracking-widest w-24`}>Tax</th>
                <th className={`${compact ? 'py-2' : 'py-3'} px-2 text-white text-right  text-[9px] font-semibold uppercase tracking-widest w-28`}>Amount</th>
            </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
            {(items || []).map((item, idx) => (
                <tr key={idx}>
                    <td className={`${compact ? 'py-2.5' : 'py-4'} pr-4 align-top`}>
                        <p className="text-sm font-medium text-slate-900">{item.name}</p>
                        {item.description && <p className="text-xs text-slate-400 mt-0.5">{item.description}</p>}
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-4'} text-center text-xs font-mono text-slate-400`}>{item.hsn_code || item.hsn || '—'}</td>
                    <td className={`${compact ? 'py-2.5' : 'py-4'} text-center text-xs text-slate-600`}>{item.qty} {item.unit}</td>
                    <td className={`${compact ? 'py-2.5' : 'py-4'} text-right  text-xs font-mono text-slate-500`}>{formatCurrency(item.price)}</td>
                    <td className={`${compact ? 'py-2.5' : 'py-4'} text-right  text-xs font-mono text-slate-500`}>{item.gst_rate || item.gst || 0}%</td>
                    <td className={`${compact ? 'py-2.5' : 'py-4'} text-right  text-sm font-mono font-semibold text-slate-900`}> {formatCurrency(item.total || item.total_amount)}</td>
                </tr>
            ))}
        </tbody>
    </table>
);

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
        notes: true,
        bankDetails: true,
        signature: true,
    }
}) => {
    const defaultData = {
        invoice_number: 'INV-2024-001',
        date: '2026-03-15',
        due_date: '2026-03-30',
        customer_name: 'John Doe',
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
        terms: 'All technical support is subject to maintenance terms. Payment due within 15 days of invoice date.'
    };

    const data = {
        ...defaultData,
        ...invoiceData,
        customer_name: invoiceData.customer_name || invoiceData.customerName || invoiceData.customer || defaultData.customer_name,
        grand_total: invoiceData.grand_total || invoiceData.grandTotal || invoiceData.amount || defaultData.grand_total,
        tax_amount: invoiceData.tax_amount || invoiceData.totalGST || invoiceData.taxAmt || defaultData.tax_amount,
        subtotal: invoiceData?.subtotal || invoiceData.totalTaxable || defaultData.subtotal,
        total_cgst: invoiceData.total_cgst || invoiceData.totalCGST || 0,
        total_sgst: invoiceData.total_sgst || invoiceData.totalSGST || 0,
        total_igst: invoiceData.total_igst || invoiceData.totalIGST || 0,
        total_cess: invoiceData.total_cess || invoiceData.totalCESS || 0,
        place_of_supply: invoiceData.place_of_supply || invoiceData.placeOfSupply || '',
        date: invoiceData.date || defaultData.date,
        due_date: invoiceData.due_date || invoiceData.dueDate || defaultData.due_date,
    };
    const company = companyData || {};

    const bankDetails = company.bank_details || {
        bank_name: 'State Bank of India',
        account_number: '1234 5678 9012',
        ifsc: 'SBIN0001234',
        account_holder: company.name || 'Your Company Name'
    };

    const showBank = visibility?.bankDetails !== false;
    const showSig = visibility?.signature !== false;

    const formatCurrency = (val) =>
        new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val || 0);

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    };


    // ─── Templates ────────────────────────────────────────────────────────────

    const templates = {

        // ── MODERN ──────────────────────────────────────────────────────────
        modern: (
            <div className="bg-white text-slate-900 min-h-[1050px] flex flex-col font-sans">

                {/* Top accent */}
                <div className="h-[3px] w-full bg-slate-900" />

                {/* Header */}
                <div className="px-12 pt-10 pb-8 flex justify-between items-start">
                    <div>
                        {visibility?.logo && (
                            <div className="w-9 h-9 rounded-md bg-slate-900 flex items-center justify-center mb-5">
                                <span className="text-white text-[11px] font-bold tracking-tight">
                                    {(company.name || 'CO').slice(0, 2).toUpperCase()}
                                </span>
                            </div>
                        )}
                        <p className="text-base font-semibold text-slate-900">{company.name}</p>
                        {visibility?.businessDetails && (
                            <>
                                <p className="text-xs text-slate-500 max-w-[220px] leading-pre-wrap whitespace-pre-wrap mt-1">
                                    {formatAddressWithStateCode(company.address, company.state)}
                                </p>
                                {company.gstin && <p className="text-[10px] font-mono text-slate-400 mt-1">GSTIN · {company.gstin}</p>}
                                {company.mobile && <p className="text-[10px] text-slate-400 mt-0.5">{company.mobile}</p>}
                            </>
                        )}
                    </div>
                    <div className="text-right">
                        <p className="text-3xl font-semibold text-slate-900 tracking-tight">Invoice</p>
                        <p className="text-xs font-mono text-slate-400 mt-1.5">#{data.invoice_number}</p>
                        <div className="mt-5 space-y-2">
                            <div>
                                <Label>Issue Date</Label>
                                <p className="text-xs font-medium text-slate-700 mt-0.5">{formatDate(data.date)}</p>
                            </div>
                            <div>
                                <Label>Due Date</Label>
                                <p className="text-xs font-medium text-slate-700 mt-0.5">{formatDate(data.due_date)}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Amount Banner */}
                <div className="mx-12 mb-8 rounded-xl bg-slate-50 border border-slate-100 px-7 py-5 flex justify-between items-center">
                    <div>
                        <Label>Amount Due</Label>
                        <p className="text-3xl font-bold font-mono text-slate-900 mt-1.5 tracking-tight">
                            {formatCurrency(data?.grand_total || 0)}
                        </p>
                    </div>
                    <div className="text-right">
                        <Label>Status</Label>
                        <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-700 text-[10px] font-semibold rounded-full border border-amber-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
                            Unpaid
                        </div>
                    </div>
                </div>

                {/* Billing */}
                <div className="mx-12 mb-10">
                    <Label className="mb-2">Billed To</Label>
                    <p className="text-sm font-semibold text-slate-900 mt-2">{data.customer_name}</p>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-xs whitespace-pre-wrap">
                        {formatAddressWithStateCode(data.address, data.place_of_supply || data.state)}
                    </p>
                    {data.gstin && <p className="text-[10px] font-mono text-slate-400 mt-1.5">GSTIN · {data.gstin}</p>}
                    {data.mobile && <p className="text-[10px] text-slate-400 mt-0.5">{data.mobile}</p>}
                    {data.place_of_supply && <p className="text-[10px] text-slate-400 mt-1.5 italic">Place of Supply: {data.place_of_supply}</p>}
                </div>

                {/* Items */}
                <div className="mx-12 flex-1">
                    <ItemTable items={data.items} />
                    {visibility.taxSummary && <HsnSummaryTable items={data.items} />}
                </div>

                {/* Totals */}
                <div className="mx-12 mt-6 flex justify-between items-start">
                    <AmountInWords amount={data.grand_total} />
                    <div className="w-64">
                        <TotalsStack data={data} visibility={visibility} />
                    </div>
                </div>

                {/* Footer */}
                <div className="mx-12 mt-10 pt-8 border-t border-slate-100 grid grid-cols-2 gap-12">
                    {showBank && <BankBlock />}
                    {visibility?.terms && (
                        <div>
                            <Label className="mb-3">Terms & Notes</Label>
                            <p className="text-xs text-slate-500 leading-relaxed">{data.terms}</p>
                            {data.remark && <p className="text-xs text-slate-400 italic mt-2">{data.remark}</p>}
                        </div>
                    )}
                </div>

                {/* Signature */}
                {showSig && (
                    <div className="mx-12 mt-8 mb-10 pt-6 border-t border-slate-100 flex justify-between items-end">
                        <p className="text-[9px] text-slate-300 uppercase tracking-widest">System Generated · Original for Recipient</p>
                        <SigBlock align="right" />
                    </div>
                )}
            </div>
        ),

        // ── PROFESSIONAL ────────────────────────────────────────────────────
        professional: (
            <div className="bg-white text-slate-900 min-h-[1050px] flex flex-col font-sans">

                {/* Dark Header */}
                <div className="bg-slate-900 px-12 pt-10 pb-14">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-4xl font-bold text-white tracking-tight">Invoice</p>
                            <p className="text-xs font-mono text-white/40 mt-2">#{data.invoice_number}</p>
                            <p className="text-[9px] text-white/30 uppercase tracking-widest mt-1 font-medium">{formatDate(data.date)}</p>
                        </div>
                        <div className="text-right">
                            {visibility?.logo && (
                                <div className="w-9 h-9 rounded-md bg-white/10 border border-white/20 flex items-center justify-center mb-4 ml-auto">
                                    <span className="text-white text-[11px] font-bold">
                                        {(company.name || 'CO').slice(0, 2).toUpperCase()}
                                    </span>
                                </div>
                            )}
                            <p className="text-base font-semibold text-white">{company.name}</p>
                            {visibility?.businessDetails && company.mobile && (
                                <p className="text-[10px] text-white/40 mt-1">{company.mobile}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Floating card */}
                <div className="mx-12 -mt-7 mb-8 z-10 relative">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-7 py-5 flex justify-between items-center">
                        <div>
                            <Label>Total Receivable</Label>
                            <p className="text-2xl font-bold font-mono text-slate-900 mt-1.5"> {formatCurrency(data?.grand_total || 0)}</p>
                        </div>
                        <div className="text-right">
                            <Label>Due Date</Label>
                            <p className="text-xs font-medium text-slate-700 mt-1">{formatDate(data?.due_date)}</p>
                        </div>
                    </div>
                </div>

                {/* Billing */}
                <div className="mx-12 mb-8 grid grid-cols-2 gap-12">
                    <div>
                        <Label className="mb-2">Bill To</Label>
                        <p className="text-sm font-semibold text-slate-900 mt-2">{data.customer_name}</p>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-xs whitespace-pre-wrap">
                            {formatAddressWithStateCode(data.address, data.place_of_supply || data.state)}
                        </p>
                        {data.gstin && <p className="text-[10px] font-mono text-slate-400 mt-1.5">GSTIN · {data.gstin}</p>}
                        {data.place_of_supply && <p className="text-[10px] text-slate-400 mt-1.5 italic">POS: {data.place_of_supply}</p>}
                    </div>
                    {visibility?.businessDetails && (
                        <div>
                            <Label className="mb-2">From</Label>
                            <p className="text-sm font-semibold text-slate-900 mt-2">{company.name}</p>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-xs whitespace-pre-wrap">
                                {formatAddressWithStateCode(company.address, company.state)}
                            </p>
                            {company.gstin && <p className="text-[10px] font-mono text-slate-400 mt-1.5">GSTIN · {company.gstin}</p>}
                        </div>
                    )}
                </div>

                {/* Items */}
                <div className="mx-12 flex-1">
                    <ItemTable items={data.items} />
                    {visibility.taxSummary && <HsnSummaryTable items={data.items} />}
                </div>

                {/* Totals */}
                <div className="mx-12 mt-6 flex justify-between items-start">
                    <div className="flex-1 pr-12">
                        <AmountInWords amount={data.grand_total} />
                    </div>
                    <div className="w-72 bg-slate-50 border border-slate-100 rounded-xl p-5">
                        <TotalsStack data={data} visibility={visibility} />
                    </div>
                </div>

                {/* Footer */}
                <div className="mx-12 mt-10 pt-8 border-t border-slate-100 grid grid-cols-2 gap-12">
                    {showBank && <BankBlock />}
                    {visibility?.terms && (
                        <div>
                            <Label className="mb-3">Terms & Declarations</Label>
                            <p className="text-xs text-slate-500 leading-relaxed">{data.terms}</p>
                        </div>
                    )}
                </div>

                {/* Signature */}
                {showSig && (
                    <div className="mx-12 mt-8 mb-10 pt-6 border-t border-slate-100 flex justify-between items-end">
                        <p className="text-[9px] text-slate-300 uppercase tracking-widest">Original for Recipient</p>
                        <SigBlock align="right" />
                    </div>
                )}
            </div>
        ),

        // ── CLASSIC ─────────────────────────────────────────────────────────
        classic: (
            <div className="bg-white text-slate-900 min-h-[1050px] flex flex-col font-sans">

                {/* Top rule */}
                <div className="h-1 bg-slate-900 w-full" />

                {/* Header */}
                <div className="px-12 pt-10 pb-8 flex justify-between items-end border-b border-slate-200">
                    <div>
                        {visibility?.logo && (
                            <div className="w-9 h-9 rounded-md bg-slate-900 flex items-center justify-center mb-5">
                                <span className="text-white text-[11px] font-bold">
                                    {(company.name || 'CO').slice(0, 2).toUpperCase()}
                                </span>
                            </div>
                        )}
                        <p className="text-xl font-bold text-slate-900">{company.name}</p>
                        {visibility?.businessDetails && (
                            <>
                                <p className="text-xs text-slate-500 mt-1.5 max-w-xs leading-relaxed whitespace-pre-wrap">
                                    {formatAddressWithStateCode(company.address, company.state)}
                                </p>
                                {company.gstin && <p className="text-[10px] font-mono text-slate-400 mt-1">GSTIN · {company.gstin}</p>}
                            </>
                        )}
                    </div>
                    <div className="text-right">
                        <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-slate-400">Tax Invoice</p>
                        <p className="text-2xl font-bold text-slate-900 mt-2 tracking-tight">#{data.invoice_number}</p>
                    </div>
                </div>

                {/* Info Row */}
                <div className="mx-12 mt-8 mb-8 grid grid-cols-3 gap-10">
                    <div className="col-span-2 border-r border-slate-100 pr-10">
                        <Label className="mb-2">Client</Label>
                        <p className="text-xl font-bold text-slate-900 mt-2 leading-tight">{data.customer_name}</p>
                        <p className="text-xs text-slate-500 mt-2 leading-relaxed max-w-xs whitespace-pre-wrap">
                            {formatAddressWithStateCode(data.address, data.place_of_supply || data.state)}
                        </p>
                        {data.gstin && <p className="text-[10px] font-mono text-slate-400 mt-2">GSTIN · {data.gstin}</p>}
                        {data.place_of_supply && <p className="text-[10px] text-slate-400 mt-1 italic">POS: {data.place_of_supply}</p>}
                    </div>
                    <div className="space-y-5">
                        <div>
                            <Label>Issue Date</Label>
                            <p className="text-sm font-medium text-slate-800 mt-1">{formatDate(data.date)}</p>
                        </div>
                        <div>
                            <Label>Due Date</Label>
                            <p className="text-sm font-medium text-slate-800 mt-1">{formatDate(data.due_date)}</p>
                        </div>
                        <div>
                            <Label>Invoice Amount</Label>
                            <p className="text-xl font-bold font-mono text-slate-900 mt-1"> {formatCurrency(data?.grand_total || 0)}</p>
                            <div className="mt-2">
                                <AmountInWords amount={data.grand_total} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Items */}
                <div className="mx-12 flex-1">
                    <ItemTable items={data.items} />
                    {visibility.taxSummary && <HsnSummaryTable items={data.items} />}
                </div>

                {/* Totals */}
                <div className="mx-12 mt-6 flex justify-end">
                    <div className="w-64 border-t-2 border-slate-900 pt-4">
                        <TotalsStack data={data} visibility={visibility} />
                    </div>
                </div>

                {/* Footer */}
                <div className="mx-12 mt-10 pt-8 border-t border-slate-200 grid grid-cols-3 gap-10">
                    {showBank && <BankBlock />}
                    {visibility?.terms && (
                        <div>
                            <Label className="mb-3">Terms</Label>
                            <p className="text-xs text-slate-500 leading-relaxed">{data.terms}</p>
                        </div>
                    )}
                    {showSig && <SigBlock align="right" />}
                </div>

                <div className="mx-12 mt-8 mb-8">
                    <p className="text-[9px] text-slate-300 uppercase tracking-widest">Original for Recipient · System Generated</p>
                </div>
            </div>
        ),

        // ── TALLY ───────────────────────────────────────────────────────────
        tally: (
            <div className="bg-white text-slate-900 min-h-[1050px] flex flex-col font-sans">

                {/* Header */}
                <div className="px-10 py-5 bg-slate-50 border-b border-slate-200 text-center">
                    <p className="text-lg font-bold text-slate-900 tracking-tight">{company.name}</p>
                    {visibility?.businessDetails && (
                        <p className="text-[10px] text-slate-400 mt-1 whitespace-pre-line">
                            {formatAddressWithStateCode(company.address, company.state).replace('\n', ' · ')}
                            {company.gstin && ` · GSTIN: ${company.gstin}`}
                        </p>
                    )}
                    <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-slate-400 mt-2 border-t border-slate-200 pt-2">
                        Tax Invoice
                    </p>
                </div>

                {/* Meta + billing row */}
                <div className="flex border-b border-slate-200">
                    <div className="flex-1 px-10 py-6 border-r border-slate-200">
                        <Label className="mb-2">Billing Entity</Label>
                        <p className="text-base font-bold text-slate-900 mt-2">{data.customer_name}</p>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-xs whitespace-pre-wrap">
                            {formatAddressWithStateCode(data.address, data.place_of_supply || data.state)}
                        </p>
                        {data.gstin && <p className="text-[10px] font-mono text-slate-400 mt-1.5">GSTIN · {data.gstin}</p>}
                        {data.place_of_supply && <p className="text-[10px] text-slate-400 mt-1.5 italic">Place of Supply: {data.place_of_supply}</p>}
                    </div>
                    <div className="w-52 bg-slate-900 px-7 py-6 flex flex-col justify-between">
                        <div className="space-y-4">
                            <div>
                                <p className="text-[9px] font-semibold uppercase tracking-widest text-white/30">Invoice No</p>
                                <p className="text-sm font-mono font-semibold text-white mt-1">{data?.invoice_number}</p>
                            </div>
                            <div>
                                <p className="text-[9px] font-semibold uppercase tracking-widest text-white/30">Date</p>
                                <p className="text-sm font-medium text-white mt-1">{formatDate(data?.date)}</p>
                            </div>
                            <div>
                                <p className="text-[9px] font-semibold uppercase tracking-widest text-white/30">Due</p>
                                <p className="text-sm font-medium text-white mt-1">{formatDate(data?.due_date)}</p>
                            </div>
                        </div>
                        <div className="border-t border-white/10 pt-4 mt-4">
                            <p className="text-[9px] font-semibold uppercase tracking-widest text-white/30">Payable</p>
                            <p className="text-xl font-bold font-mono text-white mt-1"> {formatCurrency(data?.grand_total || 0)}</p>
                        </div>
                    </div>
                </div>

                {/* Items */}
                <div className="px-10 py-6 flex-1">
                    <ItemTable items={data.items} compact />
                    {visibility.taxSummary && <HsnSummaryTable items={data.items} />}
                </div>

                {/* Totals */}
                <div className="px-10 pb-6 flex justify-between items-start">
                    <AmountInWords amount={data.grand_total} />
                    <div className="w-60 bg-slate-50 border border-slate-100 rounded-lg p-5">
                        <TotalsStack data={data} visibility={visibility} />
                    </div>
                </div>

                {/* Footer */}
                <div className="border-t border-slate-200 px-10 py-6 grid grid-cols-3 gap-10">
                    {showBank && <BankBlock />}
                    {visibility?.terms && (
                        <div>
                            <Label className="mb-3">Declaration</Label>
                            <p className="text-xs text-slate-500 italic leading-relaxed">{data.terms}</p>
                        </div>
                    )}
                    {showSig && <SigBlock align="right" />}
                </div>

                <div className="px-10 pb-6">
                    <p className="text-[9px] text-slate-300 uppercase tracking-widest">Computer Generated Record · No Physical Signature Required</p>
                </div>
            </div>
        ),

        // ── THERMAL ─────────────────────────────────────────────────────────
        thermal: (
            <div className="bg-white flex flex-col items-center py-8 px-4 font-mono text-slate-900">
                <div className="w-full max-w-[340px]">

                    {/* Header */}
                    <div className="text-center pb-5 border-b border-dashed border-slate-300">
                        {visibility.logo && (
                            <div className="w-8 h-8 rounded bg-slate-900 flex items-center justify-center mx-auto mb-3">
                                <span className="text-white text-[10px] font-bold">
                                    {(company.name || 'CO').slice(0, 2).toUpperCase()}
                                </span>
                            </div>
                        )}
                        <p className="text-sm font-bold text-slate-900 uppercase tracking-wide">{company.name}</p>
                        {visibility.businessDetails && (
                            <>
                                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed px-4 whitespace-pre-wrap">
                                    {formatAddressWithStateCode(company.address, company.state)}
                                </p>
                                {company.gstin && <p className="text-[9px] text-slate-400 mt-0.5">GSTIN: {company.gstin}</p>}
                            </>
                        )}
                        <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-slate-500 mt-3">Tax Invoice</p>
                    </div>

                    {/* Meta */}
                    <div className="py-4 border-b border-dashed border-slate-300 space-y-1.5">
                        {[
                            ['Invoice', data.invoice_number],
                            ['Date', formatDate(data.date)],
                            ['Due', formatDate(data.due_date)],
                        ].map(([l, v]) => (
                            <div key={l} className="flex justify-between text-[10px]">
                                <span className="text-slate-400">{l}</span>
                                <span className="font-semibold text-slate-700">{v}</span>
                            </div>
                        ))}
                    </div>

                    {/* Customer */}
                    <div className="py-4 border-b border-dashed border-slate-300 text-[10px]">
                        <p className="text-[9px] uppercase tracking-widest text-slate-400 mb-1.5">Billed To</p>
                        <p className="text-xs font-semibold text-slate-800">{data.customer_name}</p>
                        <p className="text-slate-400 mt-0.5 leading-relaxed whitespace-pre-wrap">
                            {formatAddressWithStateCode(data.address, data.place_of_supply || data.state)}
                        </p>
                        {data.place_of_supply && <p className="mt-1 italic opacity-70">POS: {data.place_of_supply}</p>}
                    </div>

                    {/* Items */}
                    <div className="py-4 border-b border-dashed border-slate-300">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-200">
                                    <th className="pb-2 text-left   text-[9px] font-semibold uppercase tracking-wide text-slate-400">Item</th>
                                    <th className="pb-2 text-center text-[9px] font-semibold uppercase tracking-wide text-slate-400 w-8">Qty</th>
                                    <th className="pb-2 text-right  text-[9px] font-semibold uppercase tracking-wide text-slate-400 w-20">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dashed divide-slate-200">
                                {data.items.map((item, idx) => (
                                    <tr key={idx}>
                                        <td className="py-2">
                                            <p className="text-[10px] font-medium text-slate-800">{item?.name}</p>
                                            <p className="text-[9px] text-slate-400">{formatCurrency(item?.price)} × {item?.qty}</p>
                                            {item.hsn_code && <p className="text-[8px] text-slate-400">HSN: {item.hsn_code}</p>}
                                        </td>
                                        <td className="py-2 text-center text-[10px] text-slate-600">{item?.qty}</td>
                                        <td className="py-2 text-right  text-[10px] font-semibold text-slate-800"> {formatCurrency(item?.total || item.total_amount)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Totals */}
                    <div className="py-4 border-b border-dashed border-slate-300 space-y-1.5">
                        <TotalsStack data={data} visibility={visibility} />
                        <div className="pt-2">
                            <AmountInWords amount={data.grand_total} />
                        </div>
                        {visibility.taxSummary && <HsnSummaryTable items={data.items} />}
                    </div>

                    {/* Bank Details */}
                    {showBank && (
                        <div className="py-4 border-b border-dashed border-slate-300 space-y-1.5">
                            <p className="text-[9px] uppercase tracking-widest text-slate-400 mb-2">Payment Details</p>
                            {[
                                ['Bank', bankDetails?.bank_name],
                                ['A/C', bankDetails?.account_number],
                                ['IFSC', bankDetails?.ifsc],
                            ].map(([l, v]) => (
                                <div key={l} className="flex justify-between text-[10px]">
                                    <span className="text-slate-400">{l}</span>
                                    <span className="font-medium text-slate-700">{v}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Terms */}
                    {visibility.terms && (
                        <div className="py-4 border-b border-dashed border-slate-300">
                            <p className="text-[9px] text-slate-400 text-center leading-relaxed">{data.terms}</p>
                        </div>
                    )}

                    {/* Footer */}
                    <div className="pt-5 text-center space-y-1">
                        <p className="text-[10px] font-semibold text-slate-700 uppercase tracking-wider">Thank You</p>
                        <p className="text-[9px] text-slate-400">Visit Again</p>
                        <p className="text-[8px] text-slate-300 mt-2 uppercase tracking-widest">System Generated</p>
                    </div>

                </div>
            </div>
        ),
    };

    const renderTemplate = () => {
        try {
            return templates[templateId] || templates['modern'];
        } catch (error) {
            return (
                <div className="p-8 text-center text-rose-500 font-medium border-2 border-dashed border-rose-100 rounded-2xl">
                    <p className="text-sm">Failed to render template "{templateId}"</p>
                    <p className="text-xs text-slate-400 mt-1 font-mono">{error?.message}</p>
                </div>
            );
        }
    };

    return (
        <div
            id="invoice-document"
            className="w-full bg-white text-slate-900 flex flex-col shadow-xl rounded-xl border border-slate-100 overflow-hidden"
        >
            {renderTemplate()}
        </div>
    );
};

export default InvoiceDocument;