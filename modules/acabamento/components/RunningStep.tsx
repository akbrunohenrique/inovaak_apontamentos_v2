import React, { useState } from 'react';
import { PlayCircle, Pause, Square, PauseCircle, CheckCircle2, AlertTriangle } from 'lucide-react';
import { ProductionContext, TaskInput, PauseEvent } from '../../../types';
import { EXECUTION_GROUPS } from '../constants';
import { Timer } from '../../../components/Timer';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';

interface RunningStepProps {
  activeGroupId: string;
  context: ProductionContext;
  task: TaskInput;
  executionState: {
    isRunning: boolean;
    isPaused: boolean;
    startTime: number | null;
    pauses: PauseEvent[];
  };
  updateExecution: (updates: any) => void;
  onPause: (reason: string, customStartTime?: number) => void;
  onFinish: (finalQuantity: number) => void;
  onCancel: () => void;
  pauseReasons: import('../../../services/configService').PauseReasonConfig[];
}

export const RunningStep: React.FC<RunningStepProps> = ({
  activeGroupId,
  context,
  task,
  executionState,
  updateExecution,
  onPause,
  onFinish,
  onCancel,
  pauseReasons
}) => {
  // Estado para Modais
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [pauseObservation, setPauseObservation] = useState('');
  // Estado para congelar visualmente o cronômetro enquanto o usuário escolhe o motivo
  const [frozenTime, setFrozenTime] = useState<number | null>(null);

  const [showFinishModal, setShowFinishModal] = useState(false);
  const [finishQuantity, setFinishQuantity] = useState<string>('');

  const [showCancelModal, setShowCancelModal] = useState(false);

  const handleOpenPauseModal = () => {
    // Captura o momento exato do clique para usar como início da pausa
    setFrozenTime(Date.now());
    setPauseObservation('');
    setShowPauseModal(true);
  };

  const handleCancelPause = () => {
    // Se cancelar, apenas libera o cronômetro sem registrar pausa
    setFrozenTime(null);
    setShowPauseModal(false);
  };

  const handleConfirmPause = (reason: string) => {
    const finalReason = pauseObservation.trim() ? `${reason}: ${pauseObservation}` : reason;

    // Passa o tempo congelado como início da pausa para ser retroativo
    onPause(finalReason, frozenTime || Date.now());

    setFrozenTime(null); // Libera o frozenTime pois agora isPaused será true no estado global
    setShowPauseModal(false);
  };

  const handleOpenFinishModal = () => {
    setFinishQuantity(task.quantity.toString());
    setShowFinishModal(true);
  };

  const handleConfirmFinish = () => {
    const qty = parseInt(finishQuantity);
    if (isNaN(qty) || qty < 0) return alert("Quantidade inválida");
    onFinish(qty);
    setShowFinishModal(false);
  };

  return (
    <div className="max-w-[90rem] mx-auto flex flex-col h-[calc(100vh-80px)] md:h-auto animate-in fade-in slide-in-from-bottom-4 duration-300 ease-out">
      <div className="flex justify-between items-center mb-2 pl-4 md:pl-0">
        <span className="text-[10px] font-black tracking-widest bg-brand-100 dark:bg-brand-900 text-brand-700 dark:text-brand-300 px-3 py-1 rounded-full uppercase border border-brand-200 dark:border-brand-800">
          {EXECUTION_GROUPS.find(g => g.id === activeGroupId)?.label}
        </span>
        <button
          onClick={() => setShowCancelModal(true)}
          className="bg-red-950/30 hover:bg-red-900/50 text-red-500 hover:text-red-400 border border-red-900/50 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all"
        >
          Cancelar
        </button>
      </div>

      <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 p-3 md:p-6 rounded-[1.5rem] md:rounded-[2rem] shadow-lg border border-gray-100 dark:border-slate-700 mb-2 md:mb-4">
        <div className="flex items-center justify-between">
          <div className="flex flex-col md:flex-row md:gap-8 md:divide-x md:divide-gray-100 dark:divide-slate-700">
            <div className="mb-1 md:mb-0">
              <span className="text-[8px] md:text-[10px] font-black text-gray-400 uppercase block tracking-[0.2em] mb-0.5">Ordem de Produção</span>
              <p className="font-montserrat font-black text-gray-800 dark:text-white text-2xl md:text-5xl leading-none tracking-tight">{context.opNumber}</p>
            </div>
            <div className="md:pl-8 hidden md:block">
              <span className="text-[8px] md:text-[10px] font-black text-gray-400 uppercase block tracking-[0.2em] mb-0.5">Produto</span>
              <p className="font-bold text-gray-700 dark:text-slate-200 text-lg truncate max-w-[300px] leading-tight">{context.productName}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right md:hidden">
              <span className="text-[8px] font-black text-gray-400 uppercase block tracking-widest">QTD</span>
              <span className="font-montserrat font-black text-xl text-brand-600 dark:text-brand-400">{task.quantity}</span>
            </div>
            <div className="bg-brand-600 px-4 py-2 md:px-8 md:py-4 rounded-lg md:rounded-[2rem] text-center shadow-lg shadow-brand-200 dark:shadow-brand-900/40 dark:shadow-none hidden md:block min-w-[120px]">
              <span className="text-[9px] font-black text-brand-200 uppercase block tracking-[0.3em] mb-0.5">PLANEJADO</span>
              <div className="flex items-baseline gap-1 justify-center text-white">
                <span className="font-montserrat font-black text-3xl leading-none">{task.quantity}</span>
                <span className="text-brand-200 font-bold text-sm">un</span>
              </div>
            </div>
            <span className="bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 px-3 py-1 rounded-xl text-lg font-black border-2 border-gray-200 dark:border-slate-600 min-w-[50px] text-center">
              {task.size === 'Único' && task.sizeCustom ? task.sizeCustom : task.size}
            </span>
          </div>
        </div>
        <div className="mt-1 pt-1 border-t border-gray-50 dark:border-slate-700 md:hidden">
          <p className="font-bold text-gray-600 dark:text-slate-300 text-xs truncate">{context.productName}</p>
        </div>
      </div>

      <div className={`flex-1 bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-[1.5rem] md:rounded-[2.5rem] p-3 md:p-6 shadow-2xl border-2 md:border-[6px] flex flex-col items-center justify-center transition-colors duration-500 relative 
          ${executionState.isPaused || frozenTime ? 'border-amber-100 dark:border-amber-900 bg-amber-50/20 dark:bg-amber-900/10' : 'border-brand-50 dark:border-slate-700'}`}>
        <div className="mb-4 md:mb-8 text-center transform scale-75 md:scale-100 w-full origin-center -mt-4 md:mt-0">
          <Timer
            startTime={executionState.startTime!}
            isPaused={executionState.isPaused}
            pauses={executionState.pauses}
            frozenTime={frozenTime}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 md:gap-6 w-full max-w-3xl mt-auto md:mt-0">
          {executionState.isPaused ? (
            <Button variant="success" className="h-16 md:h-28 rounded-xl md:rounded-[2.5rem] text-base md:text-3xl font-black shadow-lg bg-emerald-500" onClick={() => updateExecution({ isPaused: false, pauses: executionState.pauses.map((p, i) => i === executionState.pauses.length - 1 ? { ...p, endTime: Date.now() } : p) })}>
              <PlayCircle className="mr-2 md:mr-3 h-6 w-6 md:h-12 md:w-12" /> RETOMAR
            </Button>
          ) : (
            <Button variant="outline" className="h-16 md:h-28 rounded-xl md:rounded-[2.5rem] text-base md:text-3xl font-black border-2 md:border-4 border-brand-100 text-brand-600 dark:border-brand-800 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/20" onClick={handleOpenPauseModal}>
              <Pause className="mr-2 md:mr-3 h-6 w-6 md:h-12 md:w-12 fill-current" /> PAUSAR
            </Button>
          )}

          <button
            type="button"
            onClick={handleOpenFinishModal}
            className="h-16 md:h-28 bg-gray-900 hover:bg-black dark:bg-slate-700 dark:hover:bg-slate-600 text-white rounded-xl md:rounded-[2.5rem] text-base md:text-3xl font-black shadow-lg flex items-center justify-center gap-2 md:gap-3"
          >
            <Square className="h-6 w-6 md:h-12 md:w-12 fill-current" /> AMARRAR
          </button>
        </div>
        <p className="mt-2 md:mt-6 text-gray-300 dark:text-slate-600 font-black uppercase text-[9px] md:text-[10px] tracking-[0.3em] text-center hidden md:block">Amarrar atado encerra o ciclo</p>
      </div>

      {/* MODAL DE PAUSA */}
      {showPauseModal && (
        <div className="fixed inset-0 bg-gray-900/90 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-[2.5rem] p-8 max-w-lg w-full shadow-2xl border border-gray-200 dark:border-slate-700 animate-in zoom-in-95 duration-200">
            <h3 className="text-3xl font-black text-gray-800 dark:text-white mb-8 flex items-center gap-3">
              <PauseCircle className="text-amber-500 w-10 h-10" /> Motivo da Pausa
            </h3>
            <div className="grid grid-cols-2 gap-4 mb-6">
              {pauseReasons.map(r => (
                <button key={r.id} onClick={() => handleConfirmPause(r.name)} className="p-5 border-2 border-slate-100 dark:border-slate-700 rounded-2xl text-base font-bold text-slate-600 dark:text-slate-300 hover:border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all text-left">{r.name}</button>
              ))}
            </div>
            <div className="mb-8">
              <label className="block text-xs font-bold text-slate-400 uppercase mb-3 ml-1 tracking-widest">Ou Digite Outro Motivo</label>
              <Input
                label=""
                value={pauseObservation}
                onChange={e => setPauseObservation(e.target.value)}
                placeholder="Ex: Reunião..."
                className="mb-0 text-lg py-4"
              />
              {pauseObservation && (
                <button onClick={() => handleConfirmPause(pauseObservation)} className="mt-4 w-full py-4 bg-amber-500 hover:bg-amber-600 text-white font-black rounded-2xl text-lg uppercase tracking-wide">
                  Confirmar
                </button>
              )}
            </div>
            <Button onClick={handleCancelPause} variant="outline" fullWidth className="rounded-2xl h-16 text-lg">Cancelar</Button>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMAÇÃO DE CANCELAMENTO */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-gray-900/95 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl border-2 border-red-500/50 animate-in zoom-in-95 duration-200">
            <div className="flex justify-center mb-8">
              <div className="bg-red-100 dark:bg-red-900/30 p-6 rounded-full">
                <AlertTriangle className="h-12 w-12 text-red-600 dark:text-red-400" />
              </div>
            </div>
            <h3 className="text-3xl font-black text-gray-800 dark:text-white mb-4 text-center">Cancelar Produção?</h3>
            <p className="text-center text-gray-500 dark:text-slate-400 mb-10 font-medium leading-relaxed text-lg">
              Tem certeza? Todo o tempo contado nesta sessão será perdido.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <Button
                onClick={() => setShowCancelModal(false)}
                variant="outline"
                className="h-16 rounded-2xl font-bold border-2 text-lg"
              >
                Voltar
              </Button>
              <Button
                onClick={() => {
                  onCancel();
                  setShowCancelModal(false);
                }}
                className="h-16 rounded-2xl font-black bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-200/20 text-lg"
              >
                CANCELAR
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE FINALIZAÇÃO */}
      {showFinishModal && (
        <div className="fixed inset-0 bg-gray-900/90 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl border-t-[12px] border-emerald-500 animate-in zoom-in-95 duration-200">
            <h3 className="text-3xl font-black text-gray-800 dark:text-white mb-2 text-center">Confirmar Produção</h3>
            <p className="text-center text-gray-400 mb-8 text-base">Quantidade realizada neste ciclo:</p>
            <input
              type="number"
              inputMode="numeric"
              autoFocus
              value={finishQuantity}
              onChange={e => setFinishQuantity(e.target.value)}
              className="w-full text-center text-7xl font-montserrat font-black border-4 border-gray-200 dark:border-slate-600 dark:bg-slate-100 dark:text-white rounded-3xl py-6 mb-8 focus:border-emerald-500 outline-none tabular-nums"
            />
            <div className="grid grid-cols-2 gap-4">
              <Button onClick={() => setShowFinishModal(false)} variant="outline" className="h-16 rounded-2xl font-bold text-lg">Cancelar</Button>
              <Button onClick={handleConfirmFinish} className="h-16 rounded-2xl font-black bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg text-lg">SALVAR</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};