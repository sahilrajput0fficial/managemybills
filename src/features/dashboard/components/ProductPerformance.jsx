import React from 'react';

const ProductPerformance = ({ products = [], loading }) => {
  const displayProducts = products.length > 0 ? products : [
    { name: 'Loading...', value: '₹0', percentage: 10 },
    { name: 'Loading...', value: '₹0', percentage: 10 },
    { name: 'Loading...', value: '₹0', percentage: 10 },
    { name: 'Loading...', value: '₹0', percentage: 10 },
  ];

  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm h-full min-h-[300px]">
      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-6">Top performing Products</h4>
      <div className="space-y-5">
        {(loading ? displayProducts : products).map((product, index) => (
          <div key={`${product.name}-${index}`} className="space-y-2">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <span className="truncate pr-4">{product.name}</span>
              <span className="text-slate-900 dark:text-slate-300 flex-shrink-0">
                ₹{parseFloat(product.value || 0).toLocaleString()}
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-50 dark:bg-slate-900/50 rounded-full overflow-hidden">
              <div 
                className={`h-full bg-primary rounded-full transition-all duration-1000 ${loading ? 'animate-pulse opacity-20' : ''}`} 
                style={{ width: `${product.percentage}%` }}
              ></div>
            </div>
          </div>
        ))}

        {!loading && products.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 opacity-40">
            <span className="material-symbols-outlined text-3xl mb-2">monitoring</span>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">No sales data yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductPerformance;



