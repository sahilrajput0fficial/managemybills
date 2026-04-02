import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const ItemWisePurchase = () => {
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState('This Month');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });
  const [searchQuery, setSearchQuery] = useState('');

  const metrics = [
    { title: 'Units Purchased', value: '2,840', icon: 'inventory', color: 'orange' },
    { title: 'Top Procured', value: 'SSD 1TB NVMe', icon: 'trending_up', color: 'amber' },
    { title: 'Unique Items', value: '112', icon: 'category', color: 'blue' },
    { title: 'Inward Tax', value: '₹34,120', icon: 'receipt_long', color: 'emerald' }
  ];

  const itemData = [
    { name: 'SSD 1TB NVMe', sku: 'SSD-1TB-01', qty: 120, taxable: '₹3,60,000', gst: '₹64,800', avgCost: '₹3,000', total: '₹4,24,800' },
    { name: 'DDR4 RAM 16GB', sku: 'RAM-16G-D4', qty: 250, taxable: '₹1,25,000', gst: '₹22,500', avgCost: '₹500', total: '₹1,47,500' },
    { name: 'GPU RTX 4060', sku: 'GPU-4060-XT', qty: 45, taxable: '₹13,50,000', gst: '₹2,43,000', avgCost: '₹30,000', total: '₹15,93,000' },
    { name: 'Power Supply 750W', sku: 'PSU-750-GLD', qty: 80, taxable: '₹4,00,000', gst: '₹72,000', avgCost: '₹5,000', total: '₹4,72,000' },
    { name: 'CPU Case Mesh', sku: 'CSE-MSH-WHT', qty: 110, taxable: '₹2,20,000', gst: '₹39,600', avgCost: '₹2,000', total: '₹2,59,600' },
  ];

  const filteredData = itemData.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigate('/reports/purchase')}
            className="mt-1"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
          </Button>
          <div>
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
              <span className="material-symbols-outlined text-sm">analytics</span>
              <span>Reports</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>Purchase</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>Item-wise Purchase</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Item-wise Purchase</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Stock replenishment and procurement analysis by individual items.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ExportOptions onExport={() => alert('Exporting Item-wise Purchase Report...')} />
          <Button variant="primary">
            <span className="material-symbols-outlined text-sm mr-2">refresh</span>
            Refresh
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4 bg-slate-50/50 dark:bg-slate-900/50 border-dashed">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Search Item</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-sm">search</span>
              <Input 
                placeholder="Name or SKU..." 
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Period</label>
            <Select 
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              options={[
                { label: 'Today', value: 'Today' },
                { label: 'Yesterday', value: 'Yesterday' },
                { label: 'This Week', value: 'This Week' },
                { label: 'This Month', value: 'This Month' },
                { label: 'Custom Range', value: 'Custom' }
              ]}
            />
          </div>
          
          {dateRange === 'Custom' && (
            <>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">From</label>
                <Input type="date" value={customRange.start} onChange={(e) => setCustomRange({ ...customRange, start: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">To</label>
                <Input type="date" value={customRange.end} onChange={(e) => setCustomRange({ ...customRange, end: e.target.value })} />
              </div>
            </>
          )}

          <div className="flex justify-end">
             <Button variant="outline" className="w-full md:w-auto">Apply Filters</Button>
          </div>
        </div>
      </Card>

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
                <span className="material-symbols-outlined">{m.icon}</span>
              </div>
            </div>
            <div className="absolute -right-4 -bottom-4 size-24 bg-slate-100/50 dark:bg-slate-800/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
          </Card>
        ))}
      </div>

      {/* Data Table */}
      <Card className="overflow-hidden border-slate-200 dark:border-slate-800">
        <Table>
          <THead>
            <TR>
              <TH>Item Details</TH>
              <TH className="text-center">Qty Bought</TH>
              <TH className="text-right">Avg. Cost</TH>
              <TH className="text-right">Taxable Value</TH>
              <TH className="text-right">GST Paid</TH>
              <TH className="text-right">Total Outflow</TH>
            </TR>
          </THead>
          <TBody>
            {filteredData.map((item, idx) => (
              <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <TD>
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-900 dark:text-white">{item.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono tracking-tighter uppercase">{item.sku}</span>
                  </div>
                </TD>
                <TD className="text-center">
                  <Badge variant="outline" color="orange">{item.qty}</Badge>
                </TD>
                <TD className="text-right text-slate-600 font-medium">{item.avgCost}</TD>
                <TD className="text-right font-medium">{item.taxable}</TD>
                <TD className="text-right text-slate-500 text-sm">{item.gst}</TD>
                <TD className="text-right font-bold text-orange-600">{item.total}</TD>
              </TR>
            ))}
            {filteredData.length === 0 && (
              <TR>
                <TD colSpan={6} className="text-center py-12 text-slate-500 italic">No items found matching your search.</TD>
              </TR>
            )}
            {/* Summary Row */}
            <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-bold border-t-2 border-slate-200 dark:border-slate-800">
              <TD>TOTAL PURCHASES BY ITEM</TD>
              <TD className="text-center">605</TD>
              <TD className="text-right">-</TD>
              <TD className="text-right">₹24,55,000</TD>
              <TD className="text-right">₹4,41,900</TD>
              <TD className="text-right text-lg text-orange-600">₹28,96,900</TD>
            </TR>
          </TBody>
        </Table>
      </Card>

      <div className="flex items-center gap-2 p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-xl">
        <span className="material-symbols-outlined text-amber-500">inventory</span>
        <p className="text-xs text-amber-700 dark:text-amber-400">
          Analyze procurement volumes and average landing costs for your inventory. This data informs stock levels and pricing strategies.
        </p>
      </div>
    </div>
  );
};

export default ItemWisePurchase;



