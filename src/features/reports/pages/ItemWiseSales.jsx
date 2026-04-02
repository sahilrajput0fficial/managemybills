import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const ItemWiseSales = () => {
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState('This Month');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });
  const [searchQuery, setSearchQuery] = useState('');

  const metrics = [
    { title: 'Total Items Sold', value: '1,245', icon: 'inventory_2', color: 'primary' },
    { title: 'Best Selling Item', value: 'Logitech G502', icon: 'star', color: 'amber' },
    { title: 'Avg. Sale Price', value: '₹365.40', icon: 'bar_chart', color: 'blue' },
    { title: 'Item-wise GST', value: '₹48,290', icon: 'account_balance_wallet', color: 'emerald' }
  ];

  const itemData = [
    { name: 'Logitech G502 Mouse', sku: 'LGT-G502', qty: 154, taxable: '₹4,62,000', gst: '₹83,160', discount: '₹12,000', netSale: '₹5,33,160' },
    { name: 'Mechanical Keyboard RGB', sku: 'KBD-RGB-01', qty: 89, taxable: '₹3,56,000', gst: '₹64,080', discount: '₹8,500', netSale: '₹4,11,580' },
    { name: 'Monitor 27" 4K', sku: 'MON-27-4K', qty: 42, taxable: '₹12,60,000', gst: '₹2,26,800', discount: '₹25,000', netSale: '₹14,61,800' },
    { name: 'USB-C Hub 7-in-1', sku: 'USB-C-7V1', qty: 215, taxable: '₹1,07,500', gst: '₹19,350', discount: '₹5,200', netSale: '₹1,21,650' },
    { name: 'Laptop Stand Alum.', sku: 'LTP-STD-AL', qty: 67, taxable: '₹67,000', gst: '₹12,060', discount: '₹2,500', netSale: '₹76,560' },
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
            onClick={() => navigate('/reports/sales')}
            className="mt-1"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
          </Button>
          <div>
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
              <span className="material-symbols-outlined text-sm">analytics</span>
              <span>Reports</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>Sales</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>Item-wise Sales</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Item-wise Sales</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Detailed sales performance broken down by individual items.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ExportOptions onExport={() => alert('Exporting Item-wise Sales Report...')} />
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
              <TH className="text-center">Qty Sold</TH>
              <TH className="text-right">Taxable Value</TH>
              <TH className="text-right">GST Amount</TH>
              <TH className="text-right">Discount</TH>
              <TH className="text-right">Net Sale Value</TH>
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
                  <Badge variant="outline" color="primary">{item.qty}</Badge>
                </TD>
                <TD className="text-right font-medium">{item.taxable}</TD>
                <TD className="text-right text-slate-500 text-sm">{item.gst}</TD>
                <TD className="text-right text-rose-500 text-sm">-{item.discount}</TD>
                <TD className="text-right font-bold text-primary">{item.netSale}</TD>
              </TR>
            ))}
            {filteredData.length === 0 && (
              <TR>
                <TD colSpan={6} className="text-center py-12 text-slate-500 italic">No items found matching your search.</TD>
              </TR>
            )}
            {/* Summary Row */}
            <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-bold border-t-2 border-slate-200 dark:border-slate-800">
              <TD>TOTAL SALES BY ITEM</TD>
              <TD className="text-center">567</TD>
              <TD className="text-right">₹22,52,500</TD>
              <TD className="text-right">₹4,05,450</TD>
              <TD className="text-right">₹53,200</TD>
              <TD className="text-right text-lg text-primary">₹26,04,750</TD>
            </TR>
          </TBody>
        </Table>
      </Card>

      <div className="flex items-center gap-2 p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-xl">
        <span className="material-symbols-outlined text-blue-500">info</span>
        <p className="text-xs text-blue-700 dark:text-blue-400">
          This report shows consolidated sales data for each item. It helps identify high-moving products and their contribution to total revenue and GST liability.
        </p>
      </div>
    </div>
  );
};

export default ItemWiseSales;



