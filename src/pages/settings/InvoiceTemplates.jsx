import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Checkbox from '../../components/ui/Checkbox';
import { useSelector } from 'react-redux';
import { selectActiveCompany } from '../../store/slices/companySlice';

const InvoiceTemplates = () => {
    const navigate = useNavigate();
    const activeCompany = useSelector(selectActiveCompany);
    const [selectedTemplate, setSelectedTemplate] = useState('modern');
    const [visibility, setVisibility] = useState({
        logo: true,
        businessDetails: true,
        taxSummary: true,
        upiQr: false,
        terms: true,
        notes: true
    });

    const blueprints = [
        { id: 'modern', name: 'Modern', desc: 'Clean and minimal design' },
        { id: 'classic', name: 'Classic', desc: 'Traditional boxed layout' },
        { id: 'tally', name: 'Tally Style', desc: 'Tally ERP style' },
        { id: 'thermal', name: 'POS Thermal', desc: '80mm thermal printers' }
    ];

    const handlePrint = () => {
        const printContent = document.getElementById('invoice-preview');
        const printWindow = window.open('', '_blank');
        
        const html = `
            <!DOCTYPE html>
            <html>
                <head>
                    <title>Print Invoice - ${activeCompany.name}</title>
                    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Public+Sans:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
                    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                    <script src="https://cdn.tailwindcss.com"></script>
                    <script>
                        tailwind.config = {
                            theme: {
                                extend: {
                                    colors: {
                                        primary: '#372fa2',
                                    }
                                }
                            }
                        }
                    </script>
                    <style>
                        @media print {
                            body { 
                                margin: 0; 
                                -webkit-print-color-adjust: exact !important; 
                                print-color-adjust: exact !important; 
                            }
                            .no-print { display: none !important; }
                            @page { margin: 1cm; }
                        }
                        body { 
                            font-family: 'Public Sans', 'Inter', sans-serif;
                            background: white;
                        }
                        /* Material Symbols sizing fix for print */
                        .material-symbols-outlined {
                            font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
                            display: inline-block;
                            line-height: 1;
                        }
                    </style>
                </head>
                <body class="p-4">
                    <div class="print-container">
                        ${printContent.innerHTML}
                    </div>
                </body>
            </html>
        `;

        printWindow.document.write(html);
        printWindow.document.close();
        
        // Give more time for fonts and icons to load
        setTimeout(() => {
            printWindow.print();
        }, 800);
    };

    return (
        <div className="h-[calc(100vh-100px)] flex flex-col gap-4 animate-in fade-in duration-500 overflow-hidden text-left">
            {/* Top Bar - Header & Actions */}
            <div className="flex items-center justify-between px-2 shrink-0">
                <div className="flex items-center gap-4">
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => navigate('/settings')}
                        className="h-10 w-10 p-0 rounded-xl"
                    >
                        <span className="material-symbols-outlined font-bold">arrow_back</span>
                    </Button>
                    <div className="space-y-0.5">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Invoice Templates</h2>
                        <p className="text-[10px] text-slate-500">Pick a blueprint and customize print visibility.</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" size="sm" onClick={handlePrint} className="gap-2">
                        <span className="material-symbols-outlined text-sm">print</span>
                        Print Preview
                    </Button>
                    <Button size="sm" className="px-6">Save Changes</Button>
                </div>
            </div>

            {/* Horizontal Navigation & Settings */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 flex flex-col md:flex-row items-center justify-between gap-4 shrink-0 shadow-sm mx-2">
                {/* Template Tabs */}
                <div className="flex items-center gap-1 p-1 bg-slate-50 dark:bg-slate-800/50 rounded-xl w-full md:w-auto">
                    {blueprints.map((bp) => (
                        <button
                            key={bp.id}
                            onClick={() => setSelectedTemplate(bp.id)}
                            className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-xs font-bold transition-all duration-200 flex items-center gap-2 ${
                                selectedTemplate === bp.id 
                                ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' 
                                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                            }`}
                        >
                            <span className="material-symbols-outlined text-base">description</span>
                            {bp.name}
                        </button>
                    ))}
                </div>

                {/* Print Visibility Controls */}
                <div className="flex flex-wrap items-center gap-6 px-4 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 pt-4 md:pt-0 w-full md:w-auto">
                    {[
                        { id: 'logo', label: 'Logo' },
                        { id: 'taxSummary', label: 'Tax' },
                        { id: 'upiQr', label: 'QR' },
                        { id: 'terms', label: 'Terms' },
                    ].map((item) => (
                        <div key={item.id} className="flex items-center gap-2 group">
                            <Checkbox 
                                checked={visibility[item.id]} 
                                onChange={(checked) => setVisibility({ ...visibility, [item.id]: checked })}
                                size="sm"
                            />
                            <span className="text-[10px] font-bold uppercase text-slate-500 group-hover:text-slate-700 transition-colors cursor-pointer" onClick={() => setVisibility({ ...visibility, [item.id]: !visibility[item.id] })}>
                                {item.label}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Complete Screen Width Preview */}
            <div className="flex-1 bg-slate-100 dark:bg-slate-950/50 overflow-hidden relative group">
                <div className="h-full overflow-y-auto custom-scrollbar p-6 md:p-10 flex justify-center">
                    <div id="invoice-preview" className="w-full max-w-[1000px] shadow-2xl origin-top transition-all duration-500 transform hover:scale-[1.01]">
                        <div className={`w-full bg-white text-slate-900 min-h-full flex flex-col animate-in zoom-in-95 duration-500 ${
                            selectedTemplate === 'tally' ? 'font-mono' : 
                            selectedTemplate === 'classic' ? 'font-sans antialiased' : 
                            'font-sans tracking-tight'
                        }`}>
                        {selectedTemplate === 'classic' ? (
                            <div className="flex flex-col flex-1">
                                <h1 className="text-center text-sm font-black uppercase mb-4 border-b-2 border-slate-900 pb-1">TAX INVOICE</h1>
                                
                                <div className="grid grid-cols-2 border-2 border-slate-900">
                                    <div className="p-4 border-r-2 border-slate-900 space-y-1">
                                        <h2 className="text-sm font-black uppercase tracking-tight">{activeCompany.name}</h2>
                                        <p className="text-xs font-bold text-slate-600">Phone no.: 9700996393</p>
                                        <p className="text-xs font-bold text-slate-600">Email id: rahultrontend@gmail.com</p>
                                    </div>
                                    <div className="p-4 space-y-1">
                                        <div className="flex justify-between items-center text-xs font-bold">
                                            <span>Invoice No.</span>
                                            <span className="border-b border-slate-900 min-w-[120px]">INV-2024-001</span>
                                        </div>
                                        <div className="flex justify-between items-center text-xs font-bold">
                                            <span>Date</span>
                                            <span className="border-b border-slate-900 min-w-[120px]">15-03-2026</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-[3fr_2fr] border-x-2 border-b-2 border-slate-900">
                                    <div className="p-3 border-r-2 border-slate-900">
                                        <h3 className="text-xs font-bold mb-2">Bill To</h3>
                                        <div className="space-y-0.5">
                                            <p className="text-xs font-black uppercase">John Doe (Sample Customer)</p>
                                            <p className="text-[10px] font-medium text-slate-500">123 Business Avenue,</p>
                                            <p className="text-[10px] font-medium text-slate-500">Tech Park, Sector 5,</p>
                                            <p className="text-[10px] font-medium text-slate-500">New Delhi, 110001</p>
                                            <p className="text-xs font-bold text-slate-900 mt-1">Contact No.: 98730924334</p>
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
                                            <tr className="border-b border-slate-200">
                                                <td className="p-1.5 border-r-2 border-slate-900 text-center">1</td>
                                                <td className="p-1.5 border-r-2 border-slate-900">Syrotech XPON ONT (1GE + Wifi)</td>
                                                <td className="p-1.5 border-r-2 border-slate-900 text-center">1</td>
                                                <td className="p-1.5 border-r-2 border-slate-900 text-center">NOS</td>
                                                <td className="p-1.5 border-r-2 border-slate-900 text-right">2350.00</td>
                                                <td className="p-1.5 text-right font-bold">2350.00</td>
                                            </tr>
                                            <tr className="border-b border-slate-200">
                                                <td className="p-1.5 border-r-2 border-slate-900 text-center">2</td>
                                                <td className="p-1.5 border-r-2 border-slate-900">
                                                    <p>Recharge Plan</p>
                                                    <p className="text-[10px] text-slate-500 uppercase">Airline Internet Recharge 40Mbps @ 650 Rs.</p>
                                                </td>
                                                <td className="p-1.5 border-r-2 border-slate-900 text-center">1</td>
                                                <td className="p-1.5 border-r-2 border-slate-900 text-center">NOS</td>
                                                <td className="p-1.5 border-r-2 border-slate-900 text-right">650.00</td>
                                                <td className="p-1.5 text-right font-bold">650.00</td>
                                            </tr>
                                            <tr className="h-20">
                                                <td className="p-1.5 border-r-2 border-slate-900"></td>
                                                <td className="p-1.5 border-r-2 border-slate-900"></td>
                                                <td className="p-1.5 border-r-2 border-slate-900"></td>
                                                <td className="p-1.5 border-r-2 border-slate-900"></td>
                                                <td className="p-1.5 border-r-2 border-slate-900"></td>
                                                <td className="p-1.5"></td>
                                            </tr>
                                        </tbody>
                                        <tfoot>
                                            <tr className="bg-slate-50">
                                                <td colSpan="2" className="p-1.5 border-r-2 border-slate-900 text-right font-bold">Total</td>
                                                <td className="p-1.5 border-r-2 border-slate-900 text-center font-bold">2</td>
                                                <td className="p-1.5 border-r-2 border-slate-900 font-bold"></td>
                                                <td className="p-1.5 border-r-2 border-slate-900 font-bold"></td>
                                                <td className="p-1.5 text-right font-black">3000.00</td>
                                            </tr>
                                        </tfoot>
                                    </table>

                                    <div className="grid grid-cols-[3fr_2fr] border-b-2 border-slate-900">
                                        <div className="p-3 border-r-2 border-slate-900 space-y-4">
                                            <div className="flex gap-2 text-xs">
                                                <span className="font-bold whitespace-nowrap">Invoice Amount in Words</span>
                                                <div className="border-b border-slate-900 flex-1 relative top-[-2px]">
                                                    <span className="italic px-2">Three Thousand Rupees only</span>
                                                </div>
                                            </div>
                                            <div className="flex gap-2 text-xs">
                                                <span className="font-bold whitespace-nowrap">Payment Mode</span>
                                                <div className="border-b border-slate-900 flex-1 relative top-[-2px]">
                                                    <span className="px-2"></span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="p-3 space-y-1 text-xs">
                                            <h4 className="font-black mb-2 uppercase">Amounts:</h4>
                                            <div className="flex justify-between font-bold">
                                                <span>Sub Total</span>
                                                <span>3000.00</span>
                                            </div>
                                            <div className="flex justify-between font-bold">
                                                <span>Total</span>
                                                <span>3000.00</span>
                                            </div>
                                            <div className="flex justify-between font-bold">
                                                <span>Received</span>
                                                <span>0.00</span>
                                            </div>
                                            <div className="flex justify-between font-black border-t border-slate-900 pt-1">
                                                <span>Balance</span>
                                                <span>3000.00</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2">
                                        <div className="p-3 border-r-2 border-slate-900 min-h-[80px]">
                                            <h4 className="text-xs font-bold mb-1">Terms and conditions:</h4>
                                            <p className="text-[10px] text-slate-500 italic leading-tight">Thanks for doing business with us!</p>
                                        </div>
                                        <div className="p-3 text-right flex flex-col justify-between items-start min-h-[80px]">
                                            <h4 className="text-xs font-bold mb-2">Company's bank details:</h4>
                                            <div className="w-full mt-auto">
                                                <div className="border-b border-slate-900 w-3/4 ml-auto mb-1" />
                                                <p className="text-[10px] font-bold text-slate-900 text-center w-full">Authorized Signatory</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : selectedTemplate === 'tally' ? (
                            <div className="flex flex-col flex-1 text-left border border-slate-200 shadow-sm rounded-sm overflow-hidden">
                                {/* Tally Header */}
                                <div className="bg-primary text-white py-3 px-6 flex justify-between items-center shrink-0">
                                    <div className="flex items-center gap-2">
                                        <span className="material-symbols-outlined text-2xl">receipt_long</span>
                                        <span className="font-black tracking-wider text-base uppercase italic">NowBilling24</span>
                                    </div>
                                    <h1 className="text-xl font-black tracking-[0.3em] uppercase">Tax Invoice</h1>
                                    <div className="w-20"></div>
                                </div>

                                <div className="flex-1 overflow-y-auto custom-scrollbar">
                                    {/* Seller Info & Metadata Grid */}
                                    <div className="grid grid-cols-2 border-b border-slate-200">
                                        <div className="p-5 border-r border-slate-200">
                                            <h2 className="text-lg font-black text-primary uppercase mb-3">{activeCompany.name}</h2>
                                            <div className="space-y-1 text-xs font-bold text-slate-600">
                                                <p><span className="text-slate-400 uppercase">PAN:</span> ABCDE1234F</p>
                                                <p><span className="text-slate-400 uppercase">GSTIN:</span> {activeCompany.gst || '27ABCDE1234F1Z5'}</p>
                                                <p><span className="text-slate-400 uppercase">State:</span> Maharashtra (27)</p>
                                                <p><span className="text-slate-400 uppercase">Contact:</span> +91 98765 43210</p>
                                                <p><span className="text-slate-400 uppercase">Email:</span> billing@bebran.digital</p>
                                            </div>
                                        </div>
                                        <div className="bg-slate-50/50">
                                            <div className="grid grid-cols-2 border-b border-slate-200">
                                                <div className="p-3 border-r border-slate-200 space-y-1">
                                                    <p className="text-[10px] uppercase font-black text-slate-400">Invoice No.</p>
                                                    <p className="text-xs font-black uppercase">INV-2024-001</p>
                                                </div>
                                                <div className="p-3 space-y-1">
                                                    <p className="text-[10px] uppercase font-black text-slate-400">Dated</p>
                                                    <p className="text-xs font-black uppercase">15-Mar-2026</p>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 border-b border-slate-200">
                                                <div className="p-3 border-r border-slate-200 space-y-1">
                                                    <p className="text-[10px] uppercase font-black text-slate-400">Payment Mode</p>
                                                    <p className="text-xs font-black uppercase">Online / Immediate</p>
                                                </div>
                                                <div className="p-3 space-y-1">
                                                    <p className="text-[10px] uppercase font-black text-slate-400">Reference No.</p>
                                                    <p className="text-xs font-black uppercase">REF-9921</p>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2">
                                                <div className="p-3 border-r border-slate-200 space-y-1">
                                                    <p className="text-[10px] uppercase font-black text-slate-400">Buyer's Order No.</p>
                                                    <p className="text-xs font-black uppercase">ORD-772</p>
                                                </div>
                                                <div className="p-3 space-y-1">
                                                    <p className="text-[10px] uppercase font-black text-slate-400">Terms of Delivery</p>
                                                    <p className="text-xs font-black uppercase">Door Delivery</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Buyer Info */}
                                    <div className="p-5 border-b border-slate-200 bg-white">
                                        <p className="text-[10px] uppercase font-black text-slate-400 mb-2 tracking-[0.2em]">Buyer (Bill To)</p>
                                        <h3 className="text-sm font-black text-slate-900 mb-1 uppercase tracking-tight">John Doe (Sample Customer)</h3>
                                        <p className="text-slate-500 text-xs max-w-md font-bold leading-relaxed mb-3">
                                            123 Innovation Drive, Tech Park, Pune, Maharashtra, 411001, India
                                        </p>
                                        <div className="flex gap-6 text-xs font-black">
                                            <p><span className="text-slate-400 uppercase mr-2">GSTIN:</span> 27XXXXX0000X1Z1</p>
                                            <p><span className="text-slate-400 uppercase mr-2">State:</span> Maharashtra (27)</p>
                                        </div>
                                    </div>

                                    {/* Items Table */}
                                    <div className="border-b border-slate-200">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="bg-slate-100 border-b border-slate-200 text-[10px] uppercase font-black text-slate-500">
                                                    <th className="py-2 px-3 w-10 text-center border-r border-slate-200 uppercase">Sl No.</th>
                                                    <th className="py-2 px-3 border-r border-slate-200 uppercase">Description of Goods</th>
                                                    <th className="py-2 px-3 text-center border-r border-slate-200 uppercase w-16">HSN/SAC</th>
                                                    <th className="py-2 px-3 text-center border-r border-slate-200 uppercase w-16">Quantity</th>
                                                    <th className="py-2 px-3 text-right border-r border-slate-200 uppercase w-20">Rate</th>
                                                    <th className="py-2 px-3 text-center border-r border-slate-200 uppercase w-12">per</th>
                                                    <th className="py-2 px-3 text-right uppercase w-24">Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody className="text-xs font-bold">
                                                <tr className="border-b border-slate-100 align-top">
                                                    <td className="py-3 px-3 text-center border-r border-slate-100 uppercase">1</td>
                                                    <td className="py-3 px-3 border-r border-slate-100 uppercase">
                                                        <p className="text-slate-900 mb-0.5">Syrotech XPON ONT (1GE + Wifi)</p>
                                                        <p className="text-[8px] text-slate-400">Includes setup and configuration</p>
                                                    </td>
                                                    <td className="py-3 px-3 text-center border-r border-slate-100 uppercase">8517</td>
                                                    <td className="py-3 px-3 text-center border-r border-slate-100 uppercase">1.00 Nos</td>
                                                    <td className="py-3 px-3 text-right border-r border-slate-100 uppercase">2,450.00</td>
                                                    <td className="py-3 px-3 text-center border-r border-slate-100 uppercase">Nos</td>
                                                    <td className="py-3 px-3 text-right text-slate-900 font-black tracking-tight">2,450.00</td>
                                                </tr>
                                                <tr className="border-b border-slate-100 align-top">
                                                    <td className="py-3 px-3 text-center border-r border-slate-100 uppercase">2</td>
                                                    <td className="py-3 px-3 border-r border-slate-100 uppercase">
                                                        <p className="text-slate-900 mb-0.5">Recharge Plan - Business Fiber</p>
                                                        <p className="text-[8px] text-slate-400">300 Mbps Unlimited Data (1 Month)</p>
                                                    </td>
                                                    <td className="py-3 px-3 text-center border-r border-slate-100 uppercase">9984</td>
                                                    <td className="py-3 px-3 text-center border-r border-slate-100 uppercase">1.00 Mon</td>
                                                    <td className="py-3 px-3 text-right border-r border-slate-100 uppercase">1,200.00</td>
                                                    <td className="py-3 px-3 text-center border-r border-slate-100 uppercase">Month</td>
                                                    <td className="py-3 px-3 text-right text-slate-900 font-black tracking-tight">1,200.00</td>
                                                </tr>
                                                <tr className="h-12">
                                                    <td className="border-r border-slate-100 uppercase"></td>
                                                    <td className="border-r border-slate-100 uppercase"></td>
                                                    <td className="border-r border-slate-100 uppercase"></td>
                                                    <td className="border-r border-slate-100 uppercase"></td>
                                                    <td className="border-r border-slate-100 uppercase"></td>
                                                    <td className="border-r border-slate-100 uppercase"></td>
                                                    <td></td>
                                                </tr>
                                            </tbody>
                                            <tfoot>
                                                <tr className="bg-slate-50 border-t-2 border-slate-200">
                                                    <td className="py-2 px-3 text-right font-black border-r border-slate-200 uppercase text-xs" colSpan="3">Total</td>
                                                    <td className="py-2 px-3 text-center border-r border-slate-200 font-black">2.00</td>
                                                    <td className="border-r border-slate-200 font-black" colSpan="2"></td>
                                                    <td className="py-2 px-3 text-right font-black text-primary text-sm">₹ 3,650.00</td>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>

                                    {/* Amount in Words */}
                                    <div className="p-4 border-b border-slate-200 text-left">
                                        <p className="text-[10px] uppercase font-black text-slate-400 mb-1">Amount Chargeable (in words)</p>
                                        <p className="text-xs font-black text-slate-800 italic">INR Three Thousand Six Hundred and Fifty Only</p>
                                    </div>

                                    {/* Tax Breakdown */}
                                    {visibility.taxSummary && (
                                        <div className="p-5 border-b border-slate-200 bg-white">
                                            <p className="text-[10px] uppercase font-black text-slate-400 mb-3 tracking-[0.2em]">Tax Breakdown</p>
                                            <div className="overflow-hidden border border-slate-200 rounded-sm">
                                                <table className="w-full text-left text-xs border-collapse font-bold">
                                                    <thead className="bg-slate-50 text-[9px] uppercase font-black text-slate-500">
                                                        <tr>
                                                            <th className="p-2 border-r border-b border-slate-200 text-center" rowSpan="2">HSN/SAC</th>
                                                            <th className="p-2 border-r border-b border-slate-200 text-right" rowSpan="2">Taxable Value</th>
                                                            <th className="p-2 border-r border-b border-slate-200 text-center" colSpan="2">Central Tax</th>
                                                            <th className="p-2 border-r border-b border-slate-200 text-center" colSpan="2">State Tax</th>
                                                            <th className="p-2 border-b border-slate-200 text-right" rowSpan="2">Total Tax</th>
                                                        </tr>
                                                        <tr>
                                                            <th className="p-1 border-r border-b border-slate-200 text-center">Rate</th>
                                                            <th className="p-1 border-r border-b border-slate-200 text-right">Amount</th>
                                                            <th className="p-1 border-r border-b border-slate-200 text-center">Rate</th>
                                                            <th className="p-1 border-r border-b border-slate-200 text-right">Amount</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="text-slate-700">
                                                        <tr className="border-b border-slate-100">
                                                            <td className="p-2 border-r border-slate-100 text-center uppercase">8517</td>
                                                            <td className="p-2 border-r border-slate-100 text-right tracking-tight">2,450.00</td>
                                                            <td className="p-2 border-r border-slate-100 text-center">9%</td>
                                                            <td className="p-2 border-r border-slate-100 text-right tracking-tight">220.50</td>
                                                            <td className="p-2 border-r border-slate-100 text-center">9%</td>
                                                            <td className="p-2 border-r border-slate-100 text-right tracking-tight">220.50</td>
                                                            <td className="p-2 text-right text-slate-900 font-black tracking-tight">441.00</td>
                                                        </tr>
                                                        <tr className="border-b border-slate-100">
                                                            <td className="p-2 border-r border-slate-100 text-center uppercase">9984</td>
                                                            <td className="p-2 border-r border-slate-100 text-right tracking-tight">1,200.00</td>
                                                            <td className="p-2 border-r border-slate-100 text-center">9%</td>
                                                            <td className="p-2 border-r border-slate-100 text-right tracking-tight">108.00</td>
                                                            <td className="p-2 border-r border-slate-100 text-center">9%</td>
                                                            <td className="p-2 border-r border-slate-100 text-right tracking-tight">108.00</td>
                                                            <td className="p-2 text-right text-slate-900 font-black tracking-tight">216.00</td>
                                                        </tr>
                                                    </tbody>
                                                    <tfoot className="bg-slate-50 font-black text-slate-900">
                                                        <tr>
                                                            <td className="p-2 border-r border-slate-200 text-right uppercase text-[10px]">Total</td>
                                                            <td className="p-2 border-r border-slate-200 text-right tracking-tight">3,650.00</td>
                                                            <td className="p-2 border-r border-slate-200 uppercase"></td>
                                                            <td className="p-2 border-r border-slate-200 text-right tracking-tight">328.50</td>
                                                            <td className="p-2 border-r border-slate-200 uppercase"></td>
                                                            <td className="p-2 border-r border-slate-200 text-right tracking-tight">328.50</td>
                                                            <td className="p-2 text-right text-primary">₹ 657.00</td>
                                                        </tr>
                                                    </tfoot>
                                                </table>
                                            </div>
                                            <p className="mt-3 text-[10px] uppercase font-black text-slate-400 mb-1">Tax Amount (in words)</p>
                                            <p className="text-xs font-black text-slate-800 italic">INR Six Hundred and Fifty Seven Only</p>
                                        </div>
                                    )}

                                    {/* Footer Boxes */}
                                    <div className="grid grid-cols-2 min-h-[140px]">
                                        <div className="p-5 border-r border-slate-200 space-y-4">
                                            <div className="space-y-1">
                                                <p className="text-[10px] uppercase font-black text-slate-400 mb-2">Declaration</p>
                                                <p className="text-xs text-slate-500 font-bold italic leading-relaxed">
                                                    We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.
                                                </p>
                                            </div>
                                            <div className="space-y-1.5 pt-2">
                                                <p className="text-[10px] uppercase font-black text-slate-400">Bank Details</p>
                                                <div className="text-xs font-bold space-y-0.5 text-slate-600">
                                                    <p><span className="text-slate-400 uppercase w-16 inline-block">Holder:</span> Bebran Digital Solutions</p>
                                                    <p><span className="text-slate-400 uppercase w-16 inline-block">Bank:</span> HDFC Bank Ltd.</p>
                                                    <p><span className="text-slate-400 uppercase w-16 inline-block">A/C No:</span> 50100223344556</p>
                                                    <p><span className="text-slate-400 uppercase w-16 inline-block">IFS Code:</span> HDFC0001234</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="p-5 flex flex-col justify-between items-end bg-slate-50/30">
                                            <div className="text-right">
                                                <p className="text-[10px] uppercase font-black text-slate-400 mb-1">For {activeCompany.name}</p>
                                            </div>
                                            <div className="text-center w-full max-w-[180px] pt-8">
                                                <div className="h-10 mb-2 border-b-2 border-dotted border-slate-300 flex items-center justify-center">
                                                    <span className="text-[10px] text-slate-300 uppercase font-black tracking-widest opacity-60">Electronic Signature</span>
                                                </div>
                                                <p className="text-xs font-black uppercase text-slate-900 tracking-tight">Authorized Signatory</p>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="p-3 bg-slate-100 text-center border-t border-slate-200">
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Subject to Local Jurisdiction</p>
                                    </div>
                                </div>
                            </div>
                        ) : selectedTemplate === 'thermal' ? (
                            <div className="flex flex-col flex-1 items-center bg-white p-4 font-mono text-xs uppercase text-black">
                                <div className="w-full max-w-[400px] border-2 border-slate-200 p-6 space-y-6 shadow-lg bg-white">
                                    <div className="text-center space-y-2">
                                        <h2 className="text-xl font-black tracking-tighter">{activeCompany.name}</h2>
                                        <p className="font-bold text-slate-500">Shop No. 12, Ground Floor, Tech Park</p>
                                        <p className="font-bold">GSTIN: {activeCompany.gst || '07AAAAA0000A1Z5'}</p>
                                        <p className="font-bold border-y-2 border-black py-1 mt-4 text-sm tracking-widest">TAX INVOICE</p>
                                    </div>

                                    <div className="space-y-1 font-bold">
                                        <div className="flex justify-between">
                                            <span>Invoice #: INV-2024-001</span>
                                            <span>Date: 15-03-26</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Cashier: Admin</span>
                                            <span>Time: 14:30</span>
                                        </div>
                                    </div>

                                    <div className="border-t border-dashed border-black" />

                                    <table className="w-full font-bold">
                                        <thead>
                                            <tr className="border-b border-black">
                                                <th className="text-left py-2">ITEM DESCRIPTION</th>
                                                <th className="text-right py-2">QTY</th>
                                                <th className="text-right py-2">PRICE</th>
                                                <th className="text-right py-2">TOTAL</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-dashed divide-slate-200">
                                            <tr>
                                                <td className="py-2">SYROTECH XPON ONT (1GE + WIFI)</td>
                                                <td className="text-right">1</td>
                                                <td className="text-right">2350</td>
                                                <td className="text-right">2350</td>
                                            </tr>
                                            <tr>
                                                <td className="py-2">RECHARGE PLAN - 40MBPS</td>
                                                <td className="text-right">1</td>
                                                <td className="text-right">650</td>
                                                <td className="text-right">650</td>
                                            </tr>
                                        </tbody>
                                    </table>

                                    <div className="border-t border-dashed border-black pt-2 space-y-1 font-black">
                                        <div className="flex justify-between">
                                            <span>SUB TOTAL:</span>
                                            <span>₹ 3000.00</span>
                                        </div>
                                        {visibility.taxSummary && (
                                            <div className="flex justify-between font-bold text-slate-600">
                                                <span>TOTAL CGST (0%):</span>
                                                <span>₹ 0.00</span>
                                            </div>
                                        )}
                                        {visibility.taxSummary && (
                                            <div className="flex justify-between font-bold text-slate-600">
                                                <span>TOTAL SGST (0%):</span>
                                                <span>₹ 0.00</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between text-lg border-t-2 border-black pt-2">
                                            <span>GRAND TOTAL:</span>
                                            <span>₹ 3000.00</span>
                                        </div>
                                    </div>

                                    <div className="text-center pt-6 space-y-2 border-t border-dashed border-black">
                                        <p className="font-black italic">THANK YOU FOR YOUR BUSINESS!</p>
                                        <p className="text-[10px] text-slate-400">Goods once sold cannot be returned.</p>
                                        <p className="text-[10px] text-slate-400 font-black">VISIT AGAIN</p>
                                    </div>
                                    <div className="flex justify-center pt-4">
                                        <div className="w-24 h-24 bg-slate-100 flex items-center justify-center border border-slate-300">
                                            <span className="material-symbols-outlined text-4xl text-slate-400">qr_code_2</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col flex-1 p-8 md:p-12 relative">
                                {/* Modern Header */}
                                <div className="flex justify-between items-start mb-12">
                                    <div className="space-y-4">
                                        {visibility.logo && (
                                            <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center">
                                                <span className="material-symbols-outlined text-primary text-4xl">domain</span>
                                            </div>
                                        )}
                                        <div>
                                            <h1 className="text-4xl font-black text-primary tracking-tighter mb-1">INVOICE</h1>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Original for Recipient</p>
                                        </div>
                                    </div>
                                    <div className="text-right space-y-4">
                                        <div className="space-y-1">
                                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Invoice Date</p>
                                            <p className="text-sm font-black text-slate-900">15 March 2026</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Invoice No.</p>
                                            <p className="text-sm font-black text-slate-900">#INV-2024-001</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Modern Addresses */}
                                <div className="grid grid-cols-2 gap-12 mb-12">
                                    <div className="space-y-4">
                                        <div>
                                            <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">From</p>
                                            <h2 className="text-lg font-black text-slate-900 mb-1">{activeCompany.name}</h2>
                                            <p className="text-xs text-slate-500 font-medium leading-relaxed">
                                                123 Business Avenue, Tech Park, Sector 5,<br/>New Delhi, 110001
                                            </p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">GSTIN: <span className="text-slate-900">{activeCompany.gst || '07AAAAA0000A1Z5'}</span></p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div>
                                            <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">To</p>
                                            <h2 className="text-lg font-black text-slate-900 mb-1">John Doe (Sample Customer)</h2>
                                            <p className="text-xs text-slate-500 font-medium leading-relaxed">
                                                456 Innovation Drive, Tech Park, Pune,<br/>Maharashtra, 411001
                                            </p>
                                        </div>
                                        <div className="space-y-1 text-right md:text-left">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">GSTIN: <span className="text-slate-900">27XXXXX0000X1Z1</span></p>
                                        </div>
                                    </div>
                                </div>

                                {/* Modern Items Table */}
                                <div className="mb-8">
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
                                            <tr className="group">
                                                <td className="py-6 px-2">
                                                    <p className="text-sm font-black text-slate-900 mb-1">Syrotech XPON ONT (1GE + Wifi)</p>
                                                    <p className="text-xs text-slate-400 font-medium uppercase">Installation Hardware</p>
                                                </td>
                                                <td className="py-6 px-2 text-center text-xs font-bold text-slate-500">8517</td>
                                                <td className="py-6 px-2 text-center text-xs font-bold text-slate-900">1 NOS</td>
                                                <td className="py-6 px-2 text-right text-xs font-bold text-slate-900">2350.00</td>
                                                <td className="py-6 px-2 text-right text-sm font-black text-primary">2350.00</td>
                                            </tr>
                                            <tr className="group">
                                                <td className="py-6 px-2">
                                                    <p className="text-sm font-black text-slate-900 mb-1">Recharge Plan</p>
                                                    <p className="text-xs text-slate-400 font-medium uppercase">40Mbps Unlimited Internet</p>
                                                </td>
                                                <td className="py-6 px-2 text-center text-xs font-bold text-slate-500">9984</td>
                                                <td className="py-6 px-2 text-center text-xs font-bold text-slate-900">1 NOS</td>
                                                <td className="py-6 px-2 text-right text-xs font-bold text-slate-900">650.00</td>
                                                <td className="py-6 px-2 text-right text-sm font-black text-primary">650.00</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>

                                {/* Modern Totals */}
                                <div className="mt-auto grid grid-cols-2 gap-12 pt-12 border-t border-slate-100">
                                    <div className="space-y-6">
                                        {visibility.terms && (
                                            <div className="space-y-2">
                                                <h4 className="text-xs font-black uppercase text-slate-400 tracking-widest">Terms & Conditions</h4>
                                                <p className="text-xs text-slate-500 font-medium leading-relaxed italic">
                                                    Payments are due within 15 days of invoice date. All technical support is subject to maintenance terms.
                                                </p>
                                            </div>
                                        )}
                                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
                                            <div className="size-10 bg-white rounded-xl shadow-sm flex items-center justify-center shrink-0">
                                                <span className="material-symbols-outlined text-primary">payments</span>
                                            </div>
                                            <div className="space-y-0.5">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Total Receivable</p>
                                                <p className="text-lg font-black text-primary">₹3,000.00</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center px-2 py-1">
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Subtotal</span>
                                            <span className="text-sm font-black text-slate-900">₹3,000.00</span>
                                        </div>
                                        {visibility.taxSummary && (
                                            <div className="flex justify-between items-center px-2 py-1 bg-slate-50 rounded-lg">
                                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tax (GST 0%)</span>
                                                <span className="text-sm font-black text-slate-900">₹0.00</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between items-center px-4 py-4 bg-primary rounded-2xl shadow-lg shadow-primary/20">
                                            <span className="text-xs font-black uppercase text-white/70 tracking-widest">Grand Total</span>
                                            <span className="text-2xl font-black text-white">₹3,000.00</span>
                                        </div>
                                        <p className="text-[10px] text-right font-bold text-slate-400 uppercase pt-2">Amounts in Words: Three Thousand Rupees Only</p>
                                    </div>
                                </div>

                                <div className="mt-12 pt-8 border-t border-slate-50 flex justify-between items-center">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-slate-900 uppercase">Authorized Signatory</p>
                                        <p className="text-xs text-primary font-bold italic">For {activeCompany.name}</p>
                                    </div>
                                    <p className="text-[10px] font-bold text-slate-400">This is a system generated invoice.</p>
                                </div>
                            </div>
                        )}
                        </div>
                    </div>
                </div>

                {/* Decorative BG element */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
            </div>
        </div>
    );
};

export default InvoiceTemplates;
