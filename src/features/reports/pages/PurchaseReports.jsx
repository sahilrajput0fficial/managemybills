import { useNavigate } from 'react-router-dom';
import ExportOptions from '../../../components/ui/ExportOptions';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';

const PurchaseReports = () => {
  const navigate = useNavigate();
  const reports = [
    { title: 'Purchase Summary', desc: 'Detailed overview of inward supplies', id: 'PURCH_SUM', path: '/reports/purchase/summary' },
    { title: 'Item-wise Purchase', desc: 'Stock replenishment analysis by item', id: 'ITEM_PURCH', path: '/reports/purchase/item-wise' },
    { title: 'Vendor-wise Purchase', desc: 'Total procurement value by vendor', id: 'VEND_PURCH', path: '/reports/purchase/vendor-wise' },
    { title: 'Purchase Return Report', desc: 'Analysis of debit notes and stock returns', id: 'PURCH_RET', path: '/reports/purchase/returns' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Purchase Reports</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track procurement patterns and vendor performance.</p>
        </div>
        <ExportOptions onExport={() => alert('Exporting purchase reports...')} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report) => (
          <Card key={report.id} className="p-6 hover:shadow-lg transition-all border-slate-200 dark:border-slate-800 group">
            <div className="flex justify-between items-start mb-4">
              <div className="size-12 rounded-xl bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center text-orange-600 dark:text-orange-400 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined font-bold">monitoring</span>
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
        <span className="material-symbols-outlined text-6xl text-slate-200 dark:text-slate-800 mb-4 scale-150">inventory_2</span>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Detailed Purchase Analytics</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-md">Generate comprehensive procurement reports. Detailed data grids and trend visualizations will appear here when a report is selected.</p>
      </div>
    </div>
  );
};

export default PurchaseReports;



