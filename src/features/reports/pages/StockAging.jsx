import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const StockAging = () => {
  const navigate = useNavigate();

  const metrics = [
    { title: 'New Stock (<30d)', value: '₹12,45,000', icon: 'new_releases', color: 'emerald' },
    { title: 'Moving (30-60d)', value: '₹4,12,000', icon: 'trending_flat', color: 'blue' },
    { title: 'Slow (60-90d)', value: '₹1,45,000', icon: 'schedule', color: 'amber' },
    { title: 'Dead (>90d)', value: '₹55,000', icon: 'dangerous', color: 'rose' }
  ];

  const agingRows = [
    { name: 'Redmi Note 13 Pro', qty: 45, d0_30: '45', d31_60: '0', d61_90: '0', d90plus: '0', total: '45' },
    { name: 'Samsung S24 Ultra', qty: 12, d0_30: '8', d31_60: '4', d61_90: '0', d90plus: '0', total: '12' },
    { name: 'HP LaserJet M1005', qty: 8, d0_30: '0', d31_60: '2', d61_90: '5', d90plus: '1', total: '8' },
    { name: 'Bluetooth Mouse', qty: 15, d0_30: '0', d31_60: '0', d61_90: '0', d90plus: '15', total: '15' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigate('/reports/inventory')}
            className="mt-1"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
          </Button>
          <div>
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
              <span className="material-symbols-outlined text-sm">inventory</span>
              <span>Reports</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>Inventory</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>Stock Aging</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Stock Aging Analysis</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Identify slow-moving and dead stock to optimize inventory turnover.</p>
          </div>
        </div>
        <ExportOptions onExport={() => alert('Exporting Stock Aging...')} />
      </div>

       {/* Metrics */}
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, idx) => (
          <Card key={idx} className="p-5 border-l-4 overflow-hidden relative group" style={{ borderLeftColor: `var(--${m.color}-500)` }}>
            <div className="flex justify-between items-start relative z-10">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{m.title}</p>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white">{m.value}</h3>
              </div>
              <div className={`size-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500`}>
                <span className="material-symbols-outlined text-xl">{m.icon}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
            <h3 className="font-bold text-slate-900 dark:text-white">Aging Tiers (Qty)</h3>
            <Badge variant="solid" color="rose">Critical: {metrics[3].value}</Badge>
        </div>
        <Table>
          <THead>
            <TR>
              <TH>Item Name</TH>
              <TH className="text-center font-bold text-emerald-600">0-30 Days</TH>
              <TH className="text-center font-bold text-blue-600">31-60 Days</TH>
              <TH className="text-center font-bold text-amber-500">61-90 Days</TH>
              <TH className="text-center font-bold text-rose-600">90+ Days</TH>
              <TH className="text-right">Total Qty</TH>
            </TR>
          </THead>
          <TBody>
            {agingRows.map((row, idx) => (
              <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <TD className="font-bold text-slate-700 dark:text-slate-300">{row.name}</TD>
                <TD className="text-center bg-emerald-50/20 dark:bg-emerald-900/10">{row.d0_30}</TD>
                <TD className="text-center bg-blue-50/20 dark:bg-blue-900/10">{row.d31_60}</TD>
                <TD className="text-center bg-amber-50/20 dark:bg-amber-900/10">{row.d61_90}</TD>
                <TD className="text-center bg-rose-50/20 dark:bg-rose-900/10 font-bold text-rose-600">{row.d90plus}</TD>
                <TD className="text-right font-black">{row.total}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 bg-slate-50 dark:bg-slate-900 border-dashed flex flex-col items-center justify-center text-center">
              <span className="material-symbols-outlined text-4xl text-rose-500 mb-2">trending_down</span>
              <h4 className="font-black text-slate-900 dark:text-white">Inventory Slowdown Detection</h4>
              <p className="text-xs text-slate-500 mt-1">We've detected that 18% of your inventory is currently in the 90+ days bucket. Consider creating a clearance sale or discount strategy.</p>
          </Card>
          <Card className="p-6 bg-slate-50 dark:bg-slate-900 border-dashed flex flex-col items-center justify-center text-center">
            <span className="material-symbols-outlined text-4xl text-emerald-500 mb-2">fast_forward</span>
            <h4 className="font-black text-slate-900 dark:text-white">High Turnover Items</h4>
            <p className="text-xs text-slate-500 mt-1">Mobiles and Accessories are moving within 15 days on average. Ensure reorder points are accurately set for these categories.</p>
          </Card>
      </div>
    </div>
  );
};

export default StockAging;



