import React from 'react';

export const Table = ({ children, className = '', ...props }) => {
  return (
    <div className={`overflow-x-auto bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 ${className}`}>
      <table className="w-full text-left border-collapse" {...props}>
        {children}
      </table>
    </div>
  );
};

export const THead = ({ children, ...props }) => {
  return (
    <thead {...props}>
      {children}
    </thead>
  );
};

export const TBody = ({ children, ...props }) => {
  return (
    <tbody className="divide-y divide-slate-100 dark:divide-slate-800" {...props}>
      {children}
    </tbody>
  );
};

export const TH = ({ children, className = '', ...props }) => {
  return (
    <th className={`px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ${className}`} {...props}>
      {children}
    </th>
  );
};

export const TD = ({ children, className = '', ...props }) => {
  return (
    <td className={`px-6 py-4 text-sm ${className}`} {...props}>
      {children}
    </td>
  );
};

export const TR = ({ children, className = '', ...props }) => {
  return (
    <tr className={`hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${className}`} {...props}>
      {children}
    </tr>
  );
};
