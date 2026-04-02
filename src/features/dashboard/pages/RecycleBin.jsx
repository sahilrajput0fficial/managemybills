import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Badge from '../../../components/ui/Badge';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Modal from '../../../components/ui/Modal';
import Pagination from '../../../components/ui/Pagination';
import BulkActionBar from '../../../components/ui/BulkActionBar';

const RecycleBin = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [selectedItems, setSelectedItems] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    const deletedItems = [
        { id: 'INV-2023-882', type: 'Invoice', name: 'John Doe - SYROTECH ONT', deletedAt: '12 Mar 2026', daysLeft: 27, amount: 3000 },
        { id: 'ITEM-902', type: 'Product', name: 'TP-Link Router C6', deletedAt: '10 Mar 2026', daysLeft: 25, amount: 2450 },
        { id: 'CUST-442', type: 'Customer', name: 'Acme Solutions Ltd', deletedAt: '14 Mar 2026', daysLeft: 29, amount: 0 },
        { id: 'EXP-102', type: 'Expense', name: 'Office Rent - March', deletedAt: '05 Mar 2026', daysLeft: 20, amount: 15000 },
        { id: 'INV-2023-844', type: 'Invoice', name: 'Stark Industries', deletedAt: '01 Mar 2026', daysLeft: 16, amount: 12500 },
        { id: 'SUP-221', type: 'Supplier', name: 'BBNL Broadband', deletedAt: '15 Mar 2026', daysLeft: 30, amount: 0 },
        { id: 'ITEM-112', type: 'Product', name: 'Patch Cord 1m', deletedAt: '02 Mar 2026', daysLeft: 17, amount: 85 },
        { id: 'PO-882', type: 'Purchase Order', name: 'Hardware Batch #9', deletedAt: '08 Mar 2026', daysLeft: 23, amount: 45000 },
        { id: 'INV-2023-771', type: 'Invoice', name: 'Wayne Enterprises', deletedAt: '25 Feb 2026', daysLeft: 12, amount: 8900 }
    ];

    const filteredItems = useMemo(() => {
        return deletedItems.filter(item => {
            const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                 item.id.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesType = filterType === 'all' || item.type.toLowerCase() === filterType.toLowerCase();
            return matchesSearch && matchesType;
        });
    }, [searchQuery, filterType]);

    const paginatedItems = filteredItems.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handleToggleSelect = (id) => {
        setSelectedItems(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const handleToggleAll = () => {
        if (selectedItems.length === paginatedItems.length) {
            setSelectedItems([]);
        } else {
            setSelectedItems(paginatedItems.map(i => i.id));
        }
    };

    const handleRestore = (id) => {
        if (confirm(`Are you sure you want to restore ${id}?`)) {
            alert(`${id} restored successfully!`);
        }
    };

    const handleDeleteForever = (id) => {
        if (confirm(`WARNING: This action is irreversible. Are you sure you want to permanently delete ${id}?`)) {
            alert(`${id} deleted forever!`);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10 text-left">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <span>System</span>
                <span className="material-symbols-outlined text-xs">chevron_right</span>
                <span className="text-slate-900 dark:text-white">Recycle Bin</span>
            </nav>

            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Recycle Bin</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Deleted items stay here for 30 days before being permanently purged.</p>
                </div>
                <div className="flex items-center gap-4">
                    <Button variant="outline" className="shadow-sm bg-white dark:bg-slate-800" onClick={() => alert('Emptying Bin...')}>
                        <span className="material-symbols-outlined text-lg text-slate-400 mr-2">delete_sweep</span>
                        Empty Bin
                    </Button>
                    <Button variant='primary' className='shrink-0' onClick={() => navigate('/dashboard')}>
                        <span className="material-symbols-outlined text-lg mr-2 font-bold">dashboard</span>
                        Back to Home
                    </Button>
                </div>
            </div>

            {/* Stats Summary - Premium Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { title: 'Items in Bin', value: deletedItems.length, icon: 'recycling', color: 'blue', desc: 'Total recoverable records' },
                    { title: 'Deleting Soon', value: '1', icon: 'notification_important', color: 'rose', desc: 'Next 48H auto-purge', trend: 'Next 48h' },
                    { title: 'Retention Period', value: '30 Days', icon: 'schedule', color: 'emerald', desc: 'System default policy' },
                    { title: 'Storage Saved', value: '1.2 MB', icon: 'cloud_done', color: 'amber', desc: 'Freed workspace capacity' }
                ].map((stat, idx) => (
                    <div key={idx} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-300 group relative overflow-hidden">
                        <div className="flex flex-col gap-3 relative z-10">
                            <div className={`size-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${
                                stat.color === 'blue' ? 'bg-blue-50 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400' :
                                stat.color === 'rose' ? 'bg-rose-50 text-rose-600 dark:bg-rose-400/10 dark:text-rose-400' :
                                stat.color === 'emerald' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400' :
                                'bg-amber-50 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'
                            }`}>
                                <span className="material-symbols-outlined text-xl">{stat.icon}</span>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">{stat.title}</p>
                                <div className="flex items-baseline gap-2">
                                    <h3 className="text-2xl font-black text-slate-900 dark:text-white tabular-nums tracking-tight">{stat.value}</h3>
                                    {stat.trend && (
                                        <span className="text-[9px] font-black text-rose-500 bg-rose-50 dark:bg-rose-500/10 px-1.5 py-0.5 rounded-full uppercase italic">
                                            {stat.trend}
                                        </span>
                                    )}
                                </div>
                                <p className="text-[10px] text-slate-500 font-medium mt-1">{stat.desc}</p>
                            </div>
                        </div>
                        {/* Decorative background icon */}
                        <div className="absolute -bottom-2 -right-2 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity pointer-events-none">
                            <span className="material-symbols-outlined text-7xl rotate-12">{stat.icon}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Filters Row */}
            <div className="p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm flex flex-col md:flex-row items-center gap-4">
                <div className="flex-1 w-full">
                    <Input 
                        placeholder="Search by item name or ID..." 
                        icon="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="h-10"
                    />
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <Select 
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        options={[
                            { label: 'All Types', value: 'all' },
                            { label: 'Invoices', value: 'invoice' },
                            { label: 'Products', value: 'product' },
                            { label: 'Customers', value: 'customer' },
                            { label: 'Suppliers', value: 'supplier' }
                        ]}
                        className="w-full md:w-48"
                    />
                </div>
            </div>

            <BulkActionBar 
                selectedCount={selectedItems.length}
                onClear={() => setSelectedItems([])}
                actions={[
                    { label: 'Restore Selected', icon: 'restore', onClick: () => alert('Restoring...') },
                    { label: 'Purge Permanently', icon: 'delete_forever', variant: 'danger', onClick: () => alert('Purging...') },
                ]}
            />

            {/* Table Container */}
            <div className="flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden min-h-[400px]">
                <div className="overflow-x-auto">
                    <Table className="border-none rounded-none w-full">
                        <THead>
                            <TR className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                                <TH className="w-12 px-6">
                                    <input 
                                        type="checkbox" 
                                        className="rounded border-slate-300 dark:border-slate-600 h-4 w-4 text-primary focus:ring-primary/20 cursor-pointer"
                                        checked={selectedItems.length === paginatedItems.length && paginatedItems.length > 0}
                                        onChange={handleToggleAll}
                                    />
                                </TH>
                                <TH className="px-6 py-4 text-left whitespace-nowrap">Type</TH>
                                <TH className="px-6 py-4 text-left whitespace-nowrap">Item Detail</TH>
                                <TH className="px-6 py-4 text-left whitespace-nowrap">Deleted On</TH>
                                <TH className="px-6 py-4 text-center whitespace-nowrap">Retention</TH>
                                <TH className="px-6 py-4 text-right whitespace-nowrap">Actions</TH>
                            </TR>
                        </THead>
                        <TBody>
                            {paginatedItems.map((item) => {
                                const isSelected = selectedItems.includes(item.id);
                                return (
                                    <TR key={item.id} className={`transition-colors border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-950/50 ${isSelected ? 'bg-primary/5' : ''}`}>
                                        <TD className="px-6 py-4">
                                            <input 
                                                type="checkbox" 
                                                className="rounded border-slate-300 dark:border-slate-600 h-4 w-4 text-primary focus:ring-primary/20 cursor-pointer"
                                                checked={isSelected}
                                                onChange={() => handleToggleSelect(item.id)}
                                            />
                                        </TD>
                                        <TD className="px-6 py-4">
                                            <Badge variant={item.type === 'Invoice' ? 'confirmed' : 'draft'}>
                                                {item.type}
                                            </Badge>
                                        </TD>
                                        <TD className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-black text-slate-900 dark:text-white uppercase">{item.name}</span>
                                                <span className="text-[10px] font-bold text-slate-400">{item.id}</span>
                                            </div>
                                        </TD>
                                        <TD className="px-6 py-4 text-xs font-bold text-slate-500 whitespace-nowrap">
                                            {item.deletedAt}
                                        </TD>
                                        <TD className="px-6 py-4">
                                            <div className="flex flex-col items-center gap-1">
                                                <div className="w-24 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                    <div 
                                                        className={`h-full rounded-full ${item.daysLeft < 5 ? 'bg-rose-500' : 'bg-primary'}`} 
                                                        style={{ width: `${(item.daysLeft / 30) * 100}%` }}
                                                    />
                                                </div>
                                                <span className={`text-[10px] font-black uppercase ${item.daysLeft < 5 ? 'text-rose-600' : 'text-slate-500'}`}>
                                                    {item.daysLeft} Days Left
                                                </span>
                                            </div>
                                        </TD>
                                        <TD className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button 
                                                    onClick={() => handleRestore(item.id)}
                                                    className="p-1.5 rounded-lg hover:bg-primary/10 text-slate-400 hover:text-primary transition-colors"
                                                    title="Restore Item"
                                                >
                                                    <span className="material-symbols-outlined text-sm font-black">restore</span>
                                                </button>
                                                <button 
                                                    onClick={() => handleDeleteForever(item.id)}
                                                    className="p-1.5 rounded-lg hover:bg-rose-100 text-slate-400 hover:text-rose-600 transition-colors"
                                                    title="Delete Permanently"
                                                >
                                                    <span className="material-symbols-outlined text-sm font-black">delete_forever</span>
                                                </button>
                                            </div>
                                        </TD>
                                    </TR>
                                );
                            })}
                        </TBody>
                    </Table>
                </div>

                {/* Pagination Footer */}
                <Pagination 
                    currentPage={currentPage}
                    totalItems={filteredItems.length}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setCurrentPage}
                />
            </div>

            {/* Safety Banner */}
            <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/50 rounded-2xl flex items-start gap-4 mx-1">
                <div className="size-10 rounded-xl bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-amber-600">info</span>
                </div>
                <div className="space-y-1">
                    <p className="text-xs font-black text-amber-900 dark:text-amber-400 uppercase tracking-tight">Retention Policy Alert</p>
                    <p className="text-[10px] text-amber-700/80 dark:text-amber-500/80 font-medium leading-relaxed">
                        Items are automatically deleted forever after 30 days. Restoring an item will put it back in its original module with all its history intact. 
                        Records marked with a red countdown (less than 5 days remaining) cannot be recovered once they expire.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RecycleBin;



