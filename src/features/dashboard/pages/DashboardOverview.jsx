import React, { useEffect, useState } from 'react';
import Card from '../../../components/ui/Card';
import AnalyticsChart from '../../../features/dashboard/components/AnalyticsChart';
import ProductPerformance from '../../../features/dashboard/components/ProductPerformance';
import OperationalAlerts from '../../../features/dashboard/components/OperationalAlerts';
import { useSelector, useDispatch } from 'react-redux';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import { fetchCustomers } from '../../../store/slices/customerSlice';
import { fetchSuppliers } from '../../../store/slices/supplierSlice';

const DashboardOverview = () => {
  const dispatch = useDispatch();
  const activeCompany = useSelector(selectActiveCompany);
  

  useEffect(() => {
    if (activeCompany?.id || activeCompany?._id) {
      dispatch(fetchCustomers({ page: 1, limit: 1 ,companyId:activeCompany?.id,force:true}));
      dispatch(fetchSuppliers({ page: 1, limit: 1,companyId:activeCompany?.id,force:true}));
    }
  }, [dispatch, activeCompany]);
  
  const totalCustomers = useSelector(state => state.customer.totalItems);
  const totalSuppliers = useSelector(state => state.supplier.totalItems);

  console.log('Total Customers:', totalCustomers);
  console.log('Total Suppliers:', totalSuppliers);
  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Business Overview</h2>
          <p className="text-xs text-slate-500 mt-0.5">Real-time performance and operational insights.</p>
        </div>

        <div className="flex flex-wrap items-center bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <button className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-primary text-white shadow-sm shadow-primary/20 transition-all">
            This Month
          </button>
          <button className="px-3.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
            Last Month
          </button>
          <button className="px-3.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
            This Year
          </button>
          <div className="h-5 w-[1px] bg-slate-200 dark:bg-slate-700 mx-1.5"></div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <span className="material-symbols-outlined text-sm text-slate-400">calendar_today</span>
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-tight">Oct 01 - Oct 31, 2023</span>
            <span className="material-symbols-outlined text-sm text-slate-400">expand_more</span>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          title="Total Sales"
          value="$45,230.00"
          trend="up"
          trendValue="12.5%"
          icon="payments"
          iconColor="primary"
        />
        <Card
          title="Total Purchases"
          value="$32,100.00"
          trend="down"
          trendValue="4.2%"
          icon="shopping_cart"
          iconColor="rose"
        />
        <Card
          title="Receivables"
          value="$12,450.00"
          trend="up"
          trendValue="2.1%"
          icon="trending_up"
          iconColor="emerald"
        />
        <Card
          title="Payables"
          value="$8,900.00"
          trend="down"
          trendValue="1.5%"
          icon="trending_down"
          iconColor="rose"
        />
        <Card
          title="Inventory Value"
          value="$215,800.00"
          trend="up"
          trendValue="5.3%"
          icon="inventory_2"
          iconColor="amber"
        />
        <Card
          title="Average Order"
          value="$1,248.00"
          trend="up"
          trendValue="8%"
          icon="receipt_long"
          iconColor="blue"
        />
        <Card
          title="Total Customers"
          value={totalCustomers}
          trend="up"
          trendValue="18%"
          icon="group"
          iconColor="primary"
        />
        <Card
          title="Total Suppliers"
          value={totalSuppliers}
          trend="up"
          trendValue="0%"
          icon="local_shipping"
          iconColor="slate"
        />
      </div>

      {/* Charts and Lists Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-4">
        <div className="lg:col-span-6">
          <AnalyticsChart />
        </div>
        <div className="lg:col-span-4">
          <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col gap-4 h-full relative overflow-hidden group">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">Revenue Sync</h4>
            <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/30 dark:bg-slate-900/10 min-h-[160px]">
              <div className="flex flex-col items-center gap-3">
                <div className="size-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center animate-pulse">
                  <span className="material-symbols-outlined text-slate-400">sync</span>
                </div>
                <div className="space-y-1 text-center">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Revenue Analysis</p>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Syncing data...</p>
                </div>
              </div>
              <div className="absolute inset-x-0 bottom-0 h-1 bg-primary/20">
                <div className="h-full bg-primary w-2/3 animate-progress origin-left"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Performance and Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pb-4">
        <ProductPerformance />
        <OperationalAlerts />
      </div>
    </div>
  );
};

export default DashboardOverview;



