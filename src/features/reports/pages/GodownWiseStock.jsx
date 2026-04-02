import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const GodownWiseStock = () => {
  const navigate = useNavigate();

  const godowns = [
    { name: 'Main Warehouse (Sector 12)', manager: 'Rajesh Kumar', items: 842, value: '₹14,58,000', status: 'Active' },
    { name: 'Retail Outlet - Delhi', manager: 'Amit Singh', items: 156, value: '₹3,45,200', status: 'Full' },
    { name: 'Transit / Godown B', manager: 'Suresh Patil', items: 45, value: '₹1,12,000', status: 'Limited Space' }
  ];

  const distribution = [
    { name: 'Redmi Note 13 Pro', sku: 'RED-N13P-256', main: 30, retail: 10, transit: 5, total: 45 },
    { name: 'Samsung S24 Ultra', sku: 'SAM-S24U-512', main: 8, retail: 2, transit: 2, total: 12 },
    { name: 'HP LaserJet M1005', sku: 'HP-LJ-M1005', main: 5, retail: 3, transit: 0, total: 8 },
    { name: 'Fastrack FS1', sku: 'FAS-FS1-BLK', main: 100, retail: 56, transit: 0, total: 156 },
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
              <span>Godown-wise Stock</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Warehouse & Godowns</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Multi-location stock tracking and distribution analysis.</p>
          </div>
        </div>
        <ExportOptions onExport={() => alert('Exporting Godown Data...')} />
      </div>

       {/* Godown Cards */}
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {godowns.map((g, idx) => (
          <Card key={idx} className="p-5 border-l-4 border-l-primary hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
                <div className="size-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500">
                    <span className="material-symbols-outlined">warehouse</span>
                </div>
                <Badge variant="subtle" color={g.status === 'Full' ? 'rose' : g.status === 'Active' ? 'emerald' : 'amber'}>
                    {g.status}
                </Badge>
            </div>
            <h4 className="font-bold text-slate-900 dark:text-white line-clamp-1">{g.name}</h4>
            <div className="mt-4 flex justify-between items-end">
                <div>
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Total Value</p>
                    <h5 className="text-lg font-black text-primary">{g.value}</h5>
                </div>
                <div className="text-right">
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Items</p>
                    <h5 className="text-lg font-black">{g.items}</h5>
                </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Distribution Matrix */}
      <Card className="overflow-hidden border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
            <h3 className="font-bold text-slate-900 dark:text-white">Multi-Location Matrix</h3>
            <Button variant="ghost" size="sm"><span className="material-symbols-outlined text-sm mr-2">transfer_within_a_station</span>Initiate Transfer</Button>
        </div>
        <Table>
          <THead>
            <TR>
              <TH>Item & SKU</TH>
              <TH className="text-center">Main WH</TH>
              <TH className="text-center">Retail Outlet</TH>
              <TH className="text-center">Transit</TH>
              <TH className="text-right font-bold">Total Qty</TH>
            </TR>
          </THead>
          <TBody>
            {distribution.map((row, idx) => (
              <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <TD>
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-900 dark:text-white">{row.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono tracking-tighter uppercase">{row.sku}</span>
                  </div>
                </TD>
                <TD className="text-center font-medium">{row.main}</TD>
                <TD className="text-center font-medium">{row.retail}</TD>
                <TD className="text-center font-medium">{row.transit}</TD>
                <TD className="text-right font-black text-primary">{row.total}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>

      <div className="p-4 bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-900/30 rounded-xl flex items-center gap-3">
        <span className="material-symbols-outlined text-primary">location_on</span>
        <p className="text-xs text-primary-700 dark:text-primary-400">
          Tip: Accurate Godown tracking is key to minimizing shipping costs and local-to-local delivery times. Use the 'Initiate Transfer' option to balance stock across locations.
        </p>
      </div>
    </div>
  );
};

export default GodownWiseStock;



