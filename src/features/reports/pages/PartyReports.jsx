import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import ExportOptions from '../../../components/ui/ExportOptions';

const PartyReports = () => {
  const navigate = useNavigate();
  const reports = [
    { title: 'Party Statement', desc: 'Complete transaction ledger for a party', id: 'PARTY_STMT', path: '/reports/party/statement' },
    { title: 'Party Wise Outstanding', desc: 'Receivables and payables summary', id: 'PARTY_OUT', path: '/reports/party/outstanding' },
    { title: 'Party Wise Profitability', desc: 'Net profit contribution by each party', id: 'PARTY_PROF', path: '/reports/party/profitability' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Party Reports</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage receivables, payables and relationship insights.</p>
        </div>
        <ExportOptions onExport={() => alert('Exporting party reports...')} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report) => (
          <Card key={report.id} className="p-6 hover:shadow-lg transition-all border-slate-200 dark:border-slate-800 group">
            <div className="flex justify-between items-start mb-4">
              <div className="size-12 rounded-xl bg-violet-100 dark:bg-violet-900/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined font-bold">groups</span>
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
    </div>
  );
};

export default PartyReports;



