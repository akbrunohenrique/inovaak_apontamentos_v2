import React from 'react';
import { ClipboardList, Pause, PlayCircle, Factory } from 'lucide-react';
import { EXECUTION_GROUPS } from '../constants';
import { SessionData } from '../AcabamentoModule';

interface DashboardStepProps {
  sessions: Record<string, SessionData>;
  onSelectGroup: (groupId: string) => void;
}

export const DashboardStep: React.FC<DashboardStepProps> = ({ sessions, onSelectGroup }) => {
  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300 ease-out">
      <div className="flex items-center justify-between mb-8 pl-16 md:pl-0">
          <div className="flex items-center gap-3">
              <div>
                  <h2 className="text-4xl md:text-5xl font-black font-montserrat text-slate-800 dark:text-white tracking-tight">Acabamento</h2>
                  <p className="text-lg text-slate-500 dark:text-slate-400 font-medium mt-1">Selecione a bancada de trabalho</p>
              </div>
          </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {EXECUTION_GROUPS.map(group => {
              const session = sessions[group.id];
              const isRunning = session?.executionState?.isRunning;
              const isPaused = session?.executionState?.isPaused;
              const hasContext = session && (session.context.opNumber || session.context.applications.length > 0);
              
              // Define a cor da barra superior e da borda baseado no estado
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
                      badgeLabel = 'EM ANDAMENTO';
                  }
              }

              return (
                  <button 
                      key={group.id}
                      onClick={() => onSelectGroup(group.id)}
                      className={`
                          relative overflow-hidden rounded-[2.5rem] p-8 text-left transition-all duration-300 border-[3px] shadow-sm hover:shadow-2xl hover:-translate-y-1 group
                          ${containerBg} ${borderColor}
                      `}
                  >
                      {/* Barra Superior de Status */}
                      <div className={`absolute top-0 left-0 w-full h-3 ${statusBarColor}`} />

                      <div className="flex justify-between items-start mb-8 mt-2">
                          <div className={`p-5 rounded-3xl ${isRunning ? 'bg-white dark:bg-slate-950/60 dark:bg-black/20' : 'bg-slate-100 dark:bg-slate-900 dark:bg-slate-700'} transition-colors`}>
                              <ClipboardList size={36} className={iconColor} />
                          </div>
                          
                          <div className={`px-4 py-2 rounded-full text-xs font-black tracking-wider flex items-center gap-2 ${badgeStyle}`}>
                              {isRunning && (isPaused ? <Pause size={14} fill="currentColor"/> : <PlayCircle size={14} fill="currentColor"/>)}
                              {badgeLabel}
                          </div>
                      </div>

                      <div>
                          <h3 className="font-montserrat font-black text-3xl text-slate-800 dark:text-white mb-3 group-hover:text-brand-500 transition-colors">{group.label}</h3>
                          {hasContext ? (
                              <div className="text-base space-y-2 mt-4 pb-2">
                                  {session.context.opNumber && <p className="text-slate-600 dark:text-slate-300 flex items-center gap-2"><span className="text-xs font-bold uppercase text-slate-400">OP</span> <span className="font-montserrat font-black text-2xl">{session.context.opNumber}</span></p>}
                                  {session.context.operatorName && <p className="text-slate-500 dark:text-slate-400 font-bold text-sm uppercase tracking-wide">{session.context.operatorName}</p>}
                                  <div className="flex flex-wrap gap-2 mt-3">
                                      {session.context.applications.length > 0 && session.context.applications.map(app => (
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
              )
          })}
      </div>
    </div>
  );
};