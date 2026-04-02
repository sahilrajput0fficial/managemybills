import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';

const BackupRestore = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processType, setProcessType] = useState(null); // 'backup' or 'restore'
  const [status, setStatus] = useState('idle'); // 'idle', 'processing', 'success'

  const backupHistory = [
    { id: '1', date: '2026-03-15 10:30 AM', type: 'Full System', size: '2.4 MB', status: 'Healthy', version: 'v2.0.4' },
    { id: '2', date: '2026-03-14 09:15 AM', type: 'Database Only', size: '1.1 MB', status: 'Healthy', version: 'v2.0.4' },
    { id: '3', date: '2026-03-13 06:45 PM', type: 'Full System', size: '2.3 MB', status: 'Healthy', version: 'v2.0.3' },
    { id: '4', date: '2026-03-12 11:00 AM', type: 'Auto-Migration', size: '2.1 MB', status: 'Archived', version: 'v2.0.2' },
  ];

  const handleBackup = () => {
    setIsProcessing(true);
    setProcessType('backup');
    setStatus('processing');
    
    setTimeout(() => {
      setIsProcessing(false);
      setStatus('success');
      setTimeout(() => setStatus('idle'), 5000);
    }, 3000);
  };

  const handleRestore = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsProcessing(true);
    setProcessType('restore');
    setStatus('processing');

    setTimeout(() => {
      setIsProcessing(false);
      setStatus('success');
      setTimeout(() => setStatus('idle'), 5000);
    }, 4000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20 text-left">
      {/* Header with System Health Status */}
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
            <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white uppercase italic">Backup & Recovery</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Manage your system state, data security, and point-in-time restoration.</p>
          </div>
        </div>
        
        <Card className="flex items-center gap-4 py-2 px-4 border-emerald-100 dark:border-emerald-900/30 bg-emerald-50 dark:bg-emerald-900/10 rounded-2xl shadow-none">
            <div className="size-3 rounded-full bg-emerald-500 animate-pulse"></div>
            <div>
                <p className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-widest">System Health</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">100% Secure</p>
            </div>
        </Card>
      </div>

      {status === 'success' && (
        <div className="p-4 bg-emerald-500 rounded-2xl text-white flex items-center justify-between shadow-lg animate-in zoom-in-95 duration-300">
            <div className="flex items-center gap-3">
                <span className="material-symbols-outlined font-bold">check_circle</span>
                <p className="text-sm font-black uppercase tracking-wider">
                    {processType === 'backup' ? 'System Backup Generated Successfully' : 'System Successfully Restored'}
                </p>
            </div>
            <button onClick={() => setStatus('idle')} className="text-xs font-bold underline">Dismiss</button>
        </div>
      )}

      {/* Main Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Create Backup */}
        <Card className="p-8 border-slate-200 dark:border-slate-800 shadow-xl bg-white dark:bg-slate-900/50 backdrop-blur-xl group hover:border-primary/30 transition-all duration-300">
          <div className="space-y-6">
            <div className="flex items-start justify-between">
                <div className="size-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-3xl font-black">cloud_download</span>
                </div>
                <Badge variant="subtle" className="bg-slate-100 text-slate-500 dark:bg-slate-800 border-none px-3 font-black text-[10px]">ENCRYPTED</Badge>
            </div>
            <div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Create System Backup</h3>
                <p className="text-sm text-slate-500 font-medium mt-2 leading-relaxed">
                    Capture all records including Invoices, Parties, Inventory and Configuration into a portable .GSTB archive.
                </p>
            </div>
            <Button 
                onClick={handleBackup}
                disabled={isProcessing}
                className="w-full h-14 rounded-xl bg-primary text-white hover:bg-primary-600 font-black text-sm uppercase tracking-widest shadow-lg shadow-primary/20"
            >
                {isProcessing && processType === 'backup' ? (
                    <div className="flex items-center gap-2">
                        <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Generating Archive...
                    </div>
                ) : 'Generate Now'}
            </Button>
          </div>
        </Card>

        {/* Restore System */}
        <Card className="p-8 border-slate-200 dark:border-slate-800 shadow-xl bg-white dark:bg-slate-900/50 backdrop-blur-xl group hover:border-emerald-500/30 transition-all duration-300">
           <div className="space-y-6">
            <div className="flex items-start justify-between">
                <div className="size-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                    <span className="material-symbols-outlined text-3xl font-black">settings_backup_restore</span>
                </div>
                <Badge variant="subtle" className="bg-rose-100 text-rose-500 dark:bg-rose-900/20 border-none px-3 font-black text-[10px]">DESTRUCTIVE</Badge>
            </div>
            <div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Restore System State</h3>
                <p className="text-sm text-slate-500 font-medium mt-2 leading-relaxed">
                    Upload a previously generated .GSTB file to reconstitute the platform to that point-in-time state.
                </p>
            </div>
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".gstb"
                onChange={handleRestore}
            />
            <Button 
                onClick={() => fileInputRef.current.click()}
                disabled={isProcessing}
                variant="outline"
                className="w-full h-14 rounded-xl border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 font-black text-sm uppercase tracking-widest shadow-sm"
            >
                {isProcessing && processType === 'restore' ? (
                    <div className="flex items-center gap-2">
                        <div className="size-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                        Restoring Data...
                    </div>
                ) : 'Upload Backup File'}
            </Button>
          </div>
        </Card>
      </div>

      {/* Backup History Table */}
      <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
              <h4 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tighter italic">Recent Backup History</h4>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Showing last 4 cycles</p>
          </div>
          
          <Card className="p-0 border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl">
            <Table>
              <THead className="bg-slate-50/80 dark:bg-slate-800/50">
                <TR>
                  <TH>Backup Date & Time</TH>
                  <TH>Backup Type</TH>
                  <TH>Size</TH>
                  <TH>Version</TH>
                  <TH>Status</TH>
                  <TH className="text-right">Action</TH>
                </TR>
              </THead>
              <TBody>
                {backupHistory.map((item) => (
                  <TR key={item.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <TD className="font-bold text-slate-900 dark:text-white">{item.date}</TD>
                    <TD>
                        <Badge variant="subtle" className="bg-slate-100 dark:bg-slate-800 text-slate-500 border-none font-bold text-[10px]">
                            {item.type}
                        </Badge>
                    </TD>
                    <TD className="text-slate-500 font-medium tabular-nums">{item.size}</TD>
                    <TD className="text-slate-400 font-mono text-[10px]">{item.version}</TD>
                    <TD>
                      <div className="flex items-center gap-2">
                        <div className={`size-1.5 rounded-full ${item.status === 'Healthy' ? 'bg-emerald-500' : 'bg-slate-400'}`}></div>
                        <span className={`text-[10px] font-black uppercase tracking-widest ${item.status === 'Healthy' ? 'text-emerald-500' : 'text-slate-500'}`}>
                            {item.status}
                        </span>
                      </div>
                    </TD>
                    <TD className="text-right">
                      <Button variant="ghost" size="sm" className="size-8 p-0 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/5">
                        <span className="material-symbols-outlined text-lg">download</span>
                      </Button>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </Card>
      </div>

      {/* Security Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-slate-50 dark:bg-slate-800/20 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-start gap-4">
            <span className="material-symbols-outlined text-primary font-bold">verified_user</span>
            <div className="space-y-1">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-white">Auto-Cloud Sync</h4>
                <p className="text-[10px] text-slate-500 leading-relaxed font-bold">Encrypted backups are mirrored to our off-site vault.</p>
            </div>
        </div>
        <div className="p-6 bg-slate-50 dark:bg-slate-800/20 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-start gap-4">
            <span className="material-symbols-outlined text-primary font-bold">lock_reset</span>
            <div className="space-y-1">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-white">AES-256 Vault</h4>
                <p className="text-[10px] text-slate-500 leading-relaxed font-bold">Standard bank-grade encryption on every archive.</p>
            </div>
        </div>
        <div className="p-6 bg-slate-50 dark:bg-slate-800/20 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-start gap-4">
            <span className="material-symbols-outlined text-primary font-bold">history_edu</span>
            <div className="space-y-1">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-white">Retention Policy</h4>
                <p className="text-[10px] text-slate-500 leading-relaxed font-bold">Last 90 days of operational snapshots are preserved.</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default BackupRestore;



