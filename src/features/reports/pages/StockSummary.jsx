import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const StockSummary = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');

  const metrics = [
    { title: 'Total Items', value: '1,245', icon: 'inventory_2', color: 'primary' },
    { title: 'In-Stock Value', value: '₹24,58,000', icon: 'payments', color: 'emerald' },
    { title: 'Low Stock SKU', value: '18', icon: 'warning', color: 'rose' },
    { title: 'Godowns', value: '3', icon: 'warehouse', color: 'blue' }
  ];

  const stockData = [
    { name: 'Redmi Note 13 Pro', sku: 'RED-N13P-256', category: 'Mobile', qty: 45, unit: 'PCS', cost: '₹18,500', price: '₹24,999', value: '₹8,32,500' },
    { name: 'Samsung S24 Ultra', sku: 'SAM-S24U-512', category: 'Mobile', qty: 12, unit: 'PCS', cost: '₹85,000', price: '₹1,29,999', value: '₹10,20,000' },
    { name: 'Fastrack Revoltt FS1', sku: 'FAS-FS1-BLK', category: 'Wearables', qty: 156, unit: 'PCS', cost: '₹1,200', price: '₹2,499', value: '₹1,87,200' },
    { name: 'HP LaserJet M1005', sku: 'HP-LJ-M1005', category: 'Printers', qty: 8, unit: 'PCS', cost: '₹14,000', price: '₹18,999', value: '₹1,12,000' },
    { name: 'USB-C Charging Cable', sku: 'GEN-USBC-1M', category: 'Accessories', qty: 1205, unit: 'PCS', cost: '₹85', price: '₹299', value: '₹1,02,425' },
  ];

  const filteredData = stockData.filter(item => 
    (item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.sku.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (category === 'All' || item.category === category)
  );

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
              <span>Stock Summary</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Stock Summary</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Real-time valuation and quantity tracking of all inventory items.</p>
          </div>
        </div>
        <ExportOptions onExport={() => alert('Exporting Stock Summary...')} />
      </div>

      {/* Primary Metrics */}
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

      {/* Filter Bar */}
      <Card className="p-4 bg-white dark:bg-slate-900 border-dashed">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input 
            placeholder="Search by Item or SKU..." 
            icon="search" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Select 
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[
              { label: 'All Categories', value: 'All' },
              { label: 'Mobile', value: 'Mobile' },
              { label: 'Wearables', value: 'Wearables' },
              { label: 'Printers', value: 'Printers' },
              { label: 'Accessories', value: 'Accessories' }
            ]}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline"><span className="material-symbols-outlined text-sm mr-2">filter_alt</span>Filters</Button>
            <Button variant="primary">Generate Report</Button>
          </div>
        </div>
      </Card>

      {/* Data Table */}
      <Card className="overflow-hidden border-slate-200 dark:border-slate-800 shadow-sm">
        <Table>
          <THead>
            <TR>
              <TH>Item Name & SKU</TH>
              <TH>Category</TH>
              <TH className="text-center">Quantity</TH>
              <TH className="text-right">Purchase Price</TH>
              <TH className="text-right">Sale Price</TH>
              <TH className="text-right font-bold">Stock Value</TH>
            </TR>
          </THead>
          <TBody>
            {filteredData.map((item, idx) => (
              <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <TD>
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-900 dark:text-white">{item.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono tracking-tighter uppercase">{item.sku}</span>
                  </div>
                </TD>
                <TD>
                    <Badge variant="subtle" color="slate">{item.category}</Badge>
                </TD>
                <TD className="text-center font-bold">
                    {item.qty} <span className="text-[10px] text-slate-400 font-normal ml-1">{item.unit}</span>
                </TD>
                <TD className="text-right text-slate-500">{item.cost}</TD>
                <TD className="text-right text-slate-500 font-medium">{item.price}</TD>
                <TD className="text-right font-black text-primary">
                    {item.value}
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>
      
      <div className="flex flex-col md:flex-row items-center justify-between p-4 bg-slate-900 text-white rounded-xl gap-4">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined">payments</span>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Inventory Value (Asset)</p>
            <h4 className="text-xl font-black">₹24,58,000.00</h4>
          </div>
        </div>
        <Button variant="outline" className="text-white border-white/20 hover:bg-white/10">Full Detailed Valuation</Button>
      </div>
    </div>
  );
};

export default StockSummary;



