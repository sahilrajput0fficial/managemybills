import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/Input';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const ItemWiseStock = () => {
  const navigate = useNavigate();
  const [selectedItem, setSelectedItem] = useState('RED-N13P-256');

  const itemDetails = {
    name: 'Redmi Note 13 Pro (256GB)',
    sku: 'RED-N13P-256',
    category: 'Mobile',
    unit: 'PCS',
    opening: 50,
    current: 45
  };

  const movements = [
    { date: '15 Mar 2026', ref: 'INV-452', type: 'Outward', qty: 5, balance: 45, party: 'TechCorp Solutions' },
    { date: '12 Mar 2026', ref: 'BILL-89', type: 'Inward', qty: 20, balance: 50, party: 'Reliable Spares' },
    { date: '10 Mar 2026', ref: 'INV-440', type: 'Outward', qty: 10, balance: 30, party: 'General Store' },
    { date: '05 Mar 2026', ref: 'ADJ-101', type: 'Adjustment', qty: -2, balance: 40, party: 'Stock Correction' },
    { date: '01 Mar 2026', ref: 'OP-BAL', type: 'Opening', qty: 42, balance: 42, party: 'N/A' },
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
              <span>Item-wise Stock</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Item Stock Ledger</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Detailed history of stock movements for a specific item.</p>
          </div>
        </div>
        <ExportOptions onExport={() => alert('Exporting Item Ledger...')} />
      </div>

      {/* Item Selector & Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 p-6 flex flex-col justify-between">
            <div className="space-y-4">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Select Item</label>
                <Select 
                    value={selectedItem}
                    onChange={(e) => setSelectedItem(e.target.value)}
                    options={[
                        { label: 'Redmi Note 13 Pro', value: 'RED-N13P-256' },
                        { label: 'Samsung S24 Ultra', value: 'SAM-S24U-512' },
                        { label: 'Fastrack Revoltt FS1', value: 'FAS-FS1-BLK' }
                    ]}
                />
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <h3 className="font-bold text-slate-900 dark:text-white">{itemDetails.name}</h3>
                    <p className="text-xs text-slate-400 font-mono tracking-tighter uppercase">{itemDetails.sku}</p>
                </div>
            </div>
            <div className="mt-8 p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-dashed flex justify-between items-center">
                <div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase">Opening Balance</p>
                    <h4 className="text-lg font-black">{itemDetails.opening} {itemDetails.unit}</h4>
                </div>
                <div className="text-right">
                    <p className="text-[10px] text-slate-500 font-bold uppercase">Current Stock</p>
                    <h4 className="text-lg font-black text-primary">{itemDetails.current} {itemDetails.unit}</h4>
                </div>
            </div>
        </Card>

        {/* Ledger Table */}
        <Card className="lg:col-span-2 overflow-hidden border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 flex justify-between items-center">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Transaction History</h3>
                <div className="flex gap-2">
                    <Input placeholder="Filter by Ref..." size="sm" className="w-32" />
                    <Button variant="ghost" size="sm">Search</Button>
                </div>
            </div>
            <Table>
                <THead>
                    <TR>
                        <TH>Date</TH>
                        <TH>Voucher Type</TH>
                        <TH>Ref No.</TH>
                        <TH>Party / Source</TH>
                        <TH className="text-center">In/Out</TH>
                        <TH className="text-right">Running Balance</TH>
                    </TR>
                </THead>
                <TBody>
                    {movements.map((m, idx) => (
                        <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                            <TD className="text-xs text-slate-500 whitespace-nowrap">{m.date}</TD>
                            <TD>
                                <Badge 
                                    variant="outline" 
                                    color={m.type === 'Inward' ? 'emerald' : m.type === 'Outward' ? 'rose' : 'primary'}
                                >
                                    {m.type}
                                </Badge>
                            </TD>
                            <TD className="text-[10px] font-mono font-bold">{m.ref}</TD>
                            <TD className="text-sm text-slate-600 dark:text-slate-400">{m.party}</TD>
                            <TD className="text-center font-bold">
                                {m.type === 'Inward' ? '+' : m.type === 'Outward' ? '-' : ''}{Math.abs(m.qty)}
                            </TD>
                            <TD className="text-right font-black text-slate-900 dark:text-white">
                                {m.balance}
                            </TD>
                        </TR>
                    ))}
                </TBody>
            </Table>
        </Card>
      </div>

      <div className="p-4 bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-900/30 rounded-xl flex items-center gap-3">
        <span className="material-symbols-outlined text-primary">history</span>
        <p className="text-xs text-primary-700 dark:text-primary-400">
          The Stock Ledger provides an audit trail for every single piece of inventory. It helps in identifying entry errors and tracking shelf-life.
        </p>
      </div>
    </div>
  );
};

export default ItemWiseStock;



