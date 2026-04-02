import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import ExportOptions from '../../../components/ui/ExportOptions';
import Badge from '../../../components/ui/Badge';

const BalanceSheet = () => {
  const navigate = useNavigate();
  const [asOfDate, setAsOfDate] = useState('2026-03-31');

  const assets = [
    { name: 'Cash and Bank Balance', amount: '₹14,58,000' },
    { name: 'Accounts Receivable (Debtors)', amount: '₹3,45,200' },
    { name: 'Inventory Asset', amount: '₹12,40,000' },
    { name: 'Fixed Assets', amount: '₹8,50,000' },
    { name: 'Tax Credits (ITC)', amount: '₹2,24,000' }
  ];

  const liabilities = [
    { name: 'Accounts Payable (Creditors)', amount: '₹4,12,000' },
    { name: 'Short-term Loans', amount: '₹2,50,000' },
    { name: 'GST Payable', amount: '₹3,45,208' },
    { name: 'Other Current Liabilities', amount: '₹85,000' }
  ];

  const equity = [
    { name: 'Owner Capital', amount: '₹25,00,000' },
    { name: 'Retained Earnings', amount: '₹5,24,992' }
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
              <span>Balance Sheet</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Balance Sheet</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Snapshot of assets, liabilities, and equity at a specific point in time.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ExportOptions onExport={() => alert('Exporting Balance Sheet...')} />
          <Button variant="primary">
            <span className="material-symbols-outlined text-sm mr-2">account_balance</span>
            Snapshot Mode
          </Button>
        </div>
      </div>

      {/* Date Filter */}
      <div className="flex items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-slate-400">event</span>
            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">As of Date:</span>
        </div>
        <div className="w-48">
            <Input type="date" value={asOfDate} onChange={(e) => setAsOfDate(e.target.value)} />
        </div>
      </div>

      {/* Balance Sheet Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Assets Side */}
        <div className="space-y-6">
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-500">account_balance_wallet</span>
                Assets
            </h3>
            <Card className="overflow-hidden border-slate-200 dark:border-slate-800">
                <Table>
                    <THead>
                        <TR>
                            <TH>Asset Description</TH>
                            <TH className="text-right">Amount</TH>
                        </TR>
                    </THead>
                    <TBody>
                        {assets.map((a, idx) => (
                            <TR key={idx}>
                                <TD>{a.name}</TD>
                                <TD className="text-right font-medium">{a.amount}</TD>
                            </TR>
                        ))}
                    </TBody>
                </Table>
            </Card>
            <Card className="p-4 bg-emerald-500 text-white shadow-lg">
                <div className="flex justify-between items-center">
                    <span className="font-bold uppercase text-xs tracking-widest">Total Assets</span>
                    <span className="text-xl font-black">₹41,17,200</span>
                </div>
            </Card>
        </div>

        {/* Liabilities & Equity Side */}
        <div className="space-y-6">
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-rose-500">credit_card</span>
                Liabilities & Equity
            </h3>
            <Card className="overflow-hidden border-slate-200 dark:border-slate-800">
                <Table>
                    <THead className="bg-slate-50 dark:bg-slate-800/50">
                        <TR><TH colSpan={2} className="py-2 text-[10px] text-slate-500 tracking-wider">LIABILITIES</TH></TR>
                    </THead>
                    <TBody>
                        {liabilities.map((l, idx) => (
                            <TR key={idx}>
                                <TD>{l.name}</TD>
                                <TD className="text-right font-medium">{l.amount}</TD>
                            </TR>
                        ))}
                    </TBody>
                    <THead className="bg-slate-50 dark:bg-slate-800/50">
                        <TR><TH colSpan={2} className="py-2 text-[10px] text-slate-500 tracking-wider">EQUITY</TH></TR>
                    </THead>
                    <TBody>
                        {equity.map((e, idx) => (
                            <TR key={idx}>
                                <TD>{e.name}</TD>
                                <TD className="text-right font-medium">{e.amount}</TD>
                            </TR>
                        ))}
                    </TBody>
                </Table>
            </Card>
            <Card className="p-4 bg-slate-900 text-white shadow-lg">
                <div className="flex justify-between items-center">
                    <span className="font-bold uppercase text-xs tracking-widest">Total Equities & Liabil.</span>
                    <span className="text-xl font-black text-emerald-400">₹41,17,200</span>
                </div>
            </Card>
        </div>
      </div>

      <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center gap-3">
        <span className="material-symbols-outlined text-primary">verified</span>
        <p className="text-xs text-slate-500">
            Balanced! Your total assets exactly match your total liabilities and equity. This indicates your accounting logs are healthy and complete for the selected period.
        </p>
      </div>
    </div>
  );
};

export default BalanceSheet;



