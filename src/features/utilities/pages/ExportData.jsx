import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/Input';

const ExportData = () => {
  const navigate = useNavigate();
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  
  const [config, setConfig] = useState({
    dataType: 'sales_invoices',
    format: 'excel',
    startDate: '2026-03-01',
    endDate: '2026-03-15'
  });

  const dataTypes = [
    { label: 'Sales Invoices', value: 'sales_invoices', icon: 'description', color: 'blue' },
    { label: 'Purchase Bills', value: 'purchase_bills', icon: 'receipt_long', color: 'amber' },
    { label: 'Expenses', value: 'expenses', icon: 'payments', color: 'rose' },
    { label: 'Parties / Contacts', value: 'parties', icon: 'groups', color: 'primary' },
    { label: 'Item Master', value: 'items', icon: 'inventory_2', color: 'emerald' },
    { label: 'Bank Ledger', value: 'bank_ledger', icon: 'account_balance', color: 'violet' },
    { label: 'Cash Ledger', value: 'cash_ledger', icon: 'savings', color: 'emerald' },
  ];

  const formats = [
    { label: 'Excel Spreadsheet (.xlsx)', value: 'excel', icon: 'table_view' },
    { label: 'CSV Comma Separated (.csv)', value: 'csv', icon: 'csv' },
    { label: 'Portable Document (.pdf)', value: 'pdf', icon: 'picture_as_pdf' },
    { label: 'JSON Data (.json)', value: 'json', icon: 'code' },
  ];

  const handleExport = () => {
    setIsExporting(true);
    setExportSuccess(false);
    
    // Simulate export process
    setTimeout(() => {
      setIsExporting(false);
      setExportSuccess(true);
      
      // Reset success message after 5 seconds
      setTimeout(() => setExportSuccess(false), 5000);
    }, 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigate('/')}
            className="mt-1 h-10 w-10 p-0 rounded-xl"
          >
            <span className="material-symbols-outlined font-bold">arrow_back</span>
          </Button>
          <div className="space-y-1">
            <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Export Data Centre</h1>
            <p className="text-slate-500 dark:text-slate-400">Bulk download your business records in multiple professional formats.</p>
          </div>
        </div>
        <Badge variant="subtle" color="primary" className="px-4 py-1.5 rounded-full font-black uppercase tracking-widest text-[10px]">
          Secure Export Protocol v2.0
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Step 1: Data Type */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-0 border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/20">
                <div className="flex items-center gap-3">
                    <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-black text-sm">1</div>
                    <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-wider text-sm">Select Data for Export</h3>
                </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {dataTypes.map((type) => (
                  <button
                    key={type.value}
                    onClick={() => setConfig({ ...config, dataType: type.value })}
                    className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left group ${
                      config.dataType === type.value 
                        ? 'border-primary bg-primary/5 shadow-sm shadow-primary/10' 
                        : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 bg-white dark:bg-slate-900/40'
                    }`}
                  >
                    <div className={`size-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${
                        config.dataType === type.value ? 'bg-primary text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}>
                      <span className="material-symbols-outlined">{type.icon}</span>
                    </div>
                    <div>
                      <p className={`font-bold transition-colors ${config.dataType === type.value ? 'text-primary' : 'text-slate-900 dark:text-white'}`}>
                        {type.label}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">
                        {type.value.replace('_', ' ')}
                      </p>
                    </div>
                    {config.dataType === type.value && (
                      <span className="material-symbols-outlined ml-auto text-primary font-bold">check_circle</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* Configuration Card */}
          <Card className="p-0 border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/20">
                <div className="flex items-center gap-3">
                    <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-black text-sm">2</div>
                    <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-wider text-sm">Configure Parameters</h3>
                </div>
            </div>
            <div className="p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input 
                   label="Start Date"
                   type="date"
                   value={config.startDate}
                   onChange={(e) => setConfig({...config, startDate: e.target.value})}
                />
                <Input 
                   label="End Date"
                   type="date"
                   value={config.endDate}
                   onChange={(e) => setConfig({...config, endDate: e.target.value})}
                />
              </div>

              <div className="space-y-4">
                <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] block">Choose Export Format</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {formats.map((f) => (
                    <button
                      key={f.value}
                      onClick={() => setConfig({ ...config, format: f.value })}
                      className={`flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                        config.format === f.value 
                          ? 'border-primary bg-primary/5 text-primary shadow-sm' 
                          : 'border-slate-100 dark:border-slate-800 text-slate-400 hover:border-slate-200 dark:hover:border-slate-700'
                      }`}
                    >
                      <span className="material-symbols-outlined text-2xl">{f.icon}</span>
                      <span className="text-[10px] font-black uppercase tracking-tighter">{f.value}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar: Export Action */}
        <div className="space-y-6">
          <Card className="p-8 !border-none !bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-2xl relative overflow-hidden group rounded-[32px] sticky top-6">
            <div className="relative z-10 space-y-8">
              <div>
                <p className="text-[10px] font-black text-primary-400 uppercase tracking-[0.4em] mb-4">Export Summary</p>
                <div className="space-y-4">
                    <div className="flex justify-between items-center py-3 border-b border-white/5">
                        <span className="text-slate-400 text-xs font-bold">Category</span>
                        <Badge className="bg-white/10 text-white border-none text-[10px] uppercase font-black">{config.dataType.replace('_', ' ')}</Badge>
                    </div>
                    <div className="flex justify-between items-center py-3 border-b border-white/5">
                        <span className="text-slate-400 text-xs font-bold">Format</span>
                        <Badge className="bg-primary/20 text-primary border-none text-[10px] uppercase font-black">{config.format}</Badge>
                    </div>
                    <div className="flex justify-between items-center py-3">
                        <span className="text-slate-400 text-xs font-bold">Estimated Rows</span>
                        <span className="text-slate-100 font-bold">Calculating...</span>
                    </div>
                </div>
              </div>

              <div className="space-y-4">
                {exportSuccess ? (
                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3 animate-in zoom-in-95 duration-300">
                        <span className="material-symbols-outlined text-emerald-500 font-bold">verified</span>
                        <div>
                            <p className="text-emerald-500 text-xs font-black uppercase tracking-wider leading-none">Export Success</p>
                            <p className="text-[10px] text-emerald-500/70 font-bold mt-1">Download should start shortly.</p>
                        </div>
                    </div>
                ) : (
                    <div className="p-4 bg-white/5 rounded-2xl flex items-center gap-3 italic">
                        <span className="material-symbols-outlined text-slate-500 text-sm">lock</span>
                        <p className="text-slate-500 text-[10px] uppercase tracking-widest font-bold">All data is encrypted before download.</p>
                    </div>
                )}
                
                <Button 
                    onClick={handleExport}
                    disabled={isExporting}
                    className="w-full h-16 rounded-[20px] bg-primary text-white hover:bg-primary-600 font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-3 shadow-xl shadow-primary/20 transition-all active:scale-95 disabled:opacity-50"
                >
                    {isExporting ? (
                        <>
                            <div className="size-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            Processing...
                        </>
                    ) : (
                        <>
                            <span className="material-symbols-outlined font-bold">download</span>
                            Generate Export
                        </>
                    )}
                </Button>
              </div>
            </div>
            
            {/* Background Decorations */}
            <div className="absolute -bottom-24 -right-24 size-64 bg-primary/20 blur-[100px] rounded-full"></div>
            <div className="absolute top-0 right-0 p-8 opacity-10">
                <span className="material-symbols-outlined text-8xl font-black">database</span>
            </div>
          </Card>

          <Card className="p-6 bg-slate-50 dark:bg-slate-800/20 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex items-start gap-4">
            <span className="material-symbols-outlined text-slate-400 mt-1">info</span>
            <div className="space-y-1">
                <h4 className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest">Multiple Selection</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">To export multiple years or specific projects, utilize the filtered reports module.</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ExportData;



