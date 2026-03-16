import React, { useRef, useState } from 'react';

const FileUpload = ({ label, onChange, accept = "image/*,application/pdf", description = "Upload Bill or Receipt (PNG, JPG, PDF up to 5MB)" }) => {
  const fileInputRef = useRef(null);
  const [fileName, setFileName] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFileName(file.name);
      if (onChange) onChange(file);
    }
  };

  const triggerUpload = () => {
    fileInputRef.current.click();
  };

  const removeFile = (e) => {
    e.stopPropagation();
    setFileName('');
    fileInputRef.current.value = '';
    if (onChange) onChange(null);
  };

  return (
    <div className="space-y-1.5 w-full">
      {label && <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>}
      <div 
        onClick={triggerUpload}
        className={`relative group cursor-pointer border-2 border-dashed rounded-xl p-4 transition-all duration-300 ${
          fileName 
            ? 'border-emerald-500/50 bg-emerald-50/30 dark:bg-emerald-950/20' 
            : 'border-slate-200 dark:border-slate-800 hover:border-primary/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-400 dark:text-slate-500'
        }`}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept={accept} 
          onChange={handleFileChange} 
        />
        
        <div className="flex items-center gap-3">
          <div className={`size-10 rounded-lg flex items-center justify-center transition-colors ${
            fileName 
              ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400' 
              : 'bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:text-primary transition-all duration-300'
          }`}>
            <span className="material-symbols-outlined">
              {fileName ? 'check_circle' : 'cloud_upload'}
            </span>
          </div>
          
          <div className="flex-1 min-w-0">
            <p className={`text-[10px] font-black uppercase tracking-widest truncate ${
              fileName ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-900 dark:text-white'
            }`}>
              {fileName || 'Click to Upload'}
            </p>
            <p className="text-[10px] text-slate-400 font-medium truncate">
              {fileName ? 'File selected successfully' : description}
            </p>
          </div>

          {fileName && (
            <button 
              onClick={removeFile}
              className="size-7 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:border-rose-200 dark:hover:border-rose-900 transition-all shadow-sm"
            >
              <span className="material-symbols-outlined text-sm">close</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
