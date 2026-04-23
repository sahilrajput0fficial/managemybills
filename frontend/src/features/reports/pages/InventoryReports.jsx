import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import ExportOptions from '../../../components/ui/ExportOptions';

const InventoryReports = () => {
  const navigate = useNavigate();
  const reports = [
    { title: 'Stock Summary', desc: 'Current quantity and value by item', id: 'STOCK_SUM', path: '/reports/inventory/stock-summary' },
    { title: 'Low Stock Report', desc: 'Items below reorder point', id: 'LOW_STOCK', path: '/reports/inventory/low-stock' },
    { title: 'Item-wise Stock', desc: 'Detailed movement history for each SKU', id: 'ITEM_DET', path: '/reports/inventory/item-wise' },
    { title: 'Stock Valuation', desc: 'Inventory asset value matching Balance Sheet', id: 'VALUATION', path: '/reports/inventory/valuation' },
    { title: 'Stock Aging', desc: 'Identification of slow-moving and dead stock', id: 'AGING', path: '/reports/inventory/aging' },
    { title: 'Godown-wise Stock', desc: 'Multi-location distribution breakdown', id: 'GODOWN', path: '/reports/inventory/godown-wise' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Inventory Reports</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Real-time tracking of stock movements and levels.</p>
        </div>
        <ExportOptions onExport={() => alert('Exporting inventory data...')} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report) => (
          <Card key={report.id} className="p-6 hover:shadow-lg transition-all border-slate-200 dark:border-slate-800 group">
            <div className="flex justify-between items-start mb-4">
              <div className="size-12 rounded-xl bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined font-bold">inventory</span>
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

export default InventoryReports;



