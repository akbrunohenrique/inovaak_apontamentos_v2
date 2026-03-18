import React from 'react';
import { Trash2 } from 'lucide-react';
import { Atado } from '../../../types';

interface AtadoRowProps {
    index: number;
    atado: Atado;
    linkedOps: string[];
    availableSizes: string[];
    onUpdate: (id: string, field: keyof Atado, value: any) => void;
    onRemove: (id: string) => void;
}

export const AtadoRow: React.FC<AtadoRowProps> = ({ 
    index, 
    atado, 
    linkedOps, 
    availableSizes, 
    onUpdate, 
    onRemove 
}) => {
    return (
        <div className="grid grid-cols-12 gap-3 items-center bg-slate-50 dark:bg-slate-900/50 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
            <div className="col-span-1 text-center font-bold text-slate-400 text-xs">#{index + 1}</div>
            
            <div className="col-span-3">
                <select 
                    value={atado.opNumber}
                    onChange={(e) => onUpdate(atado.id, 'opNumber', e.target.value)}
                    className="w-full bg-white dark:bg-slate-950 text-slate-800 dark:text-white px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                >
                    {linkedOps.map(op => <option key={op} value={op}>{op}</option>)}
                </select>
            </div>

            <div className="col-span-3">
                <input 
                    type="text"
                    value={atado.layoutNumber || ''}
                    onChange={(e) => onUpdate(atado.id, 'layoutNumber', e.target.value)}
                    className="w-full bg-white dark:bg-slate-950 text-slate-800 dark:text-white px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                    placeholder="Ref Layout"
                />
            </div>

            <div className="col-span-2">
                <select 
                    value={atado.size}
                    onChange={(e) => onUpdate(atado.id, 'size', e.target.value)}
                    className="w-full bg-white dark:bg-slate-950 text-slate-800 dark:text-white px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                >
                    {availableSizes.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>
            <div className="col-span-2">
                <input 
                    type="number"
                    value={atado.quantity || ''}
                    onChange={(e) => onUpdate(atado.id, 'quantity', parseInt(e.target.value) || 0)}
                    className="w-full bg-white dark:bg-slate-950 text-slate-800 dark:text-white px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                    placeholder="Qtd (pçs)"
                />
            </div>
            <div className="col-span-1 flex justify-center">
                <button 
                    onClick={() => onRemove(atado.id)} 
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                    <Trash2 size={16} />
                </button>
            </div>
        </div>
    );
};
