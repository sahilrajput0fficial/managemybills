import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const LowStockReport = () => {
  const navigate = useNavigate();

  const metrics = [
    { title: 'Critical Items', value: '12', icon: 'error', color: 'rose' },
    { title: 'Warning Items', value: '8', icon: 'report_problem', color: 'amber' },
    { title: 'To Order Qty', value: '540', icon: 'shopping_cart', color: 'primary' },
    { title: 'Est. Order Value', value: '₹4,12,000', icon: 'payments', color: 'blue' }
  ];

  const lowStockData = [
    { name: 'Redmi Note 13 Pro', sku: 'RED-N13P-256', current: 2, reorder: 10, status: 'Critical', vendor: 'Xiaomi Dist.' },
    { name: 'Samsung USB Cable', sku: 'SAM-USB-C', current: 15, reorder: 50, status: 'Warning', vendor: 'Global Accs' },
    { name: 'Printer Toner Black', sku: 'HP-PTR-88A', current: 1, reorder: 5, status: 'Critical', vendor: 'Office Supply' },
    { name: 'Bluetooth Mouse', sku: 'GEN-BT-MS', current: 8, reorder: 20, status: 'Warning', vendor: 'Tech Hub' },
    { name: 'Screen Guard 11"', sku: 'SG-11INCH', current: 0, reorder: 10, status: 'Out of Stock', vendor: 'China Importers' },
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
              <span>Low Stock Report</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white text-rose-600">Low Stock Report</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Identify items requiring immediate replenishment.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ExportOptions onExport={() => alert('Exporting Low Stock Data...')} />
          <Button variant="primary">Create Purchase Order</Button>
        </div>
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

      {/* Data Table */}
      <Card className="overflow-hidden border-slate-200 dark:border-slate-800 shadow-sm">
        <Table>
          <THead>
            <TR>
              <TH>Item Details</TH>
              <TH>Preferred Vendor</TH>
              <TH className="text-center">Current Qty</TH>
              <TH className="text-center">Reorder Level</TH>
              <TH className="text-center">Shortage</TH>
              <TH>Status</TH>
            </TR>
          </THead>
          <TBody>
            {lowStockData.map((item, idx) => (
              <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <TD>
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-900 dark:text-white">{item.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono tracking-tighter uppercase">{item.sku}</span>
                  </div>
                </TD>
                <TD className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                    {item.vendor}
                </TD>
                <TD className="text-center font-bold text-rose-600">
                    {item.current}
                </TD>
                <TD className="text-center text-slate-500">
                    {item.reorder}
                </TD>
                <TD className="text-center font-black">
                    {item.reorder - item.current}
                </TD>
                <TD>
                    <Badge 
                        variant="solid" 
                        color={item.status === 'Critical' ? 'rose' : item.status === 'Out of Stock' ? 'slate' : 'amber'}
                    >
                        {item.status}
                    </Badge>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>

      <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-xl flex items-center gap-3">
        <span className="material-symbols-outlined text-amber-500">lightbulb</span>
        <p className="text-xs text-amber-700 dark:text-amber-400">
          Pro-Tip: You can select multiple items from this list to generate a consolidated Purchase Order for your vendors.
        </p>
      </div>
    </div>
  );
};

export default LowStockReport;



