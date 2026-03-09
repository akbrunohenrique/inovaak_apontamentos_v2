import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

interface ComboboxInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
    label: string;
    options: string[];
    error?: string;
    value: string;
    onChange: (value: string) => void;
}

export const ComboboxInput: React.FC<ComboboxInputProps> = ({
    label,
    options,
    error,
    value,
    onChange,
    id,
    className = '',
    ...props
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredOptions = value.trim()
        ? options.filter(opt => opt.toLowerCase().includes(value.toLowerCase()))
        : options;

    const containerClasses = className.split(' ').filter(c => c.startsWith('mb-')).length > 0
        ? className
        : `mb-4 ${className}`;

    return (
        <div className={containerClasses} ref={containerRef}>
            <label htmlFor={id} className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">
                {label}
            </label>
            <div className="relative">
                <input
                    id={id}
                    value={value}
                    onChange={(e) => {
                        onChange(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    className={`block w-full rounded-xl border-2 bg-slate-100 dark:bg-slate-900 p-3 pr-10 text-slate-800 dark:text-white focus:bg-slate-200 dark:focus:bg-slate-800 placeholder-slate-400 dark:placeholder-slate-600 dark:placeholder-slate-500 transition-all duration-200
          ${error
                            ? 'border-red-500 focus:border-red-400 focus:ring-red-400'
                            : 'border-slate-200 dark:border-slate-800 focus:border-brand-500 focus:ring-brand-500 hover:border-slate-300 dark:hover:border-slate-700'
                        }
          `}
                    {...props}
                />
                <div
                    className="absolute inset-y-0 right-0 flex items-center pr-3 cursor-pointer text-slate-500 dark:text-slate-400 hover:text-white"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <ChevronDown size={18} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                </div>

                {isOpen && filteredOptions.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-slate-200 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 rounded-xl shadow-lg max-h-60 overflow-auto">
                        {filteredOptions.map((opt, index) => (
                            <div
                                key={index}
                                className="px-4 py-3 text-white hover:bg-brand-500 hover:text-white cursor-pointer transition-colors"
                                onClick={() => {
                                    onChange(opt);
                                    setIsOpen(false);
                                }}
                            >
                                {opt}
                            </div>
                        ))}
                    </div>
                )}
            </div>
            {error && <p className="mt-1 text-xs font-bold text-red-400 ml-1">{error}</p>}
        </div>
    );
};
