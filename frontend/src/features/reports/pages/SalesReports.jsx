import React from 'react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import Card from '../../../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import ExportOptions from '../../../components/ui/ExportOptions';

import { useNavigate } from 'react-router-dom';

const SalesReports = () => {
  const navigate = useNavigate();
  const reports = [
    { title: 'Sales Summary', desc: 'Overview of all sales transactions', id: 'SALES_SUM', path: '/reports/sales/summary' },
    { title: 'Item-wise Sales', desc: 'Sales breakdown by individual products', id: 'ITEM_SALES', path: '/reports/sales/item-wise' },
    { title: 'Customer-wise Sales', desc: 'Total sales attributed to each customer', id: 'CUST_SALES', path: '/reports/sales/customer-wise' },
    { title: 'Sales Return Report', desc: 'Detailed list of credit notes and returns', id: 'SALES_RET', path: '/reports/sales/returns' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Sales Reports</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Comprehensive insights into your revenue and sales performance.</p>
        </div>
        <ExportOptions onExport={() => alert('Exporting all sales reports...')} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report) => (
          <Card key={report.id} className="p-6 hover:shadow-lg transition-all border-slate-200 dark:border-slate-800 group">
            <div className="flex justify-between items-start mb-4">
              <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined font-bold">analytics</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => report.path ? navigate(report.path) : alert(`Opening ${report.title}`)}
              >
                View
              </Button>
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{report.title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{report.desc}</p>
          </Card>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-8 flex flex-col items-center justify-center text-center min-h-[300px]">
        <span className="material-symbols-outlined text-6xl text-slate-200 dark:text-slate-800 mb-4 scale-150">bar_chart</span>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Select a report from above</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-md">Choose a specific report to view detailed data, charts, and generate PDF/CSV exports for your business records.</p>
      </div>
    </div>
  );
};

export default SalesReports;



