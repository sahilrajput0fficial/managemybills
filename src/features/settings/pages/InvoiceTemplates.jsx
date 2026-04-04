import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import { selectActiveCompany, updateCompany } from '../../../store/slices/companySlice';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Switch from '../../../components/ui/Switch';
import InvoiceDocument from '../../invoices/components/InvoiceDocument';

const InvoiceTemplates = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const activeCompany = useSelector(selectActiveCompany);
    
    // Local state for UI responsiveness before saving
    const [selectedTemplate, setSelectedTemplate] = useState('modern');
    const [visibility, setVisibility] = useState({
        logo: true,
        businessDetails: true,
        taxSummary: true,
        upiQr: false,
        terms: true,
        notes: true,
        bankDetails: true,
        signature: true
    });
    const [isSaving, setIsSaving] = useState(false);

    const hasChanges = JSON.stringify({
        templateId: selectedTemplate,
        visibility: visibility
    }) !== JSON.stringify(activeCompany?.invoice_settings || {
        templateId: 'modern',
        visibility: {
            logo: true,
            businessDetails: true,
            taxSummary: true,
            upiQr: false,
            terms: true,
            notes: true,
            bankDetails: true,
            signature: true
        }
    });

    // Load settings from activeCompany when it changes
    useEffect(() => {
        if (activeCompany?.invoice_settings) {
            const settings = activeCompany.invoice_settings;
            if (settings.templateId) setSelectedTemplate(settings.templateId);
            if (settings.visibility) setVisibility(settings.visibility);
        }
    }, [activeCompany]);

    const blueprints = [
        { id: 'modern', name: 'Modern', desc: 'Clean corporate design', icon: 'layers' },
        { id: 'professional', name: 'Professional', desc: 'Premium industrial look', icon: 'shield_person' },
        { id: 'classic', name: 'Classic', desc: 'Standard business format', icon: 'article' },
        { id: 'tally', name: 'Tally Style', desc: 'Accounting software layout', icon: 'grid_view' },
        { id: 'thermal', name: 'POS Thermal', desc: 'Compact receipt format', icon: 'receipt_long' }
    ];

    const handleSave = async () => {
        try {
            setIsSaving(true);
            const companyId = activeCompany._id || activeCompany.id;
            if (companyId === 'default') {
                toast.error('Cannot save settings for Demo Company. Please create your own company.');
                setIsSaving(false);
                return;
            }

            const updates = {
                ...activeCompany,
                invoice_settings: {
                    templateId: selectedTemplate,
                    visibility: visibility
                }
            };

            await dispatch(updateCompany({ id: companyId, updates })).unwrap();
            setIsSaving(false);
            toast.success('Settings synced to your cloud account!');
        } catch (error) {
            setIsSaving(false);
            toast.error(error || 'Failed to save settings');
        }
    };

    const handlePrint = () => {
        const printContent = document.getElementById('invoice-preview');
        const printWindow = window.open('', '_blank');
        
        const html = `
            <!DOCTYPE html>
            <html>
                <head>
                    <title>Print Preview - ${activeCompany?.name || 'Invoice'}</title>
                    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Public+Sans:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
                    <script src="https://cdn.tailwindcss.com"></script>
                    <style>
                        @media print {
                            body { margin: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                        }
                    </style>
                </head>
                <body class="bg-white">
                    ${printContent.innerHTML}
                </body>
            </html>
        `;

        printWindow.document.write(html);
        printWindow.document.close();
        setTimeout(() => {
            printWindow.print();
        }, 1000);
    };

    return (
        <div className="h-screen flex flex-col bg-[#F8FAFC]">
            {/* --- Top Navbar --- */}
            <header className="h-16 flex items-center justify-between px-6 bg-white border-b border-slate-200 shrink-0 z-20">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => navigate('/settings')}
                        className="p-2 rounded-xl hover:bg-slate-100 transition-colors text-slate-500"
                    >
                        <span className="material-symbols-outlined font-black">arrow_back</span>
                    </button>
                    <div>
                        <h1 className="text-lg font-black text-slate-900 leading-none">Invoice Templates</h1>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                            Cloud Sync • {selectedTemplate.toUpperCase()}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handlePrint} 
                        className="gap-2 rounded-xl border-slate-200 py-1.5"
                    >
                        <span className="material-symbols-outlined text-[18px]">print</span>
                        Preview
                    </Button>
                    <Button 
                        size="sm" 
                        onClick={handleSave} 
                        disabled={isSaving || !hasChanges}
                        className={`px-6 rounded-xl transition-all duration-300 min-w-[140px] py-1.5 flex items-center justify-center gap-2 ${
                            !hasChanges 
                            ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-200 cursor-default shadow-none' 
                            : 'bg-primary hover:bg-primary/90 shadow-primary/20 text-white shadow-lg'
                        }`}
                    >
                        {isSaving ? (
                            <>
                                <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                                <span className="text-primary font-bold">Saving...</span>
                            </>
                        ) : !hasChanges ? (
                            <>
                                <span className="material-symbols-outlined text-[18px]">done_all</span>
                                <span className="font-bold">Settings Saved</span>
                            </>
                        ) : (
                            'Save Changes'
                        )}
                    </Button>
                </div>
            </header>

            <main className="flex flex-1 overflow-hidden">
                {/* --- Selection Sidebar --- */}
                <aside className="w-80 bg-white border-r border-slate-200 flex flex-col overflow-y-auto custom-scrollbar shadow-[10px_0_30px_rgba(0,0,0,0.02)]">
                    <div className="p-6 space-y-8">
                        {/* Blueprint Picker */}
                        <section>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] mb-4 block">
                                Choose Template
                            </label>
                            <div className="grid grid-cols-1 gap-2.5">
                                {blueprints.map((bp) => (
                                    <button
                                        key={bp.id}
                                        onClick={() => setSelectedTemplate(bp.id)}
                                        className={`p-3.5 rounded-2xl flex items-start gap-4 transition-all duration-300 group text-left border-2 ${
                                            selectedTemplate === bp.id
                                            ? 'bg-primary/5 border-primary shadow-sm'
                                            : 'border-transparent bg-slate-50/50 hover:bg-slate-100 hover:border-slate-200'
                                        }`}
                                    >
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-active:scale-95 ${
                                            selectedTemplate === bp.id ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-white text-slate-400 border border-slate-200 group-hover:text-slate-600'
                                        }`}>
                                            <span className="material-symbols-outlined text-[20px]">{bp.icon}</span>
                                        </div>
                                        <div className="space-y-0.5">
                                            <div className={`text-[13px] font-black tracking-tight ${selectedTemplate === bp.id ? 'text-primary' : 'text-slate-700'}`}>
                                                {bp.name}
                                            </div>
                                            <div className="text-[10px] font-medium text-slate-400 line-clamp-1">
                                                {bp.desc}
                                            </div>
                                        </div>
                                        {selectedTemplate === bp.id && (
                                            <span className="material-symbols-outlined text-primary text-base ml-auto animate-in zoom-in duration-300">check_circle</span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </section>

                        <hr className="border-slate-100" />

                        {/* Visibility Settings */}
                        <section className="space-y-6">
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] mb-4 block">
                                    Document Visibility
                                </label>
                                <div className="space-y-1">
                                    <Switch 
                                        label="Logo & Branding" 
                                        checked={visibility.logo} 
                                        onChange={(v) => setVisibility({ ...visibility, logo: v })}
                                    />
                                    <Switch 
                                        label="Company Details" 
                                        checked={visibility.businessDetails} 
                                        onChange={(v) => setVisibility({ ...visibility, businessDetails: v })}
                                    />
                                    <Switch 
                                        label="Bank Account" 
                                        checked={visibility.bankDetails} 
                                        onChange={(v) => setVisibility({ ...visibility, bankDetails: v })}
                                    />
                                    <Switch 
                                        label="Document Signature" 
                                        checked={visibility.signature} 
                                        onChange={(v) => setVisibility({ ...visibility, signature: v })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] mb-4 block">
                                    Financial Summary
                                </label>
                                <div className="space-y-1">
                                    <Switch 
                                        label="GGT & Tax Summary" 
                                        checked={visibility.taxSummary} 
                                        onChange={(v) => setVisibility({ ...visibility, taxSummary: v })}
                                    />
                                    <Switch 
                                        label="UPI Payment QR" 
                                        checked={visibility.upiQr} 
                                        onChange={(v) => setVisibility({ ...visibility, upiQr: v })}
                                    />
                                    <Switch 
                                        label="Terms & T&C Box" 
                                        checked={visibility.terms} 
                                        onChange={(v) => setVisibility({ ...visibility, terms: v })}
                                    />
                                </div>
                            </div>
                        </section>
                    </div>
                </aside>

                {/* --- Enhanced Preview Area --- */}
                <section className="flex-1 bg-slate-100/50 flex flex-col relative overflow-hidden">
                    <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
                        style={{ backgroundImage: 'radial-gradient(#372fa2 1px, transparent 1px)', backgroundSize: '24px 24px' }} 
                    />
                    
                    <div className="flex-1 overflow-y-auto px-10 py-16 custom-scrollbar">
                        <div 
                            id="invoice-preview" 
                            className="bg-white mx-auto shadow-[0_25px_80px_-15px_rgba(0,0,0,0.12)] border border-slate-200 transition-all duration-700 hover:shadow-[0_45px_120px_-25px_rgba(37,47,162,0.15)] origin-top hover:scale-[1.01]"
                            style={{ width: selectedTemplate === 'thermal' ? '302px' : '820px' }}
                        >
                            <InvoiceDocument 
                                templateId={selectedTemplate}
                                visibility={visibility}
                                companyData={activeCompany}
                            />
                        </div>
                    </div>

                    {/* Status Pill */}
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 p-1.5 bg-white shadow-2xl rounded-2xl border border-slate-200 flex items-center gap-4">
                        <div className="flex items-center gap-2.5 px-4 h-9">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse ring-4 ring-emerald-500/20" />
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest whitespace-nowrap">Live Interactive Canvas</span>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default InvoiceTemplates;
