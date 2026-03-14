import React from 'react';

const Button = ({ variant = 'primary', children, disabled, className = '', ...props }) => {
  const variants = {
    primary: 'bg-primary hover:bg-primary/90 text-white shadow-sm shadow-primary/20',
    secondary: 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100',
    ghost: 'bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400',
    outline: 'bg-transparent border-2 border-slate-200 dark:border-slate-700 hover:border-primary text-slate-600 dark:text-slate-300',
    danger: 'bg-red-500 hover:bg-red-600 text-white shadow-sm shadow-red-500/20'
  };

  const baseStyles = 'py-2 px-4 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 active:scale-[0.98]';
  const disabledStyles = 'cursor-not-allowed opacity-50';

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${disabled ? disabledStyles : ''} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
