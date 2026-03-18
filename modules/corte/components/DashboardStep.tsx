import React, { useState } from 'react';
import { Scissors, PlayCircle, Pause, Plus, Trash2, LayoutGrid, List, AlertTriangle, ArrowRight } from 'lucide-react';
import { CorteMachineSession, CorteReplenishmentRequest } from '../../../types';

interface DashboardStepProps {
  sessions: Record<string, CorteMachineSession>;
  planosCorte: { id: string; label: string }[];
  replenishmentRequests: CorteReplenishmentRequest[];
  onSelectGroup: (groupId: string) => void;
  onDeletePlanoCorte: (id: string) => void;
  onStartReplenishment: (req: CorteReplenishmentRequest) => void;
}

export const DashboardStep: React.FC<DashboardStepProps> = ({
  sessions,
  planosCorte,
  replenishmentRequests,
  onSelectGroup,
  onDeletePlanoCorte,
  onStartReplenishment
}) => {
  const [viewMode, setViewMode] = useState<'LIST' | 'BOARD'>('BOARD');

  return (
    <div className={`mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300 ease-out ${viewMode === 'LIST' ? 'max-w-5xl' : 'max-w-7xl'}`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 pl-16 md:pl-0">
        <div className="flex items-center gap-3">
          <div>
            <h2 className="text-4xl md:text-5xl font-black font-montserrat text-slate-800 dark:text-white tracking-tight">Corte</h2>
            <p className="text-lg text-slate-500 dark:text-slate-400 font-medium mt-1">Selecione o plano de corte</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('BOARD')}
              className={`p-2 xl:px-4 rounded-lg transition-colors flex items-center justify-center gap-2 font-bold text-sm ${viewMode === 'BOARD' ? 'bg-white dark:bg-slate-950 dark:bg-slate-700 shadow-sm text-brand-500' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
              title="Quadro"
            >
              <LayoutGrid size={20} />
              <span className="hidden xl:inline">Quadro</span>
            </button>
            <button
              onClick={() => setViewMode('LIST')}
              className={`p-2 xl:px-4 rounded-lg transition-colors flex items-center justify-center gap-2 font-bold text-sm ${viewMode === 'LIST' ? 'bg-white dark:bg-slate-950 dark:bg-slate-700 shadow-sm text-brand-500' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
              title="Lista"
            >
              <List size={20} />
              <span className="hidden xl:inline">Lista</span>
            </button>
          </div>

          <button
            onClick={() => onSelectGroup('NEW_EXECUTION')}
            className="bg-brand-500 hover:bg-brand-600 text-slate-900 dark:text-white font-black px-4 xl:px-8 py-3 xl:py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-3 group whitespace-nowrap"
          >
            <Plus className="group-hover:rotate-90 transition-transform" />
            <span className="hidden md:inline">NOVO PLANO</span>
            <span className="md:hidden">NOVO</span>
          </button>
        </div>
      </div>

      {/* Reposições Solicitadas */}
      {replenishmentRequests.filter(r => r.status !== 'COMPLETED').length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-900/10 border-2 border-amber-200 dark:border-amber-800/50 rounded-[2.5rem] p-6 md:p-8 animate-in slide-in-from-top-4 duration-500">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-xl text-amber-600 dark:text-amber-400">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-xl font-black text-amber-800 dark:text-amber-200 uppercase tracking-widest">Reposições Solicitadas</h3>
            <span className="flex-1 h-px bg-amber-200 dark:bg-amber-800/50" />
            <span className="bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 px-3 py-1 rounded-full text-sm font-black">
              {replenishmentRequests.filter(r => r.status !== 'COMPLETED').length}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {replenishmentRequests
              .filter(r => r.status !== 'COMPLETED')
              .map(req => (
                <div key={req.id} className="bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                  <div className={`absolute top-0 left-0 w-2 h-full ${req.status === 'IN_PROGRESS' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                  
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="text-[10px] font-black text-amber-600 dark:text-amber-500 uppercase tracking-widest">OP {req.opNumber}</p>
                      <h4 className="text-xl font-black text-slate-800 dark:text-white mt-1">{req.size} • {req.quantity} pçs</h4>
                    </div>
                    <span className={`text-[10px] font-black px-2 py-1 rounded-lg uppercase ${req.status === 'IN_PROGRESS' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {req.status === 'IN_PROGRESS' ? 'Em Andamento' : 'Pendente'}
                    </span>
                  </div>

                  <div className="space-y-2 mb-5">
                    {req.color && (
                        <div className="mb-2">
                           <span className="text-[10px] font-black bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-lg uppercase tracking-widest">{req.color}</span>
                        </div>
                    )}
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                      {req.part === 'COMPLETA' ? 'Peça Completa' : `Parte: ${req.part}`}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium truncate">
                      {req.productNames.join(', ')}
                    </p>
                  </div>

                  {req.status === 'PENDING' ? (
                    <button 
                      onClick={() => onStartReplenishment(req)}
                      className="w-full bg-amber-500 hover:bg-amber-600 text-white font-black py-3 rounded-xl transition-all flex items-center justify-center gap-2 group-hover:scale-[1.02]"
                    >
                      <PlayCircle size={18} />
                      INICIAR REPOSIÇÃO
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 text-emerald-500 font-black text-xs uppercase tracking-widest pt-2">
                       <PlayCircle size={16} className="animate-pulse" />
                       Executando no Hub
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}

      <div className={`flex ${viewMode === 'LIST' ?'flex-col gap-10' : 'flex-col xl:flex-row gap-6 items-start overflow-x-auto pb-6'}`}>
        {['PLANEJAMENTO', 'EM_PRODUCAO', 'FINALIZADA'].map(statusSection => {
          const sectionLabel = statusSection === 'PLANEJAMENTO' ? 'Em Planejamento' :
            statusSection === 'EM_PRODUCAO' ? 'Em Produção' : 'Finalizadas';

          const sectionColor = statusSection === 'PLANEJAMENTO' ? 'text-blue-500' :
            statusSection === 'EM_PRODUCAO' ? 'text-amber-500' : 'text-emerald-500';

          const filteredExecutions = planosCorte.filter(group => {
            const session = sessions[group.id];
            // Backward compatibility: If no executionStatus exists, treat as PLANEJAMENTO unless it has a running operation
            const isEmProducao = session?.execucoes?.some(o => ['RISCO', 'ENFESTO', 'CORTE', 'SIMPLE_CUT'].includes(o.status));
            const inferredStatus = session?.executionStatus || (isEmProducao ? 'EM_PRODUCAO' : 'PLANEJAMENTO');
            return inferredStatus === statusSection;
          });

          if (filteredExecutions.length === 0 && statusSection !== 'PLANEJAMENTO') return null;

          return (
            <div key={statusSection} className={`space-y-4 ${viewMode === 'BOARD' ? 'min-w-[340px] w-full xl:w-1/3 bg-slate-50 dark:bg-slate-950/50 dark:bg-slate-800/20 p-6 rounded-[2.5rem] border border-slate-200 dark:border-slate-800/50 dark:border-slate-700/50' : ''}`}>
              <div className="flex items-center gap-3 mb-6">
                <h3 className={`text-xl font-black uppercase tracking-widest ${sectionColor}`}>{sectionLabel}</h3>
                <div className="h-px bg-slate-200 dark:bg-slate-800 dark:bg-slate-700 flex-1" />
                <span className="text-slate-400 font-bold text-sm bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 px-3 py-1 rounded-full">{filteredExecutions.length}</span>
              </div>

              {filteredExecutions.length === 0 ? (
                <div className="p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 dark:border-slate-700 rounded-[2.5rem] bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 flex flex-col items-center justify-center text-center">
                  <Scissors className="text-slate-300 dark:text-slate-600 mb-3" size={32} />
                  <p className="text-slate-500 dark:text-slate-400 font-medium">Nenhum plano de corte nesta etapa</p>
                </div>
              ) : (
                <div className={viewMode === 'LIST' ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6' : 'flex flex-col gap-4'}>
                  {filteredExecutions.map(group => {
                    const session = sessions[group.id];
                    const activeExecucao = session?.execucoes?.find(o => o.id === session.activeExecucaoId);

                    const isEnfestoRunning = session?.status === 'ENFESTO' && (activeExecucao?.enfesto?.startTime || 0) > 0;
                    const isCorteRunning = session?.status === 'CORTE' && (activeExecucao?.corte?.startTime || 0) > 0;
                    const isSimpleRunning = session?.status === 'SIMPLE_CUT' && (activeExecucao?.simpleCut?.startTime || 0) > 0;
                    const isRunning = isEnfestoRunning || isCorteRunning || isSimpleRunning;
                    const isPaused = session && activeExecucao && (
                      (session.status === 'ENFESTO' && activeExecucao.enfesto?.isPaused) ||
                      (session.status === 'CORTE' && activeExecucao.corte?.isPaused) ||
                      (session.status === 'SIMPLE_CUT' && activeExecucao.simpleCut?.isPaused)
                    );
                    const hasContext = session && session.data && session.data.opNumbers && session.data.opNumbers.length > 0;

                    let statusBarColor = 'bg-brand-500';
                    let borderColor = 'border-brand-500 dark:border-brand-500';
                    let containerBg = 'bg-white dark:bg-slate-950 dark:bg-slate-800';
                    let iconColor = 'text-brand-500 dark:text-brand-500';
                    let badgeStyle = 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 border border-brand-200 dark:border-brand-800';
                    let badgeLabel = 'DISPONÍVEL';

                    if (isRunning) {
                      if (isPaused) {
                        statusBarColor = 'bg-amber-500';
                        borderColor = 'border-amber-300 dark:border-amber-700';
                        containerBg = 'bg-amber-50 dark:bg-amber-900/30';
                        iconColor = 'text-amber-600 dark:text-amber-400';
                        badgeStyle = 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300';
                        badgeLabel = 'PAUSADO';
                      } else {
                        statusBarColor = 'bg-emerald-500';
                        borderColor = 'border-emerald-400 dark:border-emerald-700';
                        containerBg = 'bg-emerald-50 dark:bg-emerald-900/30';
                        iconColor = 'text-emerald-600 dark:text-emerald-400';
                        badgeStyle = 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300 animate-pulse';
                        if (session.status === 'ENFESTO') badgeLabel = 'ENFESTANDO';
                        else if (session.status === 'CORTE') badgeLabel = 'CORTANDO';
                        else if (session.status === 'SIMPLE_CUT') badgeLabel = 'CORTE SIMPLES';
                      }
                    } else if (session?.status === 'RISCO') {
                      statusBarColor = 'bg-blue-500';
                      borderColor = 'border-blue-400 dark:border-blue-700';
                      containerBg = 'bg-blue-50 dark:bg-blue-900/30';
                      iconColor = 'text-blue-600 dark:text-blue-400';
                      badgeStyle = 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300';
                      badgeLabel = 'RISCO';
                    } else if (session?.status === 'ENFESTO' && !isEnfestoRunning) {
                      statusBarColor = 'bg-indigo-500';
                      borderColor = 'border-indigo-400 dark:border-indigo-700';
                      containerBg = 'bg-indigo-50 dark:bg-indigo-900/30';
                      iconColor = 'text-indigo-600 dark:text-indigo-400';
                      badgeStyle = 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300';
                      badgeLabel = 'AGUARDANDO ENFESTO';
                    } else if (session?.status === 'CORTE' && !isCorteRunning) {
                      statusBarColor = 'bg-indigo-500';
                      borderColor = 'border-indigo-400 dark:border-indigo-700';
                      containerBg = 'bg-indigo-50 dark:bg-indigo-900/30';
                      iconColor = 'text-indigo-600 dark:text-indigo-400';
                      badgeStyle = 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300';
                      badgeLabel = 'AGUARDANDO CORTE';
                    }

                    return (
                      <div key={group.id} className="relative group">
                        <button
                          onClick={() => onSelectGroup(group.id)}
                          className={`
                            w-full relative overflow-hidden rounded-[2.5rem] p-8 text-left transition-all duration-300 border-[3px] shadow-sm hover:shadow-2xl hover:-translate-y-1
                            ${containerBg} ${borderColor}
                        `}
                        >
                          <div className={`absolute top-0 left-0 w-full h-3 ${statusBarColor}`} />

                          <div className="flex justify-between items-start mb-8 mt-2">
                            <div className={`p-5 rounded-3xl ${isRunning || session?.status === 'RISCO' ? 'bg-white dark:bg-slate-950/60 dark:bg-black/20' : 'bg-slate-100 dark:bg-slate-900 dark:bg-slate-700'} transition-colors`}>
                              <Scissors size={36} className={iconColor} />
                            </div>

                            <div className={`px-4 py-2 rounded-full text-xs font-black tracking-wider flex items-center gap-2 ${badgeStyle}`}>
                              {isRunning && (isPaused ? <Pause size={14} fill="currentColor" /> : <PlayCircle size={14} fill="currentColor" />)}
                              {badgeLabel}
                            </div>
                          </div>

                          <div>
                            <h3 className="font-montserrat font-black text-3xl text-slate-800 dark:text-white mb-3 group-hover:text-brand-500 transition-colors">{group.label}</h3>
                            {hasContext ? (
                              <div className="text-base space-y-2 mt-4 pb-2">
                                {session.data.opNumbers && session.data.opNumbers.length > 0 && <p className="text-slate-600 dark:text-slate-300 flex items-center gap-2"><span className="text-xs font-bold uppercase text-slate-400">OP</span> <span className="font-montserrat font-black text-2xl truncate">{session.data.opNumbers.join(', ')}</span></p>}
                                {session.data.operatorName && <p className="text-slate-500 dark:text-slate-400 font-bold text-sm uppercase tracking-wide">{session.data.operatorName}{session.data.team && session.data.team.length > 0 ? ` (+ ${session.data.team.length})` : ''}</p>}
                                <div className="flex flex-wrap gap-2 mt-3">
                                  {session.data.products && session.data.products.length > 0 && session.data.products.map(app => (
                                    <span key={app} className="text-[10px] uppercase font-black px-2 py-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md text-slate-600 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200 shadow-sm">
                                      {app}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ) : (
                              <p className="text-slate-400 dark:text-slate-500 text-lg font-medium">Toque para iniciar</p>
                            )}
                          </div>
                        </button>

                        {!isRunning && session?.status === 'IDLE' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeletePlanoCorte(group.id);
                            }}
                            className="absolute top-4 right-4 p-2 bg-white dark:bg-slate-950 dark:bg-slate-800 text-slate-400 hover:text-red-500 rounded-full shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 opacity-0 group-hover:opacity-100 transition-all z-10"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
