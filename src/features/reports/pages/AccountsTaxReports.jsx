import { useNavigate } from 'react-router-dom';
import ExportOptions from '../../../components/ui/ExportOptions';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';

const AccountsTaxReports = () => {
  const navigate = useNavigate();
  const reports = [
    { title: 'GSTR-1 Report', desc: 'Outward supplies for GST compliance', id: 'GSTR1', path: '/reports/accounts-tax/gstr-1' },
    { title: 'GSTR-3B Summary', desc: 'Monthly summary for GST returns', id: 'GSTR3B', path: '/reports/accounts-tax/gstr-3b' },
    { title: 'Profit & Loss', desc: 'Statement of income and expenses', id: 'P_L', path: '/reports/accounts-tax/p-l' },
    { title: 'Balance Sheet', desc: 'Asset and liability statement', id: 'BAL_SHEET', path: '/reports/accounts-tax/balance-sheet' },
    { title: 'Cash Flow', desc: 'Inflow and outflow of cash/bank', id: 'C_FLOW', path: '/reports/accounts-tax/cash-flow' },
    { title: 'Day Book', desc: 'Daily accounting transaction log', id: 'DAY_BOOK', path: '/reports/accounts-tax/day-book' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Accounts & Tax</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Compliance and financial health statements.</p>
        </div>
        <ExportOptions onExport={() => alert('Exporting tax reports...')} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report) => (
          <Card key={report.id} className="p-6 hover:shadow-lg transition-all border-slate-200 dark:border-slate-800 group border-l-4 border-l-emerald-500">
            <div className="flex justify-between items-start mb-4">
              <div className="size-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined font-bold">account_balance_wallet</span>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => report.path ? navigate(report.path) : alert(`Opening ${report.title}`)}
              >
                Generate
              </Button>
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{report.title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{report.desc}</p>
          </Card>
        ))}
      </div>

      <div className="p-6 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl border-dashed flex items-center justify-center min-h-[200px]">
        <div className="text-center grayscale opacity-50">
          <span className="material-symbols-outlined text-4xl mb-2">description</span>
          <p className="text-sm">Financial reports involve heavy computation. Please select a specific report and date range.</p>
        </div>
      </div>
    </div>
  );
};

export default AccountsTaxReports;



