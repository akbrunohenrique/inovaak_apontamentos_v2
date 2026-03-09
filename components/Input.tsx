import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ label, error, icon, id, className = '', ...props }) => {
  const containerClasses = className.split(' ').filter(c => c.startsWith('mb-')).length > 0 
    ? className 
    : `mb-4 ${className}`;

  return (
    <div className={containerClasses}>
      <label htmlFor={id} className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400">
            {icon}
          </div>
        )}
        <input
          id={id}
          className={`block w-full rounded-xl border-2 bg-slate-100 dark:bg-slate-900 p-3 text-slate-800 dark:text-white focus:bg-slate-200 dark:focus:bg-slate-800 placeholder-slate-400 dark:placeholder-slate-600 dark:placeholder-slate-500 transition-all duration-200 ${icon ? 'pl-10' : ''}
          ${error 
            ? 'border-red-500 focus:border-red-400 focus:ring-red-400' 
            : 'border-slate-200 dark:border-slate-800 focus:border-brand-500 focus:ring-brand-500 hover:border-slate-300 dark:hover:border-slate-700'
          }
          `}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs font-bold text-red-400 ml-1">{error}</p>}
    </div>
  );
};