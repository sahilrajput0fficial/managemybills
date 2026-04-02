import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const SalesSummary = () => {
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState('This Month');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });

  const metrics = [
    { title: 'Gross Sales', value: '₹4,52,380', icon: 'payments', color: 'primary' },
    { title: 'Total GST', value: '₹81,428', icon: 'account_balance_wallet', color: 'emerald' },
    { title: 'Credit Notes', value: '₹12,450', icon: 'assignment_return', color: 'rose' },
    { title: 'Net Sales', value: '₹4,39,930', icon: 'account_balance', color: 'blue' }
  ];

  const summaryData = [
    { date: '15 Mar 2026', count: 12, taxable: '₹45,200', cgst: '₹4,068', sgst: '₹4,068', igst: '₹0', total: '₹53,336' },
    { date: '14 Mar 2026', count: 8, taxable: '₹32,150', cgst: '₹2,893', sgst: '₹2,893', igst: '₹0', total: '₹37,936' },
    { date: '13 Mar 2026', count: 15, taxable: '₹58,400', cgst: '₹0', sgst: '₹0', igst: '₹10,512', total: '₹68,912' },
    { date: '12 Mar 2026', count: 10, taxable: '₹38,900', cgst: '₹3,501', sgst: '₹3,501', igst: '₹0', total: '₹45,902' },
    { date: '11 Mar 2026', count: 9, taxable: '₹29,800', cgst: '₹2,682', sgst: '₹2,682', igst: '₹0', total: '₹35,164' },
  ];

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
              <span>Sales Summary</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Sales Summary</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Daily aggregated sales and tax breakdown.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ExportOptions onExport={() => alert('Exporting Sales Summary...')} />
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
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">From Date</label>
                <Input type="date" value={customRange.start} onChange={(e) => setCustomRange({ ...customRange, start: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">To Date</label>
                <Input type="date" value={customRange.end} onChange={(e) => setCustomRange({ ...customRange, end: e.target.value })} />
              </div>
            </>
          )}

          <div className="md:col-start-4 flex justify-end">
            <Button variant="outline" className="w-full md:w-auto">
              Apply Filters
            </Button>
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
              <TH className="text-center">Inv. Count</TH>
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
                  <Badge variant="outline" color="blue">{row.count}</Badge>
                </TD>
                <TD className="text-right font-medium">{row.taxable}</TD>
                <TD className="text-right text-slate-500 text-sm">{row.cgst}</TD>
                <TD className="text-right text-slate-500 text-sm">{row.sgst}</TD>
                <TD className="text-right text-slate-500 text-sm">{row.igst}</TD>
                <TD className="text-right font-bold text-primary">{row.total}</TD>
              </TR>
            ))}
            {/* Footer Row */}
            <TR className="bg-slate-50/80 dark:bg-slate-900/80 font-bold border-t-2 border-slate-200 dark:border-slate-800">
              <TD>TOTAL</TD>
              <TD className="text-center">54</TD>
              <TD className="text-right">₹2,04,450</TD>
              <TD className="text-right">₹13,144</TD>
              <TD className="text-right">₹13,144</TD>
              <TD className="text-right">₹10,512</TD>
              <TD className="text-right text-lg text-primary">₹2,41,250</TD>
            </TR>
          </TBody>
        </Table>
      </Card>

      {/* Helper Info */}
      <div className="flex items-center gap-2 p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-xl">
        <span className="material-symbols-outlined text-amber-500">info</span>
        <p className="text-xs text-amber-700 dark:text-amber-400">
          This report aggregates all finalized sales invoices and credit notes for the selected period. Taxes are calculated based on the place of supply.
        </p>
      </div>
    </div>
  );
};

export default SalesSummary;



