import React, { useState, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import inventoryService from '../services/inventoryService';
import Button from '../../../components/ui/Button';
import Pagination from '../../../components/ui/Pagination';


const StockLedger = () => {
  const activeCompany = useSelector(selectActiveCompany);
  const [ledgerData, setLedgerData] = useState({ items: [], totalCount: 0 });
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const itemsPerPage = 10;

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(new Date(dateString));
  };

  const fetchLedger = async () => {
    if (!activeCompany?.id && !activeCompany?._id) return;
    setLoading(true);
    try {
      const companyId = activeCompany.id || activeCompany._id;
      const data = await inventoryService.getStockLedger({
        page: currentPage,
        limit: itemsPerPage,
        search,
        type: typeFilter
      });
      setLedgerData(data.data || { items: [], totalCount: 0 });
    } catch (err) {
      console.error('Failed to fetch stock ledger:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedger();
  }, [activeCompany, currentPage, search, typeFilter]);

  const getTypeColor = (type) => {
    switch (type) {
      case 'PURCHASE':
      case 'SALE_RETURN':
      case 'ADJUSTMENT_IN':
        return 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20';
      case 'SALE':
      case 'PURCHASE_RETURN':
      case 'ADJUSTMENT_OUT':
        return 'text-rose-600 bg-rose-50 dark:bg-rose-900/20';
      default:
        return 'text-slate-600 bg-slate-50 dark:bg-slate-900/20';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        <span>Inventory</span>
        <span className="material-symbols-outlined text-xs">chevron_right</span>
        <span className="text-slate-900 dark:text-white">Stock Ledger</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Stock Ledger</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track every inventory movement and adjustment.</p>
        </div>
        <div className="flex items-center gap-3">
             <Button variant="outline" className="shadow-sm bg-white dark:bg-slate-800" onClick={fetchLedger}>
            <span className="material-symbols-outlined text-lg text-slate-400 mr-2">refresh</span>
            Refresh
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-wrap gap-4 items-center">
        <div className="flex-1 min-w-[200px] relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
          <input
            type="text"
            placeholder="Search items, reference..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border-none rounded-lg focus:ring-2 focus:ring-primary/20 text-sm transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <select 
          className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border-none rounded-lg focus:ring-2 focus:ring-primary/20 text-sm transition-all"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="">All Types</option>
          <option value="PURCHASE">Purchase</option>
          <option value="SALE">Sale</option>
          <option value="PURCHASE_RETURN">Purchase Return</option>
          <option value="SALE_RETURN">Sale Return</option>
          <option value="ADJUSTMENT_IN">Adjustment In</option>
          <option value="ADJUSTMENT_OUT">Adjustment Out</option>
        </select>
      </div>

      {/* Table */}
      <div className="flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-900/20">
              <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">Date</th>
              <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">Item</th>
              <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">Type</th>
              <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap text-right">Quantity</th>
              <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">Reference</th>
              <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">Remarks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  {[...Array(6)].map((_, j) => (
                    <td key={j} className="px-6 py-4"><div className="h-4 bg-slate-100 dark:bg-slate-700 rounded w-full"></div></td>
                  ))}
                </tr>
              ))
            ) : !ledgerData?.items || ledgerData.items.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-slate-400">No transactions found</td>
              </tr>
            ) : (
              ledgerData?.items?.map((txn) => (
                <tr key={txn.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {formatDate(txn.date)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{txn.item_name}</div>
                    <div className="text-xs text-slate-400">ID: {txn.item_id?.split('-')[0]}...</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${getTypeColor(txn.type)}`}>
                      {txn.type.replace('_', ' ')}
                    </span>
                  </td>
                  <td className={`px-6 py-4 text-sm font-mono text-right ${parseFloat(txn.qty) >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {parseFloat(txn.qty) > 0 ? '+' : ''}{txn.qty}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                    {txn.reference || '-'}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-400 truncate max-w-[200px]">
                    {txn.remarks}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination Footer */}
        <Pagination
          currentPage={currentPage}
          totalItems={ledgerData?.totalCount || 0}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
};

export default StockLedger;
