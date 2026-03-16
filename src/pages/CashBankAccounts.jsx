import React, { useState } from 'react';
import Card from '../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../components/ui/Table';
import CreateBankAccountModal from '../components/cash-bank/modals/CreateBankAccountModal';

const CashBankAccounts = () => {
    const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);

    const handleAddAccount = (data) => {
        console.log('New Bank Account:', data);
        alert(`Account "${data.accountName}" created successfully!`);
    };
    return (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-300">
                    <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Total Cash Balance</p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">₹ 1,24,450</span>
                        <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">+2.5%</span>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-300">
                    <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Total Bank Balance</p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-black text-slate-900 dark:text-white">₹ 14,42,800</span>
                        <span className="text-[10px] font-bold text-slate-400">Stable</span>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border-2 border-primary/20 dark:border-primary/30 shadow-lg shadow-primary/5 transition-all duration-300">
                    <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Net Liquidity</p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-black text-primary">₹ 15,67,250</span>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-300">
                    <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Accounts Count</p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-black text-slate-900 dark:text-white">12</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active</span>
                    </div>
                </div>
            </div>

            {/* Title Section */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-sm border border-primary/20">
                        <span className="material-symbols-outlined font-bold text-xl">account_balance</span>
                    </div>
                    <div>
                        <h2 className="text-xl font-black tracking-tight text-slate-800 dark:text-slate-100 uppercase">Accounts Dashboard</h2>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Manage Bank & Cash Balances</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg group-focus-within:text-primary transition-colors">search</span>
                        <input 
                            className="pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all w-64 placeholder:text-slate-300 uppercase tracking-widest" 
                            placeholder="Search accounts..." 
                            type="text"
                        />
                    </div>
                    <button 
                        onClick={() => setIsAddAccountModalOpen(true)}
                        className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-lg shadow-primary/25 hover:scale-[1.02] active:scale-95"
                    >
                        <span className="material-symbols-outlined text-lg leading-none">add</span>
                        Add Account
                    </button>
                </div>
            </div>

            {/* Cash Accounts Section */}
            <div className="mb-10">
                <div className="flex items-center justify-between mb-5 px-1">
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-emerald-500 text-xl font-bold">payments</span>
                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-400">Cash in Hand</h3>
                    </div>
                    <button className="text-[10px] font-black text-primary hover:underline uppercase tracking-widest">Manage All</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Cash Card 1 */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 hover:shadow-xl hover:shadow-emerald-500/5 transition-all duration-300 group border-b-4 border-b-emerald-500/20">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h4 className="font-black text-slate-800 dark:text-white uppercase tracking-tight">Main Office Cash</h4>
                                <span className="mt-1 inline-block px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[10px] font-black uppercase tracking-wider rounded-md">Liquid Cash</span>
                            </div>
                            <button className="text-slate-300 hover:text-slate-600 dark:hover:text-slate-100 transition-colors">
                                <span className="material-symbols-outlined font-bold">more_vert</span>
                            </button>
                        </div>
                        <div className="mb-6">
                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Available Balance</p>
                            <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 tracking-tighter tabular-nums">₹ 82,000.00</p>
                        </div>
                        <div className="flex justify-between items-center pt-5 border-t border-slate-50 dark:border-slate-800">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                <span className="material-symbols-outlined text-sm">history</span>
                                <span>Updated 2h ago</span>
                            </div>
                            <button className="text-[10px] font-black text-primary opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-widest flex items-center gap-1">
                                <span className="material-symbols-outlined text-sm">add_circle</span> Entry
                            </button>
                        </div>
                    </div>

                    {/* Cash Card 2 */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 hover:shadow-xl transition-all duration-300 group border-b-4 border-b-emerald-500/20">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h4 className="font-black text-slate-800 dark:text-white uppercase tracking-tight text-sm truncate max-w-[150px]">Marketing Petty Cash</h4>
                                <span className="mt-1 inline-block px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[10px] font-black uppercase tracking-wider rounded-md">Petty Cash</span>
                            </div>
                            <button className="text-slate-300 hover:text-slate-600 dark:hover:text-slate-100 transition-colors">
                                <span className="material-symbols-outlined font-bold">more_vert</span>
                            </button>
                        </div>
                        <div className="mb-6">
                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Available Balance</p>
                            <p className="text-2xl font-black text-slate-700 dark:text-slate-200 tracking-tighter tabular-nums">₹ 12,500.00</p>
                        </div>
                        <div className="flex justify-between items-center pt-5 border-t border-slate-50 dark:border-slate-800">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                <span className="material-symbols-outlined text-sm">history</span>
                                <span>Updated 5d ago</span>
                            </div>
                            <button className="text-[10px] font-black text-primary opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-widest flex items-center gap-1">
                                <span className="material-symbols-outlined text-sm">add_circle</span> Entry
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bank Accounts Section */}
            <div>
                <div className="flex items-center justify-between mb-5 px-1">
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-xl font-bold">account_balance</span>
                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-400">Institutional Accounts</h3>
                    </div>
                    <button className="text-[10px] font-black text-primary hover:underline uppercase tracking-widest">Summary View</button>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Bank Card 1 */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300 group relative overflow-hidden border-l-4 border-l-primary/40">
                        <div className="flex justify-between items-start mb-6">
                            <div className="flex gap-4">
                                <div className="size-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-primary border border-slate-200 dark:border-slate-700">
                                    <span className="material-symbols-outlined text-2xl font-bold">account_balance</span>
                                </div>
                                <div>
                                    <h4 className="font-black text-slate-800 dark:text-white text-lg tracking-tight uppercase">HDFC Business Hub</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="px-2 py-0.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[9px] font-black uppercase tracking-widest rounded border border-blue-500/20">CURRENT A/C</span>
                                        <span className="text-[10px] text-slate-400 font-black tracking-widest uppercase">**** 8829</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-1">
                                <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-300 transition-colors">
                                    <span className="material-symbols-outlined text-lg">sync</span>
                                </button>
                                <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-300 transition-colors">
                                    <span className="material-symbols-outlined text-lg">more_vert</span>
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-8 mb-8">
                            <div>
                                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1.5 opacity-60">IFSC COde</p>
                                <p className="text-sm font-black text-slate-700 dark:text-slate-200 tracking-wider">HDFC0001234</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1.5 opacity-60">Branch</p>
                                <p className="text-sm font-black text-slate-700 dark:text-slate-200 truncate pr-4 uppercase">Koregaon Park, Pune</p>
                            </div>
                        </div>
                        <div className="flex items-end justify-between bg-slate-50/50 dark:bg-slate-800/30 -mx-6 -mb-6 px-6 py-5 border-t border-slate-100 dark:border-slate-800 shadow-inner">
                            <div>
                                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Book balance</p>
                                <p className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter tabular-nums">₹ 14,42,800.00</p>
                            </div>
                            <div className="text-right">
                                <p className="text-[9px] text-slate-400 font-black uppercase tracking-tighter mb-2 italic">Last Reconciled: Today</p>
                                <button className="text-[10px] font-black text-white bg-primary px-4 py-2 rounded-lg uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all">Reconcile</button>
                            </div>
                        </div>
                    </div>

                    {/* Bank Card 2 */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 hover:shadow-2xl transition-all duration-300 group relative overflow-hidden border-l-4 border-l-rose-500/40">
                        <div className="flex justify-between items-start mb-6">
                            <div className="flex gap-4">
                                <div className="size-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-rose-500 border border-slate-200 dark:border-slate-700">
                                    <span className="material-symbols-outlined text-2xl font-bold">account_balance</span>
                                </div>
                                <div>
                                    <h4 className="font-black text-slate-800 dark:text-white text-lg tracking-tight uppercase leading-tight max-w-[180px]">ICICI OD Account</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="px-2 py-0.5 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[9px] font-black uppercase tracking-widest rounded border border-rose-500/20">Overdraft</span>
                                        <span className="text-[10px] text-slate-400 font-black tracking-widest uppercase">**** 4401</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-1">
                                <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-300 transition-colors">
                                    <span className="material-symbols-outlined text-lg">sync</span>
                                </button>
                                <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-300 transition-colors">
                                    <span className="material-symbols-outlined text-lg">more_vert</span>
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-8 mb-8">
                            <div>
                                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1.5 opacity-60">IFSC COde</p>
                                <p className="text-sm font-black text-slate-700 dark:text-slate-200 tracking-wider">ICIC0005566</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1.5 opacity-60">Branch</p>
                                <p className="text-sm font-black text-slate-700 dark:text-slate-200 truncate pr-4 uppercase italic">Vashi, Navi Mumbai</p>
                            </div>
                        </div>
                        <div className="flex items-end justify-between bg-rose-50/50 dark:bg-rose-950/20 -mx-6 -mb-6 px-6 py-5 border-t border-rose-100 dark:border-rose-900/50 shadow-inner">
                            <div>
                                <p className="text-[10px] text-rose-400 uppercase font-black tracking-widest mb-1">Utilized limit</p>
                                <p className="text-3xl font-black text-rose-600 dark:text-rose-400 tracking-tighter tabular-nums">-₹ 1,45,020.20</p>
                            </div>
                            <div className="text-right">
                                <p className="text-[9px] text-rose-400 font-black uppercase tracking-tighter mb-2 italic">limit: 5.00L</p>
                                <button className="text-[10px] font-black text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 px-4 py-2 rounded-lg uppercase tracking-widest shadow-xl transition-all">Payments</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Actions Banner */}
            <div className="mt-12 py-10 border-4 border-dashed border-slate-100 dark:border-slate-800/50 rounded-3xl flex flex-col items-center justify-center text-center bg-slate-50/30 dark:bg-slate-900/20 group">
                <div className="size-20 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center text-slate-300 mb-6 shadow-sm border border-slate-100 dark:border-slate-700 group-hover:scale-110 transition-transform duration-500">
                    <span className="material-symbols-outlined text-4xl leading-none">add_card</span>
                </div>
                <h4 className="font-black text-xl text-slate-800 dark:text-white uppercase tracking-tight">Need to track more?</h4>
                <p className="text-slate-400 max-w-sm mt-2 text-xs font-medium px-4">Connect your digital wallets, international multi-currency accounts, or custom petty cash floats to get a complete 360° overview of your liquid wealth.</p>
                <div className="flex gap-4 mt-8">
                    <button className="px-8 py-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all hover:translate-y-[-4px] shadow-2xl hover:shadow-primary/20">
                        Add Custom Account
                    </button>
                </div>
            </div>
            <CreateBankAccountModal 
                isOpen={isAddAccountModalOpen} 
                onClose={() => setIsAddAccountModalOpen(false)} 
                onAdd={handleAddAccount}
            />
        </div>
    );
};

export default CashBankAccounts;
