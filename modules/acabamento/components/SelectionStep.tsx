import React from 'react';
import { Layers, Check, Factory } from 'lucide-react';
import { ProductionContext } from '../../../types';
import { MachineInfo, ApplicationInfo } from '../../../services/configService';
import { EXECUTION_GROUPS } from '../constants';

interface SelectionStepProps {
  activeGroupId: string | null;
  context: ProductionContext;
  applicationsData: ApplicationInfo[];
  machinesData: MachineInfo[];
  onSelectApplication: (type: string) => void;
  onSelectMachine: (m: string) => void;
}

export const SelectionStep: React.FC<SelectionStepProps> = ({
  activeGroupId,
  context,
  applicationsData,
  machinesData,
  onSelectApplication,
  onSelectMachine
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6 md:space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-300 ease-out">
      <div className="flex items-center gap-2 mb-4 pl-16 md:pl-0">
        <span className="text-base font-bold text-slate-400 uppercase tracking-widest">
          {EXECUTION_GROUPS.find(g => g.id === activeGroupId)?.label}
        </span>
      </div>

      <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 p-8 rounded-[2.5rem] shadow-xl border border-gray-100 dark:border-slate-700">
        <div className="flex justify-between items-center mb-6 md:mb-10">
          <h2 className="text-2xl md:text-3xl font-black text-gray-800 dark:text-white flex items-center gap-4">
            <Layers className="text-brand-600 dark:text-brand-400 h-8 w-8" /> 1. Operação (Selecione Uma)
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {applicationsData.map(app => {
            const isSelected = context.applications.includes(app.name);
            return (
              <button
                key={app.id}
                onClick={() => onSelectApplication(app.name)}
                className={`relative p-6 md:p-8 rounded-3xl border-4 font-bold transition-all flex flex-col items-center gap-3 ${isSelected
                  ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300 shadow-lg transform scale-105'
                  : 'border-gray-100 bg-gray-50 text-gray-500 hover:bg-white dark:hover:bg-slate-900 hover:border-gray-200 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-400 dark:hover:bg-slate-600'
                  }`}
              >
                {isSelected && (
                  <div className="absolute top-3 right-3 bg-brand-500 text-white rounded-full p-1">
                    <Check size={16} />
                  </div>
                )}
                <span className="text-3xl md:text-4xl">
                  {app.name.toLowerCase().includes('revisão') ? '🔍' :
                    app.name.toLowerCase().includes('botão') ? '🔘' :
                      app.name.toLowerCase().includes('etiqueta') ? '🏷️' : '⚙️'}
                </span>
                <span className="text-lg md:text-xl">{app.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={`bg-white dark:bg-slate-950 dark:bg-slate-800 p-8 rounded-[2.5rem] shadow-xl border border-gray-100 dark:border-slate-700 transition-all duration-300 ${context.applications.length === 0 ? 'opacity-50 grayscale pointer-events-none' : 'opacity-100'}`}>
        <h2 className="text-2xl md:text-3xl font-black text-gray-800 dark:text-white mb-6 md:mb-10 flex items-center gap-4">
          <Factory className="text-brand-600 dark:text-brand-400 h-8 w-8" /> 2. Máquina
        </h2>
        {context.applications.length === 0 && (
          <p className="text-base text-gray-400 mb-4 animate-pulse">Selecione uma operação acima para habilitar as máquinas.</p>
        )}
        <div className="grid grid-cols-3 md:grid-cols-5 gap-4 md:gap-6">
          {machinesData.filter(m => m.sector === 'ACABAMENTO').map(m => (
            <button
              key={m.id}
              onClick={() => onSelectMachine(m.name)}
              className={`p-6 md:p-8 rounded-3xl border-4 font-black text-2xl md:text-3xl transition-all ${context.machine === m.name
                ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300 shadow-md scale-105'
                : 'border-gray-100 bg-gray-50 text-gray-500 hover:bg-white dark:hover:bg-slate-900 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-400 dark:hover:bg-slate-600'
                }`}
            >
              {m.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};