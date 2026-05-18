import React, { useEffect, useState } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import AnalyticsChart from '../components/AnalyticsChart';
import ProductPerformance from '../components/ProductPerformance';
import OperationalAlerts from '../components/OperationalAlerts';
import FinancialSummary from '../components/FinancialSummary';
import AgingAnalysisChart from '../components/AgingAnalysisChart';
import { useSelector, useDispatch } from 'react-redux';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import { fetchDashboardData } from '../services/dashboardService';

import SetupChecklist from '../components/SetupChecklist';

const DashboardOverview = () => {
  

  const navigate = useNavigate();
  const activeCompany = useSelector(selectActiveCompany);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterRange, setFilterRange] = useState('this_month'); // Default range

  const getDatesForRange = (range) => {
    const now = new Date();
    let start = new Date();
    let end = new Date();

    switch (range) {
      case 'this_month':
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'last_month':
        start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        end = new Date(now.getFullYear(), now.getMonth(), 0);
        break;
      case 'this_year':
        start = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        start = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    return {
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0]
    };
  };

  useEffect(() => {
    const getDashboardData = async () => {
      const companyId = activeCompany?.id || activeCompany?._id;
      // Skip fetch if no company or if still on the 'default' fallback (not a real UUID yet)
      if (!companyId || companyId === 'default') return;

      setLoading(true);
      try {
        const params = getDatesForRange(filterRange);
        const data = await fetchDashboardData(params);
        setDashboardData(data);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    getDashboardData();
  }, [activeCompany, filterRange]);


  const stats = dashboardData?.kpis || {};
  const { lowStock, overdue, lowStockCount, overdueCount } = dashboardData?.alerts || {};

  const currentRangeDates = getDatesForRange(filterRange);
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Business Overview</h2>
          <p className="text-xs text-slate-500 mt-0.5">Real-time performance and operational insights.</p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm w-full sm:w-auto">
            <button
              onClick={() => setFilterRange('this_month')}
              className={`flex-1 sm:flex-none text-center px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${filterRange === 'this_month' ? 'bg-primary text-white shadow-sm shadow-primary/20' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
            >
              This Month
            </button>
            <button
              onClick={() => setFilterRange('last_month')}
              className={`flex-1 sm:flex-none text-center px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${filterRange === 'last_month' ? 'bg-primary text-white shadow-sm shadow-primary/20' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
            >
              Last Month
            </button>
            <button
              onClick={() => setFilterRange('this_year')}
              className={`flex-1 sm:flex-none text-center px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${filterRange === 'this_year' ? 'bg-primary text-white shadow-sm shadow-primary/20' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
            >
              This Year
            </button>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm w-full sm:w-auto justify-center sm:justify-start">
            <span className="material-symbols-outlined text-sm text-slate-400">calendar_today</span>
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-tight">
              {formatDate(currentRangeDates.startDate)} - {formatDate(currentRangeDates.endDate)}
            </span>
          </div>
        </div>
      </div>

      {/* Setup Checklist */}
      <SetupChecklist />

      {/* Empty State Banner */}
      {!loading && (stats.total_sales === 0 || !stats.total_sales) && (

        <div className="relative overflow-hidden bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/5 rounded-full -ml-24 -mb-24 blur-3xl"></div>
          
          <div className="relative flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tight mb-2">Welcome to your workspace!</h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-lg leading-relaxed">Your dashboard looks a bit quiet. Start by creating your first invoice or adding items to your inventory to see real-time analytics and insights.</p>
              
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-8">
                <button 
                  onClick={() => navigate('/sales/invoices')}
                  className="px-6 py-3 bg-primary text-white font-black uppercase tracking-widest text-[10px] rounded-xl shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm font-black">add_circle</span>
                  Create First Invoice
                </button>
                <button 
                  onClick={() => navigate('/inventory/items')}
                  className="px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm font-black">inventory_2</span>
                  Add Products
                </button>
              </div>
            </div>
            
            <div className="hidden lg:flex size-48 items-center justify-center bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-700 p-8 shadow-inner">
              <div className="relative">
                <span className="material-symbols-outlined text-7xl text-slate-200 dark:text-slate-700">rocket_launch</span>
                <div className="absolute -top-2 -right-2 size-6 bg-primary rounded-full animate-bounce shadow-lg shadow-primary/40"></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          title="Total Sales"
          value={`₹${parseFloat(stats.total_sales || 0).toLocaleString()}`}
          trend="up"
          trendValue="Live"
          icon="payments"
          iconColor="primary"
          loading={loading}
        />
        <Card
          title="Gross Profit"
          value={`₹${parseFloat(stats.gross_profit || 0).toLocaleString()}`}
          trend={stats.gross_profit >= 0 ? 'up' : 'down'}
          trendValue="Net"
          icon="account_balance"
          iconColor="emerald"
          loading={loading}
        />
        <Card
          title="Tax Collected"
          value={`₹${parseFloat(stats.tax_collected || 0).toLocaleString()}`}
          trend="up"
          trendValue="GST"
          icon="gavel"
          iconColor="amber"
          loading={loading}
        />
        <Card
          title="Collectable"
          value={`₹${parseFloat(stats.receivables || 0).toLocaleString()}`}
          trend="down"
          trendValue="Aging"
          icon="hourglass_empty"
          iconColor="rose"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          title="Purchases"
          value={`₹${parseFloat(stats.total_purchases || 0).toLocaleString()}`}
          icon="shopping_basket"
          iconColor="slate"
          loading={loading}
        />
        <Card
          title="Tax Paid (ITC)"
          value={`₹${parseFloat(stats.tax_paid || 0).toLocaleString()}`}
          icon="receipt"
          iconColor="emerald"
          loading={loading}
        />
        <Card
          title="Inventory Val"
          value={`₹${parseFloat(stats.inventory_value || 0).toLocaleString()}`}
          icon="inventory_2"
          iconColor="blue"
          loading={loading}
        />
        <Card
          title="Avg Order"
          value={`₹${parseFloat(stats.average_order || 0).toLocaleString()}`}
          icon="trending_up"
          iconColor="primary"
          loading={loading}
        />
      </div>

      {/* Charts and Financial Summary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8">
          <AnalyticsChart data={dashboardData?.trends} loading={loading} />
        </div>
        <div className="lg:col-span-4">
          <FinancialSummary kpis={dashboardData?.kpis} loading={loading} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4">
          <AgingAnalysisChart data={dashboardData?.aging} loading={loading} />
        </div>
        <div className="lg:col-span-8">
          <ProductPerformance products={dashboardData?.topProducts} loading={loading} />
        </div>
      </div>

      {/* Alerts and Operational Insights */}
      <div className="grid grid-cols-1 gap-4 pb-4">
        <OperationalAlerts
          lowStockItems={lowStock}
          overdueInvoices={overdue}
          lowStockCount={lowStockCount}
          overdueCount={overdueCount}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default DashboardOverview;



