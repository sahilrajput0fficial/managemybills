const ExportOptions = ({ onExport, className = "", disabled = false, title = "" }) => {
  const handleExport = (type) => {
    if (!disabled && onExport) onExport(type);
  };

  return (
    <div 
      className={`flex bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-1 shadow-sm transition-all duration-300 ${disabled ? 'opacity-50 cursor-not-allowed grayscale' : ''} ${className}`}
      title={disabled ? "This feature requires a Professional subscription" : title}
    >
      <button
        onClick={() => handleExport('csv')}
        disabled={disabled}
        className={`px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-primary transition-colors flex items-center gap-2 outline-none ${disabled ? 'cursor-not-allowed' : ''}`}
        title="Export CSV"
      >
        <span className="material-symbols-outlined text-lg font-bold">csv</span>
        CSV
      </button>
      <div className="w-px h-4 bg-slate-200 dark:bg-slate-700 self-center mx-1"></div>
      <button
        onClick={() => handleExport('pdf')}
        disabled={disabled}
        className={`px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-primary transition-colors flex items-center gap-2 outline-none ${disabled ? 'cursor-not-allowed' : ''}`}
        title="Download PDF"
      >
        <span className="material-symbols-outlined text-lg font-bold">picture_as_pdf</span>
        PDF
      </button>
    </div>
  );
};

export default ExportOptions;
