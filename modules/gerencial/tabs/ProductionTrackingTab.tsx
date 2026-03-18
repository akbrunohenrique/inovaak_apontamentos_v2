import React from 'react';
import { Activity, Clock, User, Scissors, Layers, Package, AlertTriangle, Split } from 'lucide-react';
import { OPCategory } from '../../../types';

// Mock de OPs em Produção
const RUNNING_OPS = [
  { 
    id: 'op1', 
    numero: 'OP-2024-001', 
    setor: 'CORTE', 
    operador: 'Lucas', 
    inicio: Date.now() - 3600000, 
    status: 'EM_ANDAMENTO',
    categoria: OPCategory.PADRAO,
    progresso: 65
  },
  { 
    id: 'op2', 
    numero: 'OP-2024-002', 
    setor: 'SERIGRAFIA', 
    operador: 'Richard', 
    inicio: Date.now() - 1800000, 
    status: 'PAUSADO',
    categoria: OPCategory.REPOSICAO,
    progresso: 30
  },
  { 
    id: 'op3', 
    numero: 'OP-2024-003', 
    setor: 'CORTE', 
    operador: 'Manoel', 
    inicio: Date.now() - 5400000, 
    status: 'EM_ANDAMENTO',
    categoria: OPCategory.PERDA,
    progresso: 10
  },
];

const SectorIcon = ({ sector }: { sector: string }) => {
  switch (sector) {
    case 'CORTE': return <Scissors size={18} />;
    case 'SERIGRAFIA': return <Layers size={18} />;
    default: return <Package size={18} />;
  }
};

export const ProductionTrackingTab: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Resumo de Indicadores Rápidos (Kaizen) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">OPs Ativas</p>
          <div className="flex items-end justify-between">
            <h4 className="text-3xl font-black text-slate-800 dark:text-white leading-none">12</h4>
            <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded-full">+2 hoje</span>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Reposições (WIP)</p>
          <div className="flex items-end justify-between">
            <h4 className="text-3xl font-black text-amber-500 leading-none">03</h4>
            <Activity size={24} className="text-amber-500 opacity-20" />
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Perdas Registradas</p>
          <div className="flex items-end justify-between">
            <h4 className="text-3xl font-black text-red-500 leading-none">01</h4>
            <AlertTriangle size={24} className="text-red-500 opacity-20" />
          </div>
        </div>
      </div>

      {/* Painel Andon */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {RUNNING_OPS.map((op) => (
          <div 
            key={op.id}
            className={`relative bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border-2 transition-all duration-300 ${
              op.categoria === OPCategory.PERDA ? 'border-red-500/50 shadow-lg shadow-red-500/5' :
              op.categoria === OPCategory.REPOSICAO ? 'border-amber-500/50 shadow-lg shadow-amber-500/5' :
              'border-slate-200 dark:border-slate-800 hover:border-brand-500/50'
            }`}
          >
            {/* Tag de Categoria */}
            <div className={`absolute top-6 right-6 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
              op.categoria === OPCategory.PERDA ? 'bg-red-900 text-red-100 border-red-500' :
              op.categoria === OPCategory.REPOSICAO ? 'bg-amber-900 text-amber-100 border-amber-500' :
              'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
            }`}>
              {op.categoria}
            </div>

            <div className="flex items-start gap-4">
              <div className={`h-14 w-14 rounded-2xl flex items-center justify-center text-white shadow-lg ${
                op.status === 'PAUSADO' ? 'bg-slate-400 dark:bg-slate-700 animate-pulse' : 'bg-brand-500 shadow-brand-500/20'
              }`}>
                <SectorIcon sector={op.setor} />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight uppercase">{op.numero}</h3>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <User size={14} className="text-brand-500" />
                    <span className="text-[10px] font-black uppercase tracking-tighter">{op.operador}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Clock size={14} className="text-brand-500" />
                    <span className="text-[10px] font-black uppercase tracking-tighter">1h 12m</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-2">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fluxo do Processo</span>
                <span className="text-xl font-black text-brand-500 leading-none">{op.progresso}%</span>
              </div>
              <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex items-center px-0.5">
                <div 
                  className={`h-2 rounded-full transition-all duration-1000 ${
                    op.categoria === OPCategory.PERDA ? 'bg-red-500' :
                    op.categoria === OPCategory.REPOSICAO ? 'bg-amber-500' :
                    'bg-brand-500 shadow-[0_0_8px_rgba(234,179,8,0.5)]'
                  }`}
                  style={{ width: `${op.progresso}%` }}
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
              <div className="flex gap-2">
                <button 
                   className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-700 transition-all font-montserrat"
                   title="Dividir Ordem"
                >
                  <Split size={14} className="text-brand-500" />
                  Split
                </button>
              </div>
              <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase border ${
                op.status === 'EM_ANDAMENTO' ? 'text-emerald-500 border-emerald-500/20' : 'text-slate-500 border-slate-500/20'
              }`}>
                <div className={`h-1.5 w-1.5 rounded-full ${op.status === 'EM_ANDAMENTO' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`} />
                {op.status.replace('_', ' ')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
