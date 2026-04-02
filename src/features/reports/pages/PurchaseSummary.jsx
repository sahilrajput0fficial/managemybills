import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const PurchaseSummary = () => {
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState('This Month');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });

  const metrics = [
    { title: 'Gross Purchases', value: '₹3,25,480', icon: 'shopping_cart', color: 'orange' },
    { title: 'Inward GST', value: '₹58,586', icon: 'account_balance_wallet', color: 'emerald' },
    { title: 'Debit Notes', value: '₹8,450', icon: 'assignment_return', color: 'rose' },
    { title: 'Net Procurement', value: '₹3,17,030', icon: 'account_balance', color: 'blue' }
  ];

  const summaryData = [
    { date: '15 Mar 2026', count: 5, taxable: '₹42,500', cgst: '₹3,825', sgst: '₹3,825', igst: '₹0', total: '₹50,150' },
    { date: '14 Mar 2026', count: 3, taxable: '₹18,200', cgst: '₹1,638', sgst: '₹1,638', igst: '₹0', total: '₹21,476' },
    { date: '13 Mar 2026', count: 7, taxable: '₹68,400', cgst: '₹0', sgst: '₹0', igst: '₹12,312', total: '₹80,712' },
    { date: '12 Mar 2026', count: 4, taxable: '₹28,900', cgst: '₹2,601', sgst: '₹2,601', igst: '₹0', total: '₹34,102' },
    { date: '11 Mar 2026', count: 2, taxable: '₹12,800', cgst: '₹1,152', sgst: '₹1,152', igst: '₹0', total: '₹15,104' },
  ];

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
              <span>Purchase Summary</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Purchase Summary</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Daily aggregated procurement and inward tax breakdown.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ExportOptions onExport={() => alert('Exporting Purchase Summary...')} />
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

          <div className="md:col-start-4 flex justify-end">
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
              <TH>Date</TH>
              <TH className="text-center">Bills Count</TH>
              <TH className="text-right">Taxable Value</TH>
              <TH className="text-right">CGST</TH>
              <TH className="text-right">SGST</TH>
              <TH className="text-right">IGST</TH>
              <TH className="text-right">Total Amount</TH>
            </TR>
          </THead>
          <TBody>
            {summaryData.map((row, idx) => (
              <TR key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <TD className="font-semibold text-slate-900 dark:text-white">{row.date}</TD>
                <TD className="text-center">
                  <Badge variant="outline" color="orange">{row.count}</Badge>
                </TD>
                <TD className="text-right font-medium">{row.taxable}</TD>
                <TD className="text-right text-slate-500 text-sm">{row.cgst}</TD>
                <TD className="text-right text-slate-500 text-sm">{row.sgst}</TD>
                <TD className="text-right text-slate-500 text-sm">{row.igst}</TD>
                <TD className="text-right font-bold text-orange-600">{row.total}</TD>
              </TR>
            ))}
            {/* Footer Row */}
            <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-bold border-t-2 border-slate-200 dark:border-slate-800">
              <TD>TOTAL</TD>
              <TD className="text-center">21</TD>
              <TD className="text-right">₹1,70,800</TD>
              <TD className="text-right">₹9,216</TD>
              <TD className="text-right">₹9,216</TD>
              <TD className="text-right">₹12,312</TD>
              <TD className="text-right text-lg text-orange-600">₹2,01,544</TD>
            </TR>
          </TBody>
        </Table>
      </Card>

      <div className="flex items-center gap-2 p-4 bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30 rounded-xl">
        <span className="material-symbols-outlined text-orange-500">info</span>
        <p className="text-xs text-orange-700 dark:text-orange-400">
          This report aggregates all recorded purchase bills and debit notes. Taxes shown are inward credits available based on provided supplier invoices.
        </p>
      </div>
    </div>
  );
};

export default PurchaseSummary;



