import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const ProfitLossStatement = () => {
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState('This FY');

  const metrics = [
    { title: 'Gross Revenue', value: '₹18,45,000', icon: 'trending_up', color: 'emerald' },
    { title: 'Operating Expenses', value: '₹4,12,000', icon: 'receipt_long', color: 'rose' },
    { title: 'Gross Profit', value: '₹14,33,000', icon: 'account_balance', color: 'primary' },
    { title: 'Net Margin', value: '77.6%', icon: 'percent', color: 'blue' }
  ];

  const sections = [
    {
      title: 'Income (Revenue)',
      items: [
        { name: 'Direct Sales Revenue', amount: '₹16,40,000' },
        { name: 'Service Income', amount: '₹1,25,000' },
        { name: 'Other Operating Income', amount: '₹80,000' }
      ],
      total: '₹18,45,000'
    },
    {
      title: 'Direct Expenses (COGS)',
      items: [
        { name: 'Purchase of Goods', amount: '₹2,35,000' },
        { name: 'Direct Labor', amount: '₹45,000' },
        { name: 'Freight & Carriage', amount: '₹12,400' }
      ],
      total: '₹2,92,400'
    },
    {
      title: 'Indirect Expenses',
      items: [
        { name: 'Salary & Wages', amount: '₹85,000' },
        { name: 'Rent & Utilities', amount: '₹24,000' },
        { name: 'Marketing & Ads', amount: '₹10,600' }
      ],
      total: '₹1,19,600'
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigate('/reports/accounts-tax')}
            className="mt-1"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
          </Button>
          <div>
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
              <span className="material-symbols-outlined text-sm">analytics</span>
              <span>Reports</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>Accounts & Tax</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span>Profit & Loss Statement</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Profit & Loss Statement</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Comprehensive statement of income and expenditure.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ExportOptions onExport={() => alert('Exporting P&L Statement...')} />
          <Button variant="primary">
            <span className="material-symbols-outlined text-sm mr-2">analytics</span>
            Analyze Trends
          </Button>
        </div>
      </div>

      {/* Period Filter */}
      <Card className="p-4 bg-slate-50/50 dark:bg-slate-900/50 border-dashed">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Accounting Period</label>
            <Select 
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              options={[
                { label: 'This Month', value: 'ThisMonth' },
                { label: 'Last Quarter', value: 'LastQuarter' },
                { label: 'This Financial Year', value: 'ThisFY' },
                { label: 'Previous FY', value: 'PrevFY' }
              ]}
            />
          </div>
          <div className="md:col-start-4 flex justify-end">
             <Button variant="outline" className="w-full md:w-auto">Generate Statement</Button>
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

      {/* Statement Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
            <Card className="overflow-hidden border-slate-200 dark:border-slate-800">
                <div className="bg-emerald-500 text-white px-6 py-3">
                    <h3 className="font-bold flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">trending_up</span>
                        Incomes
                    </h3>
                </div>
                <Table>
                    <TBody>
                        {sections[0].items.map((item, idx) => (
                            <TR key={idx}>
                                <TD>{item.name}</TD>
                                <TD className="text-right font-medium">{item.amount}</TD>
                            </TR>
                        ))}
                         <TR className="bg-slate-50 dark:bg-slate-800/50 font-bold border-t">
                            <TD>TOTAL INCOME</TD>
                            <TD className="text-right text-emerald-600">{sections[0].total}</TD>
                        </TR>
                    </TBody>
                </Table>
            </Card>
        </div>

        <div className="space-y-6">
            <Card className="overflow-hidden border-slate-200 dark:border-slate-800">
                <div className="bg-rose-500 text-white px-6 py-3">
                    <h3 className="font-bold flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">trending_down</span>
                        Expenses
                    </h3>
                </div>
                <Table>
                    <TBody>
                        {/* Direct */}
                        <TR className="bg-slate-50 dark:bg-slate-800/50 font-bold"><TD colSpan={2} className="text-[10px] tracking-wider uppercase text-slate-500">Direct Expenses</TD></TR>
                        {sections[1].items.map((item, idx) => (
                            <TR key={idx}>
                                <TD className="pl-6">{item.name}</TD>
                                <TD className="text-right font-medium">{item.amount}</TD>
                            </TR>
                        ))}
                        {/* Indirect */}
                        <TR className="bg-slate-50 dark:bg-slate-800/50 font-bold"><TD colSpan={2} className="text-[10px] tracking-wider uppercase text-slate-500">Indirect Expenses</TD></TR>
                        {sections[2].items.map((item, idx) => (
                            <TR key={idx}>
                                <TD className="pl-6">{item.name}</TD>
                                <TD className="text-right font-medium">{item.amount}</TD>
                            </TR>
                        ))}
                         <TR className="bg-slate-50 dark:bg-slate-800/50 font-bold border-t">
                            <TD>TOTAL EXPENDITURE</TD>
                            <TD className="text-right text-rose-600">₹4,12,000</TD>
                        </TR>
                    </TBody>
                </Table>
            </Card>
        </div>
      </div>

      <Card className="p-6 bg-slate-900 border-none shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
            <div>
                <h3 className="text-xl font-black text-white mb-2">Net Profit for this Period</h3>
                <p className="text-slate-400 text-sm">Calculation: Total Income - Total Expenses - Tax Provisions</p>
            </div>
            <div className="text-right">
                <h2 className="text-4xl font-black text-emerald-400">₹14,33,000</h2>
                <Badge variant="solid" color="emerald" className="mt-2">Extremely Profitable</Badge>
            </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
      </Card>
    </div>
  );
};

export default ProfitLossStatement;



