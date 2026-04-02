import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const CashFlowReport = () => {
  const navigate = useNavigate();
  const [period, setPeriod] = useState('ThisMonth');

  const flows = [
    { category: 'Operating Activities', inflow: '₹14,50,000', outflow: '₹4,20,000', net: '₹10,30,000' },
    { category: 'Investing Activities', inflow: '₹0', outflow: '₹2,50,000', net: '-₹2,50,000' },
    { category: 'Financing Activities', inflow: '₹5,00,000', outflow: '₹50,000', net: '₹4,50,000' }
  ];

  const recentTx = [
    { date: '15 Mar', desc: 'Sale to TechCorp', type: 'Inflow', mode: 'Bank', amount: '₹55,000' },
    { date: '14 Mar', desc: 'Office Rent Payment', type: 'Outflow', mode: 'Cash', amount: '₹12,000' },
    { date: '14 Mar', desc: 'Purchase from reliable', type: 'Outflow', mode: 'Cheque', amount: '₹45,000' },
    { date: '13 Mar', desc: 'Capital Infusion', type: 'Inflow', mode: 'Bank', amount: '₹2,00,000' },
    { date: '12 Mar', desc: 'Utility Bill', type: 'Outflow', mode: 'Online', amount: '₹4,500' }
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
              <span>Cash Flow Report</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Cash Flow Report</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Movement of money in and out of your business.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ExportOptions onExport={() => alert('Exporting Cash Flow Statement...')} />
          <Button variant="primary">
            <span className="material-symbols-outlined text-sm mr-2">account_balance</span>
            Liquidity Check
          </Button>
        </div>
      </div>

       {/* Simple Metrics */}
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-5 border-t-4 border-t-emerald-500">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Net Cash Inflow</p>
                <h3 className="text-2xl font-black text-emerald-600">₹19,50,000</h3>
            </Card>
            <Card className="p-5 border-t-4 border-t-rose-500">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Net Cash Outflow</p>
                <h3 className="text-2xl font-black text-rose-600">₹7,20,000</h3>
            </Card>
            <Card className="p-5 border-t-4 border-t-primary">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Net Change in Cash</p>
                <h3 className="text-2xl font-black text-primary">₹12,30,000</h3>
            </Card>
       </div>

      {/* Categories Summary */}
      <Card className="overflow-hidden border-slate-200 dark:border-slate-800">
        <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
            <h3 className="font-bold text-slate-900 dark:text-white">Activity Breakdown</h3>
            <Badge variant="solid" color="emerald">Healthy Flow</Badge>
        </div>
        <Table>
          <THead>
            <TR>
              <TH>Activity Category</TH>
              <TH className="text-right">Cash Inflow</TH>
              <TH className="text-right">Cash Outflow</TH>
              <TH className="text-right">Net Cash Flow</TH>
            </TR>
          </THead>
          <TBody>
            {flows.map((row, idx) => (
              <TR key={idx}>
                <TD className="font-medium">{row.category}</TD>
                <TD className="text-right text-emerald-600">{row.inflow}</TD>
                <TD className="text-right text-rose-600">{row.outflow}</TD>
                <TD className={`text-right font-bold ${row.net.startsWith('-') ? 'text-rose-600' : 'text-emerald-600'}`}>{row.net}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>

      {/* Recent Cash Transactions */}
      <div className="space-y-4">
        <h3 className="text-lg font-black text-slate-900 dark:text-white ml-1">Recent Transactions</h3>
        <Card className="overflow-hidden border-slate-200 dark:border-slate-800">
            <Table>
                <THead>
                    <TR>
                        <TH>Date</TH>
                        <TH>Description</TH>
                        <TH>Type</TH>
                        <TH>Mode</TH>
                        <TH className="text-right">Amount</TH>
                    </TR>
                </THead>
                <TBody>
                    {recentTx.map((tx, idx) => (
                        <TR key={idx}>
                            <TD className="text-xs text-slate-500">{tx.date}</TD>
                            <TD className="font-medium">{tx.desc}</TD>
                            <TD>
                                <Badge variant="outline" color={tx.type === 'Inflow' ? 'emerald' : 'rose'}>{tx.type}</Badge>
                            </TD>
                            <TD className="text-sm text-slate-500">{tx.mode}</TD>
                            <TD className={`text-right font-bold ${tx.type === 'Inflow' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {tx.type === 'Inflow' ? '+' : '-'}{tx.amount}
                            </TD>
                        </TR>
                    ))}
                </TBody>
            </Table>
        </Card>
      </div>
    </div>
  );
};

export default CashFlowReport;



