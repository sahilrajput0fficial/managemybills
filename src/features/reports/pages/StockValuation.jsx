import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const StockValuation = () => {
  const navigate = useNavigate();

  const metrics = [
    { title: 'Opening Value', value: '₹14,58,000', icon: 'start', color: 'slate' },
    { title: 'Inward Value', value: '₹12,45,000', icon: 'add_circle', color: 'emerald' },
    { title: 'Outward Value', value: '₹8,45,000', icon: 'remove_circle', color: 'rose' },
    { title: 'Closing Value', value: '₹18,58,000', icon: 'account_balance_wallet', color: 'primary' }
  ];

  const valuationRows = [
    { name: 'Redmi Note 13 Pro', qty: 45, avgRate: '₹18,500', value: '₹8,32,500' },
    { name: 'Samsung S24 Ultra', qty: 12, avgRate: '₹85,000', value: '₹10,20,000' },
    { name: 'HP LaserJet M1005', qty: 8, avgRate: '₹14,000', value: '₹1,12,000' },
    { name: 'Bluetooth Mouse', qty: 15, avgRate: '₹450', value: '₹6,750' },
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
              <span>Stock Valuation</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Stock Valuation</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Financial assessment of your inventory assets.</p>
          </div>
        </div>
        <ExportOptions onExport={() => alert('Exporting Stock Valuation...')} />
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 overflow-hidden border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                <h3 className="font-bold text-slate-900 dark:text-white">Valuation Breakdown</h3>
                <Badge variant="outline">Weighted Average Method</Badge>
            </div>
            <Table>
                <THead>
                    <TR>
                        <TH>Item Name</TH>
                        <TH className="text-center">Closing Qty</TH>
                        <TH className="text-right">Valuation Rate</TH>
                        <TH className="text-right font-bold">Total Value</TH>
                    </TR>
                </THead>
                <TBody>
                    {valuationRows.map((row, idx) => (
                        <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                            <TD className="font-bold text-slate-900 dark:text-white">{row.name}</TD>
                            <TD className="text-center">{row.qty}</TD>
                            <TD className="text-right text-slate-500">{row.avgRate}</TD>
                            <TD className="text-right font-bold text-emerald-600">{row.value}</TD>
                        </TR>
                    ))}
                    <TR className="bg-slate-100/50 dark:bg-slate-800/50 border-t-2 border-slate-200 dark:border-slate-800">
                        <TD colSpan={3} className="text-right font-black uppercase text-xs tracking-widest py-4">Total Inventory Asset Value</TD>
                        <TD className="text-right font-black text-xl text-primary py-4">₹18,58,000</TD>
                    </TR>
                </TBody>
            </Table>
        </Card>

        <Card className="p-6 bg-slate-900 text-white relative overflow-hidden">
            <div className="relative z-10 h-full flex flex-col justify-between">
                <div>
                    <h3 className="text-lg font-bold mb-4">Valuation Settings</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-xs text-slate-400">Method</span>
                            <Badge variant="solid" color="emerald">FIFO</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs text-slate-400">Include Tax</span>
                            <span className="text-xs font-bold">Exclude GST</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs text-slate-400">Freight Cost</span>
                            <span className="text-xs font-bold">Pro-rated</span>
                        </div>
                    </div>
                </div>
                <div className="mt-8">
                    <Button variant="outline" className="w-full text-white border-white/20 hover:bg-white/10 uppercase text-[10px] font-black tracking-widest">Recalculate Valuation</Button>
                </div>
            </div>
            <div className="absolute -right-8 -bottom-8 size-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
        </Card>
      </div>
      
      <div className="p-4 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 rounded-xl flex items-center gap-3">
        <span className="material-symbols-outlined text-emerald-500">account_balance</span>
        <p className="text-xs text-emerald-700 dark:text-emerald-400">
          This report is crucial for Balance Sheet preparation. Accurate valuation helps in understanding the true financial health of your business.
        </p>
      </div>
    </div>
  );
};

export default StockValuation;



