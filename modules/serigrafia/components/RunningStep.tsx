import React, { useState, useEffect } from 'react';
import { 
  Play, PauseCircle, PlayCircle, StopCircle, 
  RotateCcw, Trash2, Edit, Clock, History,
  ChevronDown, ChevronUp, AlertCircle, CheckCircle2
} from 'lucide-react';
import { Button } from '../../../components/Button';
import { SerigrafiaProductionData, SerigrafiaPauseRecord, SerigrafiaRoundRecord } from '../../../types';

/**
 * Componente: RoundTimer (Cronômetro Líquido da Rodada)
 */
const RoundTimer = ({ 
    roundStartTime, 
    pauses = [], 
    isPaused, 
    frozenTime 
}: { 
    roundStartTime: number, 
    pauses: SerigrafiaPauseRecord[], 
    isPaused: boolean, 
    frozenTime?: number | null 
}) => {
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        if (!roundStartTime) return;

        const tick = () => {
            const now = frozenTime || Date.now();
            const safePauses = Array.isArray(pauses) ? pauses : [];
            const relevantPauses = safePauses.filter(p => p.startTime >= roundStartTime);
            
            let totalPauseDuration = 0;
            relevantPauses.forEach(p => {
                const end = p.endTime ? p.endTime : (isPaused && !p.endTime ? now : 0);
                if (end > 0) {
                    totalPauseDuration += (end - p.startTime);
                }
            });

            const net = Math.max(0, now - roundStartTime - totalPauseDuration);
            setElapsed(Math.floor(net / 1000));
        };

        tick();
        const interval = setInterval(tick, 1000);
        return () => clearInterval(interval);
    }, [roundStartTime, pauses, isPaused, frozenTime]);

    const h = Math.floor(elapsed / 3600);
    const m = Math.floor((elapsed % 3600) / 60);
    const s = elapsed % 60;

    return (
        <span className={`font-montserrat text-[6rem] leading-none md:text-[10rem] font-black tracking-tighter transition-colors tabular-nums drop-shadow-sm select-none ${frozenTime ? 'text-slate-400' : 'text-slate-800 dark:text-white'}`}>
            {h.toString().padStart(2, '0')}:{m.toString().padStart(2, '0')}:{s.toString().padStart(2, '0')}
        </span>
    );
};

interface RunningStepProps {
  machine: string;
  data: SerigrafiaProductionData;
  execution: {
    startTime: number;
    isRoundActive: boolean;
    currentRoundStartTime: number;
    isPaused: boolean;
    pauses: SerigrafiaPauseRecord[];
    rounds: SerigrafiaRoundRecord[];
  };
  onStartRound: () => void;
  onPause: () => void;
  onResume: () => void;
  onFinishRound: () => void;
  onUndoLastRound: () => void;
  onFinishOP: () => void;
  onEditOP: () => void;
  onCancelProduction: () => void;
  frozenTime: number | null;
}

export const RunningStep: React.FC<RunningStepProps> = ({
  machine,
  data,
  execution,
  onStartRound,
  onPause,
  onResume,
  onFinishRound,
  onUndoLastRound,
  onFinishOP,
  onEditOP,
  onCancelProduction,
  frozenTime
}) => {
  const [showRounds, setShowRounds] = useState(false);
  
  const totalQty = execution.rounds.reduce((acc, r) => acc + r.quantity, 0);
  const currentRoundNumber = execution.rounds.length + 1;

  const formatTimeOnly = (timestamp: number) => {
    if (!timestamp || isNaN(timestamp)) return '--:--';
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + 'h';
  };

  const formatDuration = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return "00s";
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m ${s}s`;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300 ease-out">
      {/* Header de Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-slate-950 dark:bg-slate-100 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-brand-500 text-slate-900 dark:text-white shadow-lg shadow-brand-500/20">
            <Play size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black font-montserrat text-slate-800 dark:text-white uppercase tracking-tight">{machine}</h2>
              <span className="px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">Em Produção</span>
            </div>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-0.5">OP: {data.opNumber} • {data.operatorName}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {execution.rounds.length === 0 && !execution.isRoundActive && (
            <button onClick={onEditOP} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-brand-500 transition-all flex items-center gap-1 text-[10px] font-black uppercase tracking-widest">
              <Edit size={14} /> Editar
            </button>
          )}
          <button onClick={onCancelProduction} className="p-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all flex items-center gap-1 text-[10px] font-black uppercase tracking-widest">
            <StopCircle size={14} /> Cancelar
          </button>
        </div>
      </div>

      {/* Resumo da Configuração */}
      <div className="bg-white dark:bg-slate-950 dark:bg-slate-100 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="space-y-1">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Operador</p>
          <p className="text-xs font-bold text-slate-800 dark:text-white truncate">{data.operatorName}</p>
        </div>
        <div className="space-y-1">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">OP(s)</p>
          <p className="text-xs font-bold text-slate-800 dark:text-white truncate">{Array.isArray(data.opNumber) ? data.opNumber.join(', ') : data.opNumber}</p>
        </div>
        <div className="space-y-1">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Layout(s)</p>
          <p className="text-xs font-bold text-slate-800 dark:text-white truncate">{Array.isArray(data.layoutNumber) ? data.layoutNumber.join(', ') : data.layoutNumber || 'N/A'}</p>
        </div>
        <div className="space-y-1">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Tipo/Locais</p>
          <p className="text-xs font-bold text-slate-800 dark:text-white truncate">{data.printType} • {Array.isArray(data.printLocations) ? data.printLocations.join(', ') : data.printLocations}</p>
        </div>
        <div className="space-y-1">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Telas/Passadas</p>
          <p className="text-xs font-bold text-slate-800 dark:text-white">{data.screensCount} Telas • {data.layersCount} Passadas</p>
        </div>
        <div className="space-y-1">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Equipe/Berços</p>
          <p className="text-xs font-bold text-slate-800 dark:text-white">{data.peopleCount} Pessoas • {data.palletCapacity} Berços</p>
        </div>
      </div>

      {/* Área Principal do Cronômetro */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className={`relative overflow-hidden bg-white dark:bg-slate-950 dark:bg-slate-100 rounded-[2.5rem] border transition-all duration-500 flex flex-col items-center justify-center p-8 md:p-12 shadow-xl ${execution.isRoundActive ? (execution.isPaused ? 'border-amber-500 shadow-amber-500/10' : 'border-brand-500 shadow-brand-500/10') : 'border-slate-100 dark:border-slate-800'}`}>
            
            {/* Indicador de Rodada */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-2">
              <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 ${execution.isRoundActive ? 'bg-brand-500 text-slate-900 dark:text-white' : 'bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                {execution.isRoundActive ? `Rodada ${currentRoundNumber}` : 'Aguardando'}
              </div>
              {execution.isPaused && (
                <div className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] bg-amber-500 text-white animate-pulse">
                  Pausado
                </div>
              )}
            </div>

            {/* Timer Central */}
            <div className="flex flex-col items-center mt-6 mb-6">
              {execution.isRoundActive ? (
                <div className="scale-75 origin-center">
                  <RoundTimer 
                    roundStartTime={execution.currentRoundStartTime} 
                    pauses={execution.pauses} 
                    isPaused={execution.isPaused}
                    frozenTime={frozenTime}
                  />
                </div>
              ) : (
                <span className="font-montserrat text-[6rem] leading-none md:text-[8rem] font-black tracking-tighter text-slate-200 dark:text-slate-800 select-none scale-75 origin-center">
                  00:00
                </span>
              )}
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] -mt-2">Tempo Líquido</p>
            </div>

            {/* Controles do Timer */}
            <div className="flex items-center gap-4 w-full justify-center">
              {!execution.isRoundActive ? (
                <Button 
                  onClick={onStartRound}
                  className="px-8 py-4 rounded-2xl text-lg font-black uppercase tracking-widest shadow-xl shadow-brand-500/30 flex items-center gap-3 group w-full max-w-xs justify-center"
                >
                  <PlayCircle size={24} className="group-hover:scale-110 transition-transform" />
                  Iniciar Rodada
                </Button>
              ) : (
                <>
                  {execution.isPaused ? (
                    <Button 
                      onClick={onResume}
                      className="flex-1 px-6 py-4 rounded-2xl text-sm font-black uppercase tracking-widest bg-amber-500 hover:bg-amber-600 shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
                    >
                      <PlayCircle size={20} /> Continuar
                    </Button>
                  ) : (
                    <Button 
                      onClick={onPause}
                      className="flex-1 px-6 py-4 rounded-2xl text-sm font-black uppercase tracking-widest bg-slate-200 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 text-white shadow-lg flex items-center justify-center gap-2"
                    >
                      <PauseCircle size={20} /> Pausar
                    </Button>
                  )}
                  <Button 
                    onClick={onFinishRound}
                    className="flex-1 px-6 py-4 rounded-2xl text-sm font-black uppercase tracking-widest shadow-lg shadow-brand-500/20 flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 size={20} /> Finalizar
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Cards de Informação Rápida */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-950 dark:bg-slate-100 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
               <div className="flex items-center gap-2 text-slate-400 mb-1">
                 <Clock size={14} />
                 <span className="text-[10px] font-black uppercase tracking-widest">Início</span>
               </div>
               <p className="text-xl font-black font-montserrat text-slate-800 dark:text-white">{formatTimeOnly(execution.startTime)}</p>
            </div>
            <div className="bg-white dark:bg-slate-950 dark:bg-slate-100 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
               <div className="flex items-center gap-2 text-slate-400 mb-1">
                 <RotateCcw size={14} />
                 <span className="text-[10px] font-black uppercase tracking-widest">Total</span>
               </div>
               <div className="flex items-baseline gap-2">
                 <p className="text-2xl font-black font-montserrat text-brand-500">{totalQty}</p>
                 <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Peças</span>
               </div>
            </div>
          </div>
        </div>

        {/* Sidebar de Rodadas e Ações */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-950 dark:bg-slate-100 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col h-full min-h-[400px]">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/50 dark:bg-slate-800/50">
              <h3 className="flex items-center gap-2 font-black text-slate-800 dark:text-white uppercase tracking-widest text-[10px]">
                <History size={14} className="text-brand-500" /> Histórico
              </h3>
              <span className="bg-slate-200 dark:bg-slate-800 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-lg text-[10px] font-black">
                {execution.rounds.length}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
              {execution.rounds.length > 0 ? (
                [...execution.rounds].reverse().map((round, idx) => (
                  <div key={round.id} className="group relative bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-brand-500/30 transition-all">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Rodada {round.number}</span>
                      <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400">{formatTimeOnly(round.endTime)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <span className="text-lg font-black text-slate-800 dark:text-white">{round.quantity}</span>
                        <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase">Pçs</span>
                      </div>
                      <div className="text-right">
                        <div className="text-[9px] font-black text-brand-600 dark:text-brand-400 uppercase tracking-tighter">
                          {formatDuration(Math.floor((round.endTime - round.startTime)/1000))}
                        </div>
                        {round.pauseDurationSeconds > 0 && (
                          <div className="text-[8px] font-bold text-amber-500 uppercase">
                            Pausa: {formatDuration(round.pauseDurationSeconds)}
                          </div>
                        )}
                      </div>
                    </div>
                    {idx === 0 && (
                       <button 
                        onClick={onUndoLastRound}
                        className="absolute -right-2 -top-2 p-1.5 bg-red-500 text-white rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                        title="Desfazer última rodada"
                       >
                         <Trash2 size={12} />
                       </button>
                    )}
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-4 opacity-40">
                  <History size={32} className="mb-2 text-slate-300" />
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Nenhuma rodada</p>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-950/50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800">
              <Button 
                onClick={onFinishOP}
                className="w-full py-4 rounded-2xl text-sm font-black uppercase tracking-widest shadow-lg shadow-brand-500/20 flex items-center justify-center gap-2"
              >
                <StopCircle size={20} /> Finalizar Produção
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
