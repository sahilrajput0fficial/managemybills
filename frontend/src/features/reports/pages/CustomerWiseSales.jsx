import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const CustomerWiseSales = () => {
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState('This Month');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });
  const [searchQuery, setSearchQuery] = useState('');

  const metrics = [
    { title: 'Active Customers', value: '48', icon: 'groups', color: 'primary' },
    { title: 'Top Spender', value: 'TechCorp Solutions', icon: 'workspace_premium', color: 'amber' },
    { title: 'New Customers', value: '12', icon: 'person_add', color: 'emerald' },
    { title: 'Avg. Revenue/Cust.', value: '₹54,260', icon: 'request_quote', color: 'blue' }
  ];

  const customerData = [
    { name: 'TechCorp Solutions', id: 'CUST-001', invCount: 24, taxable: '₹8,45,000', gst: '₹1,52,100', total: '₹9,97,100' },
    { name: 'Acme Industries', id: 'CUST-002', invCount: 18, taxable: '₹5,12,000', gst: '₹92,160', total: '₹6,04,160' },
    { name: 'Global Systems', id: 'CUST-003', invCount: 15, taxable: '₹3,28,000', gst: '₹59,040', total: '₹3,87,040' },
    { name: 'Innovative Designs', id: 'CUST-004', invCount: 9, taxable: '₹1,45,000', gst: '₹26,100', total: '₹1,71,100' },
    { name: 'Pixel Perfect Agency', id: 'CUST-005', invCount: 12, taxable: '₹2,10,000', gst: '₹37,800', total: '₹2,47,800' },
  ];

  const filteredData = customerData.filter(cust => 
    cust.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    cust.id.toLowerCase().includes(searchQuery.toLowerCase())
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
              <span>Customer-wise Sales</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Customer-wise Sales</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track revenue contribution and engagement for each customer.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ExportOptions onExport={() => alert('Exporting Customer-wise Sales Report...')} />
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
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Search Customer</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-sm">search</span>
              <Input 
                placeholder="Name or ID..." 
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
              <TH>Customer Details</TH>
              <TH className="text-center">Invoices</TH>
              <TH className="text-right">Taxable Value</TH>
              <TH className="text-right">GST Amount</TH>
              <TH className="text-right">Total Net Sales</TH>
            </TR>
          </THead>
          <TBody>
            {filteredData.map((cust, idx) => (
              <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <TD>
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-900 dark:text-white">{cust.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono tracking-tighter uppercase">{cust.id}</span>
                  </div>
                </TD>
                <TD className="text-center">
                  <Badge variant="outline" color="blue">{cust.invCount}</Badge>
                </TD>
                <TD className="text-right font-medium">{cust.taxable}</TD>
                <TD className="text-right text-slate-500 text-sm">{cust.gst}</TD>
                <TD className="text-right font-bold text-primary">{cust.total}</TD>
              </TR>
            ))}
            {filteredData.length === 0 && (
              <TR>
                <TD colSpan={5} className="text-center py-12 text-slate-500 italic">No customers found matching your search.</TD>
              </TR>
            )}
            {/* Summary Row */}
            <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-bold border-t-2 border-slate-200 dark:border-slate-800">
              <TD>TOTAL SALES BY CUSTOMER</TD>
              <TD className="text-center">77</TD>
              <TD className="text-right">₹20,40,000</TD>
              <TD className="text-right">₹3,67,200</TD>
              <TD className="text-right text-lg text-primary">₹24,07,200</TD>
            </TR>
          </TBody>
        </Table>
      </Card>

      <div className="flex items-center gap-2 p-4 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 rounded-xl">
        <span className="material-symbols-outlined text-emerald-500">verified_user</span>
        <p className="text-xs text-emerald-700 dark:text-emerald-400">
          This report helps you identify your most valuable customers and track their purchase history over time. It aggregates all taxable values and GST liabilities per party.
        </p>
      </div>
    </div>
  );
};

export default CustomerWiseSales;



