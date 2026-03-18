import React from 'react';
import { CorteFinishedRecord, ProductionLote, CorteMachineSession } from '../../../types';
import { Package, Clock, ShieldCheck, ChevronRight, Scissors, Layers, ArrowRight } from 'lucide-react';
import { CortePlanoInfo } from '../hooks/useLotesState';

interface LotesDashboardProps {
    pendingOPs: CorteFinishedRecord[];
    lotes: ProductionLote[];
    cortePlanos: CortePlanoInfo[];
    corteSessions: Record<string, CorteMachineSession>;
    onSelectOP: (op: CorteFinishedRecord) => void;
    onRefresh: () => void;
}

const getExecStatusLabel = (status: string): { label: string; color: string } => {
    switch (status) {
        case 'PLANNED': return { label: 'Planejado', color: 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300' };
        case 'RISCO': return { label: 'Risco', color: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300' };
        case 'ENFESTO': return { label: 'Enfesto', color: 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300' };
        case 'CORTE': return { label: 'Cortando', color: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300' };
        case 'SIMPLE_CUT': return { label: 'Corte Simples', color: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300' };
        default: return { label: status, color: 'bg-slate-200 dark:bg-slate-700 text-slate-500' };
    }
};

const getPlanoStatusLabel = (session: CorteMachineSession): { label: string; color: string } => {
    if (session.executionStatus === 'FINALIZADA') return { label: 'Finalizado', color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300' };
    if (session.executionStatus === 'EM_PRODUCAO') return { label: 'Em Produção', color: 'bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300' };
    return { label: 'Planejamento', color: 'bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300' };
};

export const LotesDashboard: React.FC<LotesDashboardProps> = ({ pendingOPs, lotes, cortePlanos, corteSessions, onSelectOP, onRefresh }) => {

    // Filter only non-finalized plans
    const activeCortePlanos = cortePlanos.filter(p => {
        const session = corteSessions[p.id];
        return session && session.executionStatus !== 'FINALIZADA';
    });
    
    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl md:text-4xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
                        <Package className="text-brand-500" size={36} />
                        Hub de Lotes
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Recepção do Corte e Separação de Pedidos</p>
                </div>
                <button 
                  onClick={onRefresh}
                  className="hidden md:flex text-sm text-brand-600 dark:text-brand-400 hover:text-brand-700 bg-brand-50 dark:bg-brand-500/10 hover:bg-brand-100 dark:hover:bg-brand-500/20 px-4 py-2 rounded-xl transition-colors font-bold"
                >
                  Atualizar Dados
                </button>
            </div>

            {/* Flow Indicator */}
            <div className="hidden md:flex items-center justify-center gap-2 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                <span className="text-blue-500">Corte</span>
                <ArrowRight size={14} />
                <span className="text-amber-500">Auditoria</span>
                <ArrowRight size={14} />
                <span className="text-emerald-500">Lotes Prontos</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* ========== Coluna 1: Em Corte (Previsão) ========== */}
                <div className="bg-white dark:bg-slate-950 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2.5 bg-blue-500/10 rounded-xl">
                            <Scissors className="text-blue-500" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Em Corte</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Previsão do que está por vir ({activeCortePlanos.length})</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {activeCortePlanos.length === 0 ? (
                            <div className="text-center py-10 bg-slate-50 dark:bg-slate-900/50 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
                                <Scissors className="mx-auto mb-2 text-slate-300 dark:text-slate-600" size={32} />
                                <p className="text-slate-500 dark:text-slate-400 font-medium">Nenhum plano de corte ativo.</p>
                            </div>
                        ) : (
                            activeCortePlanos.map((plano) => {
                                const session = corteSessions[plano.id];
                                if (!session) return null;
                                const planoStatus = getPlanoStatusLabel(session);

                                return (
                                    <div 
                                        key={plano.id}
                                        className="p-4 rounded-2xl border border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 space-y-3"
                                    >
                                        {/* Header */}
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="flex gap-2 items-center mb-1">
                                                    <span className="font-bold text-slate-800 dark:text-white text-sm">{plano.id}</span>
                                                    <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold tracking-wider ${planoStatus.color}`}>
                                                        {planoStatus.label}
                                                    </span>
                                                </div>
                                                {session.data.opNumbers && session.data.opNumbers.length > 0 && (
                                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                                                        OP(s): {session.data.opNumbers.join(', ')}
                                                    </p>
                                                )}
                                                {session.data.products && session.data.products.length > 0 && (
                                                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 line-clamp-1">
                                                        {session.data.products.join(', ')}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Execuções */}
                                        {session.execucoes && session.execucoes.length > 0 && (
                                            <div className="border-t border-slate-200 dark:border-slate-700 pt-2 space-y-1.5">
                                                <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                                    Execuções ({session.execucoes.length})
                                                </p>
                                                {session.execucoes.map((exec, idx) => {
                                                    const execStatus = getExecStatusLabel(exec.status);
                                                    return (
                                                        <div key={exec.id} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50">
                                                            <div className="flex items-center gap-2">
                                                                <Layers size={12} className="text-slate-400" />
                                                                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                                                                    Exec #{idx + 1}
                                                                </span>
                                                                <span className="text-[10px] text-slate-400 dark:text-slate-500">
                                                                    {exec.type === 'SIMPLE' ? 'Simples' : 'Padrão'}
                                                                </span>
                                                            </div>
                                                            <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${execStatus.color}`}>
                                                                {execStatus.label}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {/* No executions yet */}
                                        {(!session.execucoes || session.execucoes.length === 0) && (
                                            <div className="text-xs text-slate-400 dark:text-slate-500 italic pt-1 border-t border-slate-200 dark:border-slate-700">
                                                Nenhuma execução iniciada.
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* ========== Coluna 2: Aguardando Auditoria ========== */}
                <div className="bg-white dark:bg-slate-950 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2.5 bg-amber-500/10 rounded-xl">
                            <Clock className="text-amber-500" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Aguardando Auditoria</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Pendente de separação em lotes ({pendingOPs.length})</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {pendingOPs.length === 0 ? (
                            <div className="text-center py-10 bg-slate-50 dark:bg-slate-900/50 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
                                <p className="text-slate-500 dark:text-slate-400 font-medium">Nenhum corte pendente de auditoria.</p>
                            </div>
                        ) : (
                            pendingOPs.map((record) => (
                                <div 
                                    key={record.id}
                                    onClick={() => onSelectOP(record)}
                                    className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 dark:border-slate-700 hover:border-brand-500 hover:shadow-md transition-all cursor-pointer group bg-slate-50 dark:bg-slate-900/50"
                                >
                                    <div>
                                        <div className="flex gap-2 items-center mb-1">
                                            <span className="font-bold text-slate-800 dark:text-white text-lg">OP(s): {record.opNumbers?.join(', ')}</span>
                                            <span className="text-[10px] bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded uppercase font-bold tracking-wider">Novo</span>
                                        </div>
                                        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1">{record.products?.join(', ')}</p>
                                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Corte finalizado em: {record.date}</p>
                                    </div>
                                    <ChevronRight className="text-slate-300 dark:text-slate-600 group-hover:text-brand-500 group-hover:translate-x-1 transition-all" size={24} />
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* ========== Coluna 3: Lotes Registrados ========== */}
                <div className="bg-white dark:bg-slate-950 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2.5 bg-emerald-500/10 rounded-xl">
                            <ShieldCheck className="text-emerald-500" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Lotes Registrados</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Prontos para Costura ({lotes.length})</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {lotes.length === 0 ? (
                            <div className="text-center py-10 bg-slate-50 dark:bg-slate-900/50 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
                                <p className="text-slate-500 dark:text-slate-400 font-medium">Nenhum lote registrado recentemente.</p>
                            </div>
                        ) : (
                            lotes.map((lote) => (
                                <div 
                                    key={lote.id}
                                    className="p-4 rounded-2xl border border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="font-bold text-slate-800 dark:text-white text-lg">OP(s): {lote.opNumbers?.join(', ')}</span>
                                        <span className="text-[10px] bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded uppercase font-bold tracking-wider">
                                            {lote.status.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <p className="text-sm text-slate-500 dark:text-slate-400">Lote: <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">{lote.barcode}</span></p>
                                            <p className="text-sm text-slate-500 dark:text-slate-400">{lote.atados.length} Atado(s) totalizados</p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
