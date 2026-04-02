import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Checkbox from '../../../components/ui/Checkbox';
import { useSelector } from 'react-redux';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import InvoiceDocument from '../../invoices/components/InvoiceDocument';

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

    // Load initial settings from localStorage on mount
    React.useEffect(() => {
        if (activeCompany?.id || activeCompany?._id) {
            const companyId = activeCompany.id || activeCompany._id;
            const savedTemplate = localStorage.getItem(`invoice_template_${companyId}`);
            if (savedTemplate) {
                setSelectedTemplate(savedTemplate);
            }
            
            const savedVisibility = localStorage.getItem(`invoice_visibility_${companyId}`);
            if (savedVisibility) {
                try {
                    setVisibility(JSON.parse(savedVisibility));
                } catch (e) {
                    console.error("Failed to parse visibility settings");
                }
            }
        }
    }, [activeCompany]);

    const blueprints = [
        { id: 'modern', name: 'Modern', desc: 'Clean and minimal design' },
        { id: 'professional', name: 'Professional', desc: 'Premium modern design' },
        { id: 'classic', name: 'Classic', desc: 'Traditional boxed layout' },
        { id: 'tally', name: 'Tally Style', desc: 'Tally ERP style' },
        { id: 'thermal', name: 'POS Thermal', desc: '80mm thermal printers' }
    ];

    const handleSave = async () => {
        try {
            if (activeCompany?.id || activeCompany?._id) {
                const companyId = activeCompany.id || activeCompany._id;
                localStorage.setItem(`invoice_template_${companyId}`, selectedTemplate);
                localStorage.setItem(`invoice_visibility_${companyId}`, JSON.stringify(visibility));
                toast.success('Template settings saved successfully!');
            } else {
                toast.error('No active company selected');
            }
        } catch (error) {
            toast.error('Failed to save settings');
        }
    };

    const handlePrint = () => {
        const printContent = document.getElementById('invoice-preview');
        const printWindow = window.open('', '_blank');
        
        const html = `
            <!DOCTYPE html>
            <html>
                <head>
                    <title>Print Invoice - ${activeCompany?.name || 'Invoice'}</title>
                    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Public+Sans:wght@400;500;600;700;800;900&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
                    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                    <script src="https://cdn.tailwindcss.com"></script>
                    <script>
                        tailwind.config = {
                            theme: {
                                extend: {
                                    colors: {
                                        primary: '#372fa2',
                                    },
                                    fontFamily: {
                                        sans: ['Public Sans', 'Inter', 'sans-serif'],
                                        display: ['Manrope', 'Public Sans', 'sans-serif'],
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
                        .font-display { font-family: 'Manrope', sans-serif; }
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
        }, 1000);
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
                    <Button size="sm" onClick={handleSave} className="px-6">Save Changes</Button>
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
                        <InvoiceDocument 
                            templateId={selectedTemplate}
                            visibility={visibility}
                            companyData={activeCompany}
                            // Using default mock data for items in the settings preview
                        />
                    </div>
                </div>

                {/* Decorative BG element */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
            </div>
        </div>
    );
};

export default InvoiceTemplates;



