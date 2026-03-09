import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: { value: string; label: string }[];
  error?: string;
  placeholder?: string;
}

export const Select: React.FC<SelectProps> = ({ label, options, error, placeholder, id, className = '', ...props }) => {
  const containerClasses = className.split(' ').filter(c => c.startsWith('mb-')).length > 0
    ? className
    : `mb-4 ${className}`;

  return (
    <div className={containerClasses}>
      <label htmlFor={id} className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className={`block w-full rounded-xl border-2 bg-slate-100 dark:bg-slate-900 p-3 text-slate-800 dark:text-white focus:bg-slate-200 dark:focus:bg-slate-800 transition-all duration-200 appearance-none
            ${error
              ? 'border-red-500 focus:border-red-400 focus:ring-red-400'
              : 'border-slate-200 dark:border-slate-800 focus:border-brand-500 focus:ring-brand-500 hover:border-slate-300 dark:hover:border-slate-700'
            }
            `}
          {...props}
        >
          <option value="" disabled className="bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400">{placeholder || 'Selecione...'}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-white py-2">
              {opt.label}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 dark:text-slate-400">
          <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
        </div>
      </div>
      {error && <p className="mt-1 text-xs font-bold text-red-400 ml-1">{error}</p>}
    </div>
  );
};