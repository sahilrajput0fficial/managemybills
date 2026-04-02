import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import Input from '../../../components/ui/Input';

const ImportData = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState('idle'); // idle, uploading, mapping, success
  const [selectedFile, setSelectedFile] = useState(null);
  
  const [config, setConfig] = useState({
    dataType: 'parties',
    overwrite: false
  });

  const dataTypes = [
    { label: 'Parties / Contacts', value: 'parties', icon: 'groups', color: 'primary', desc: 'Import your client and vendor database' },
    { label: 'Item Master', value: 'items', icon: 'inventory_2', color: 'emerald', desc: 'Bulk upload products and HSN codes' },
    { label: 'Opening Balances', value: 'balances', icon: 'account_balance_wallet', color: 'amber', desc: 'Set initial ledger balances' },
    { label: 'Expense Categories', value: 'expenses', icon: 'payments', color: 'rose', desc: 'Import custom expense structures' },
  ];

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setImportStatus('idle');
    }
  };

  const handleImport = () => {
    if (!selectedFile) return;
    
    setIsImporting(true);
    setImportStatus('uploading');
    
    // Simulate import workflow
    setTimeout(() => {
      setImportStatus('mapping');
      setTimeout(() => {
        setIsImporting(false);
        setImportStatus('success');
      }, 1500);
    }, 1500);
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
            <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Import Data Wizard</h1>
            <p className="text-slate-500 dark:text-slate-400">Bulk upload your records from Excel or CSV files seamlessly.</p>
          </div>
        </div>
        <div className="flex gap-2">
            <Button variant="ghost" className="text-primary font-black text-xs uppercase tracking-widest px-4 h-12 rounded-xl border border-primary/20 hover:bg-primary/5">
                <span className="material-symbols-outlined text-sm mr-2">download</span>
                Get Sample Template
            </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: Select Type */}
          <Card className="p-0 border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/20">
                <div className="flex items-center gap-3">
                    <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-black text-sm">1</div>
                    <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-wider text-sm">What are you importing?</h3>
                </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {dataTypes.map((type) => (
                  <button
                    key={type.value}
                    onClick={() => setConfig({ ...config, dataType: type.value })}
                    className={`flex flex-col p-5 rounded-2xl border-2 transition-all text-left relative group overflow-hidden ${
                      config.dataType === type.value 
                        ? 'border-primary bg-primary/5 shadow-sm' 
                        : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 bg-white dark:bg-slate-900/40'
                    }`}
                  >
                    <div className={`size-10 rounded-lg flex items-center justify-center mb-4 ${
                        config.dataType === type.value ? 'bg-primary text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}>
                      <span className="material-symbols-outlined text-xl">{type.icon}</span>
                    </div>
                    <div>
                      <p className={`font-black tracking-tight mb-1 transition-colors ${config.dataType === type.value ? 'text-primary' : 'text-slate-900 dark:text-white'}`}>
                        {type.label}
                      </p>
                      <p className="text-[10px] text-slate-400 font-bold leading-relaxed">
                        {type.desc}
                      </p>
                    </div>
                    {config.dataType === type.value && (
                      <div className="absolute top-4 right-4">
                          <span className="material-symbols-outlined text-primary font-bold">check_circle</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* Step 2: Upload */}
          <Card className="p-0 border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/20">
                <div className="flex items-center gap-3">
                    <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-black text-sm">2</div>
                    <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-wider text-sm">Upload Source File</h3>
                </div>
            </div>
            <div className="p-8">
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".csv,.xlsx,.xls"
                onChange={handleFileSelect}
              />
              
              <div 
                onClick={() => fileInputRef.current.click()}
                className={`border-2 border-dashed rounded-[32px] p-12 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                  selectedFile 
                    ? 'border-emerald-500/50 bg-emerald-500/5 dark:bg-emerald-500/5' 
                    : 'border-slate-200 dark:border-slate-800 hover:border-primary/50 hover:bg-primary/5'
                }`}
              >
                <div className={`size-20 rounded-3xl flex items-center justify-center mb-6 shadow-lg ${
                    selectedFile ? 'bg-emerald-500 text-white' : 'bg-white dark:bg-slate-800 text-slate-400'
                }`}>
                  <span className="material-symbols-outlined text-4xl font-bold">
                    {selectedFile ? 'task' : 'cloud_upload'}
                  </span>
                </div>
                
                {selectedFile ? (
                  <div className="space-y-2">
                    <h4 className="text-xl font-black text-slate-900 dark:text-white">{selectedFile.name}</h4>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                       {(selectedFile.size / 1024).toFixed(2)} KB • Ready for processing
                    </p>
                    <button 
                        onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                        className="text-xs font-black text-rose-500 underline underline-offset-4 mt-4 block mx-auto"
                    >
                        Remove File
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <h4 className="text-xl font-black text-slate-900 dark:text-white">Drag & drop your file here</h4>
                    <p className="text-sm font-medium text-slate-500">Supports .CSV, .XLSX, and .XLS formats</p>
                  </div>
                )}
              </div>

              <div className="mt-8 flex items-center gap-2 px-4">
                  <input 
                    type="checkbox" 
                    id="overwrite"
                    checked={config.overwrite}
                    onChange={(e) => setConfig({...config, overwrite: e.target.checked})}
                    className="size-4 rounded border-slate-300 text-primary focus:ring-primary"
                  />
                  <label htmlFor="overwrite" className="text-xs font-bold text-slate-600 dark:text-slate-400">
                      Overwrite existing records with same IDs
                  </label>
              </div>
            </div>
          </Card>
        </div>

        {/* Action Sidebar */}
        <div className="space-y-6">
          <Card className="p-8 !border-none !bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-2xl relative overflow-hidden group rounded-[32px] sticky top-6">
            <div className="relative z-10 space-y-8">
              <div>
                <p className="text-[10px] font-black text-primary-400 uppercase tracking-[0.4em] mb-4">Import Summary</p>
                <div className="space-y-4">
                    <div className="flex justify-between items-center py-3 border-b border-white/5">
                        <span className="text-slate-400 text-xs font-bold">Module</span>
                        <Badge className="bg-white/10 text-white border-none text-[10px] uppercase font-black">{config.dataType}</Badge>
                    </div>
                    <div className="flex justify-between items-center py-3 border-b border-white/5">
                        <span className="text-slate-400 text-xs font-bold">Status</span>
                        <Badge className={`border-none text-[10px] uppercase font-black ${
                            importStatus === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-primary/20 text-primary'
                        }`}>{importStatus}</Badge>
                    </div>
                </div>
              </div>

              <div className="space-y-4">
                {importStatus === 'success' ? (
                   <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3 animate-in fade-in zoom-in-95 duration-500">
                        <div className="size-10 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0">
                            <span className="material-symbols-outlined font-bold">done_all</span>
                        </div>
                        <div>
                            <p className="text-emerald-500 text-xs font-black uppercase tracking-wider">Import Complete</p>
                            <p className="text-[10px] text-emerald-500/70 font-bold mt-1">Data successfully synced.</p>
                        </div>
                   </div>
                ) : null}

                {importStatus === 'mapping' && (
                    <div className="p-4 bg-white/5 rounded-2xl space-y-3">
                        <div className="flex justify-between items-center">
                            <p className="text-[10px] font-black uppercase text-slate-400">Field Mapping</p>
                            <div className="size-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin text-[10px]"></div>
                        </div>
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-primary w-2/3 animate-pulse"></div>
                        </div>
                    </div>
                )}

                <Button 
                    onClick={handleImport}
                    disabled={!selectedFile || isImporting || importStatus === 'success'}
                    className="w-full h-16 rounded-[20px] bg-primary text-white hover:bg-primary-600 font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-3 shadow-xl shadow-primary/20 transition-all active:scale-95 disabled:opacity-50"
                >
                    {isImporting ? (
                        <>
                            <div className="size-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            Importing...
                        </>
                    ) : importStatus === 'success' ? (
                        'Done'
                    ) : (
                        <>
                            <span className="material-symbols-outlined font-bold">publish</span>
                            Start Import
                        </>
                    )}
                </Button>
                
                {importStatus === 'success' && (
                    <Button variant="outline" className="w-full border-white/10 text-white" onClick={() => { setSelectedFile(null); setImportStatus('idle'); }}>
                        Upload Another
                    </Button>
                )}
              </div>
            </div>
            
            <div className="absolute top-0 right-0 p-8 opacity-10">
                <span className="material-symbols-outlined text-8xl font-black">upload_file</span>
            </div>
            <div className="absolute -bottom-24 -right-24 size-64 bg-primary/20 blur-[100px] rounded-full"></div>
          </Card>

          <div className="p-6 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-[28px] space-y-3">
             <div className="flex items-center gap-3 text-amber-600">
                <span className="material-symbols-outlined text-xl">warning</span>
                <h4 className="text-[10px] font-black uppercase tracking-widest">Pre-Import Check</h4>
             </div>
             <p className="text-[10px] text-amber-700 dark:text-amber-400 font-bold leading-relaxed italic">
                 Ensure your column headers match the sample template exactly to avoid data mismatches.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportData;



