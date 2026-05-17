import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Badge from '../../../components/ui/Badge';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Modal from '../../../components/ui/Modal';
import Pagination from '../../../components/ui/Pagination';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Loader from '../../../components/ui/Loader';
import { 
    fetchRecycleBinItems, 
    restoreItem, 
    permanentDelete, 
    bulkRestoreItems,
    bulkPurgeItems,
    setRecycleBinPage 
} from '../../../store/slices/recycleBinSlice';
import { selectActiveCompany } from '../../../store/slices/companySlice';

const RecycleBin = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const activeCompany = useSelector(selectActiveCompany);
    const { items, totalCount, currentPage, loading, error, stats } = useSelector(state => state.recycleBin);
    
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [selectedItems, setSelectedItems] = useState([]);
    const itemsPerPage = 10;

    useEffect(() => {
        if (activeCompany) {
            dispatch(fetchRecycleBinItems({ 
                page: currentPage, 
                limit: itemsPerPage, 
                type: filterType === 'all' ? '' : filterType 
            }));
        }
    }, [activeCompany, currentPage, filterType, dispatch]);

    const filteredItems = useMemo(() => {
        if (!items) return [];
        return items.filter(item => {
            const detailStr = JSON.stringify(item.original_data).toLowerCase();
            const matchesSearch = detailStr.includes(searchQuery.toLowerCase()) || 
                                 item.id.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesSearch;
        });
    }, [items, searchQuery]);

    const handleToggleSelect = (id) => {
        setSelectedItems(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const handleToggleAll = () => {
        if (selectedItems.length === items.length) {
            setSelectedItems([]);
        } else {
            setSelectedItems(items.map(i => i.id));
        }
    };

    const handleRestore = async (id, name) => {
        if (confirm(`Are you sure you want to restore "${name}"?`)) {
            try {
                await dispatch(restoreItem(id)).unwrap();
                dispatch(fetchRecycleBinItems({ page: currentPage, limit: itemsPerPage, type: filterType === 'all' ? '' : filterType }));
                alert('Restored successfully!');
            } catch (err) {
                alert(err || 'Failed to restore');
            }
        }
    };

    const handleDeleteForever = async (id, name) => {
        if (confirm(`WARNING: This action is irreversible. Are you sure you want to permanently delete "${name}"?`)) {
            try {
                await dispatch(permanentDelete(id)).unwrap();
                dispatch(fetchRecycleBinItems({ page: currentPage, limit: itemsPerPage, type: filterType === 'all' ? '' : filterType }));
                alert('Deleted forever!');
            } catch (err) {
                alert(err || 'Failed to purge');
            }
        }
    };

    const handleBulkRestore = async () => {
        if (confirm(`Are you sure you want to restore ${selectedItems.length} items?`)) {
            try {
                await dispatch(bulkRestoreItems(selectedItems)).unwrap();
                dispatch(fetchRecycleBinItems({ page: currentPage, limit: itemsPerPage, type: filterType === 'all' ? '' : filterType }));
                alert('Bulk restore completed!');
                setSelectedItems([]);
            } catch (err) {
                alert(err || 'Failed to bulk restore');
            }
        }
    };

    const handleBulkPurge = async () => {
        if (confirm(`WARNING: This action is irreversible. Are you sure you want to permanently delete ${selectedItems.length} items?`)) {
            try {
                await dispatch(bulkPurgeItems(selectedItems)).unwrap();
                dispatch(fetchRecycleBinItems({ page: currentPage, limit: itemsPerPage, type: filterType === 'all' ? '' : filterType }));
                alert('Bulk purge completed!');
                setSelectedItems([]);
            } catch (err) {
                alert(err || 'Failed to bulk purge');
            }
        }
    };

    const getDisplayName = (item) => {
        const data = item.original_data;
        if (item.entity_type === 'invoice') return data.invoice_number + ' - ' + data.customer_name;
        return data.name || data.id;
    };

    const getDaysLeft = (expiresAt) => {
        const expires = new Date(expiresAt);
        const now = new Date();
        const diff = expires - now;
        return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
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
                    <Button variant='primary' className='shrink-0' onClick={() => navigate('/dashboard')}>
                        <span className="material-symbols-outlined text-lg mr-2 font-bold">dashboard</span>
                        Back to Home
                    </Button>
                </div>
            </div>

            {/* Stats Summary - Restore the 4 Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { type: 'invoice', label: 'Invoices', value: stats.invoice, icon: 'description', color: 'blue' },
                    { type: 'item', label: 'Inventory', value: stats.item, icon: 'inventory_2', color: 'purple' },
                    { type: 'customer', label: 'Customers', value: stats.customer, icon: 'group', color: 'emerald' },
                    { type: 'supplier', label: 'Suppliers', value: stats.supplier, icon: 'local_shipping', color: 'amber' }
                ].map((stat, idx) => (
                    <div 
                        key={idx} 
                        onClick={() => setFilterType(stat.type)}
                        className={`bg-white dark:bg-slate-800 p-5 rounded-2xl border cursor-pointer transition-all duration-300 group relative overflow-hidden ${
                            filterType === stat.type ? 'border-primary ring-1 ring-primary shadow-md' : 'border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md'
                        }`}
                    >
                        <div className="flex flex-col gap-3 relative z-10">
                            <div className={`size-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${
                                stat.color === 'blue' ? 'bg-blue-50 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400' :
                                stat.color === 'purple' ? 'bg-purple-50 text-purple-600 dark:bg-purple-400/10 dark:text-purple-400' :
                                stat.color === 'emerald' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400' :
                                'bg-amber-50 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'
                            }`}>
                                <span className="material-symbols-outlined text-xl">{stat.icon}</span>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">{stat.label}</p>
                                <h3 className="text-2xl font-black text-slate-900 dark:text-white tabular-nums tracking-tight">{stat.value}</h3>
                                <p className="text-[10px] text-slate-500 font-medium mt-1">Items to recover</p>
                            </div>
                        </div>

                        {/* Background Decoration */}
                        <div className="absolute -bottom-4 -right-4 opacity-[0.03] rotate-12 group-hover:rotate-0 transition-transform duration-700 pointer-events-none">
                            <span className="material-symbols-outlined text-[100px]">{stat.icon}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Filters Row */}
            <div className="p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm flex flex-col md:flex-row items-center gap-4">
                <div className="flex-1 w-full">
                    <Input 
                        placeholder="Search by details..." 
                        icon="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="h-10"
                    />
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <Select 
                        value={filterType}
                        onChange={(e) => {
                            setFilterType(e.target.value);
                            dispatch(setRecycleBinPage(1));
                        }}
                        options={[
                            { label: 'All Types', value: 'all' },
                            { label: 'Invoices', value: 'invoice' },
                            { label: 'Items', value: 'item' },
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
                    { label: 'Restore Selected', icon: 'restore', onClick: handleBulkRestore },
                    { label: 'Purge Permanently', icon: 'delete_forever', variant: 'danger', onClick: handleBulkPurge },
                ]}
            />

            {/* Table Container */}
            <div className="flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden min-h-[400px]">
                {loading ? (
                    <div className="flex items-center justify-center py-24">
                        <Loader text="Loading Recycle Bin..." />
                    </div>
                ) : items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 text-center">
                        <div className="size-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                            <span className="material-symbols-outlined text-3xl text-slate-400">delete_sweep</span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recycle Bin is empty</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Deleted items will appear here for recovery.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table className="border-none rounded-none w-full">
                            <THead>
                                <TR className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                                    <TH className="w-12 px-6">
                                        <input 
                                            type="checkbox" 
                                            className="rounded border-slate-300 dark:border-slate-600 h-4 w-4 text-primary focus:ring-primary/20 cursor-pointer"
                                            checked={selectedItems.length === items.length && items.length > 0}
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
                                {filteredItems.map((item) => {
                                    const isSelected = selectedItems.includes(item.id);
                                    const daysLeft = getDaysLeft(item.expires_at);
                                    const displayName = getDisplayName(item);
                                    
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
                                                <Badge variant={item.entity_type === 'invoice' ? 'confirmed' : 'draft'}>
                                                    {item.entity_type.toUpperCase()}
                                                </Badge>
                                            </TD>
                                            <TD className="px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-black text-slate-900 dark:text-white uppercase">{displayName}</span>
                                                    <span className="text-[10px] font-bold text-slate-400">ID: {item.entity_id}</span>
                                                </div>
                                            </TD>
                                            <TD className="px-6 py-4 text-xs font-bold text-slate-500 whitespace-nowrap">
                                                {new Date(item.deleted_at).toLocaleDateString()}
                                            </TD>
                                            <TD className="px-6 py-4">
                                                <div className="flex flex-col items-center gap-1">
                                                    <div className="w-24 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                        <div 
                                                            className={`h-full rounded-full ${daysLeft < 5 ? 'bg-rose-500' : 'bg-primary'}`} 
                                                            style={{ width: `${(daysLeft / 30) * 100}%` }}
                                                        />
                                                    </div>
                                                    <span className={`text-[10px] font-black uppercase ${daysLeft < 5 ? 'text-rose-600' : 'text-slate-500'}`}>
                                                        {daysLeft} Days Left
                                                    </span>
                                                </div>
                                            </TD>
                                            <TD className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button 
                                                        onClick={() => handleRestore(item.id, displayName)}
                                                        className="p-1.5 rounded-lg hover:bg-primary/10 text-slate-400 hover:text-primary transition-colors"
                                                        title="Restore Item"
                                                    >
                                                        <span className="material-symbols-outlined text-sm font-black">restore</span>
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDeleteForever(item.id, displayName)}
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
                )}

                {/* Pagination Footer */}
                <Pagination 
                    currentPage={currentPage}
                    totalItems={totalCount}
                    itemsPerPage={itemsPerPage}
                    onPageChange={(page) => dispatch(setRecycleBinPage(page))}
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
