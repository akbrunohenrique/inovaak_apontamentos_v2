import React, { useState, useEffect } from 'react';
import { PlayCircle, Pause, CheckCircle2, AlertTriangle, Users, RotateCcw } from 'lucide-react';
import { CorteProductionData, CortePhaseExecution } from '../../../types';
import { Operator } from '../../../services/configService';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { RiskConfigSummary } from './RiskConfigSummary';
import { TimerDisplay } from './TimerDisplay';
import { PauseModal } from './PauseModal';
import { ConfirmModal } from '../../../components/ConfirmModal';
import { AlertModal } from '../../../components/AlertModal';

interface CorteStepProps {
  machineId: string;
  sessionData: CorteProductionData;
  execution: CortePhaseExecution;
  enfestoExecution: CortePhaseExecution & { confirmedLayers?: number };
  onStart: (operators: string[]) => void;
  onPause: (reason: string, customStartTime?: number) => void;
  onResume: () => void;
  onFinish: (confirmedPieces: number, restartWithConfig?: boolean) => void;
  onCancel: () => void;
  onReturnToHub: () => void;
  frozenTime: number | null;
  setFrozenTime: (time: number | null) => void;
  operators: Operator[];
  pauseReasons: import('../../../services/configService').PauseReasonConfig[];
}

export const CorteStep: React.FC<CorteStepProps> = ({
  machineId,
  sessionData,
  execution,
  enfestoExecution,
  onStart,
  onPause,
  onResume,
  onFinish,
  onCancel,
  onReturnToHub,
  frozenTime,
  setFrozenTime,
  operators,
  pauseReasons
}) => {
const [selectedOperators, setSelectedOperators] = useState<string[]>([]);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [validationAlert, setValidationAlert] = useState<string | null>(null);

  const multiplier = sessionData.materiaPrima?.fabricType === 'TUBULAR' ? 2 : 1;
  const plannedLayers = (sessionData.blocks || []).reduce((sum, b) => sum + (b.layers || 0), 0);
  const plannedPieces = (sessionData.blocks || []).reduce((sum, b) => {
    const blockRatio = b.items.reduce((rSum, itemId) => {
      const item = sessionData.grid.find(g => g.id === itemId);
      return rSum + (item?.ratio || 0);
    }, 0);
    return sum + (blockRatio * (b.layers || 0) * multiplier);
  }, 0);

  const confirmedLayers = enfestoExecution.confirmedLayers !== undefined ? enfestoExecution.confirmedLayers : plannedLayers;

  // Recalculate pieces based on confirmed layers
  // If there are multiple blocks and layers changed, we assume the change is proportional
  // or we just use the average pieces per layer.
  const piecesPerLayer = plannedLayers > 0 ? plannedPieces / plannedLayers : 0;
  const expectedPieces = Math.round(piecesPerLayer * confirmedLayers);

  const [confirmedPieces, setConfirmedPieces] = useState(expectedPieces.toString() || '0');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showRiscoDetails, setShowRiscoDetails] = useState(false);
  const [restartWithConfig, setRestartWithConfig] = useState(false);

  if (!execution.startTime) {
    return (
      <div className="max-w-2xl mx-auto mt-20 text-center animate-in fade-in slide-in-from-bottom-4">
        <h2 className="text-4xl font-black text-slate-800 dark:text-white mb-4">Iniciar Corte</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-8">Plano de Corte selecionado: <strong className="text-brand-500">{machineId.replace('_', ' ')}</strong></p>

        <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 mb-8">
          <h3 className="text-sm font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-6 flex items-center justify-center gap-2">
            <Users size={18} /> Selecione os Cortadores
          </h3>
          <div className="grid grid-cols-2 gap-2 max-w-sm mx-auto">
            {operators.map(op => {
              const isSelected = selectedOperators.includes(op.name);
              return (
                <button
                  key={op.id}
                  onClick={() => {
                    if (isSelected) {
                      setSelectedOperators(selectedOperators.filter(o => o !== op.name));
                    } else {
                      setSelectedOperators([...selectedOperators, op.name]);
                    }
                  }}
                  className={`px-3 py-2.5 rounded-xl text-sm font-bold transition-all border ${isSelected ? 'bg-brand-500 border-brand-500 text-slate-900 dark:text-white shadow-md' : 'bg-slate-100 dark:bg-slate-900 dark:bg-slate-700 text-slate-500 dark:text-slate-400 border-transparent hover:bg-slate-200 dark:hover:bg-slate-800'}`}
                >
                  {op.name}
                </button>
              );
            })}
          </div>
          {selectedOperators.length > 0 && (
            <div className="mt-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
              {selectedOperators.length} cortador{selectedOperators.length !== 1 ? 'es' : ''} selecionado{selectedOperators.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>

        <button
          onClick={() => {
            if (selectedOperators.length === 0) return setValidationAlert('Selecione pelo menos um cortador.');
            onStart(selectedOperators);
          }}
          disabled={selectedOperators.length === 0}
          className="bg-brand-500 hover:bg-brand-600 text-slate-900 dark:text-white font-black text-2xl py-6 px-12 rounded-3xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all flex items-center gap-4 mx-auto disabled:opacity-50"
        >
          <PlayCircle size={40} />
          INICIAR CORTE
        </button>

        <div className="mt-8 flex flex-col gap-4 max-w-md mx-auto">
          <button
            onClick={() => setShowRiscoDetails(!showRiscoDetails)}
            className="w-full py-3 bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
          >
            {showRiscoDetails ? 'Ocultar Risco' : 'Ver Risco'}
          </button>

          {showRiscoDetails && (
            <RiskConfigSummary sessionData={sessionData} confirmedLayers={enfestoExecution.confirmedLayers} />
          )}

          <button onClick={() => setShowCancelModal(true)} className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 font-bold uppercase tracking-widest text-sm py-2">
            Voltar
          </button>
        </div>

        {showCancelModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-100 dark:bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-slate-800 dark:border-slate-700 animate-in zoom-in-95 duration-200">
              <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center gap-3 bg-red-50 dark:bg-red-900/20">
                <div className="p-2 bg-red-100 dark:bg-red-900/50 rounded-xl text-red-600 dark:text-red-400">
                  <AlertTriangle size={24} />
                </div>
                <h3 className="font-black text-xl text-slate-800 dark:text-white">Cancelar Corte</h3>
              </div>

              <div className="p-6 space-y-4">
                <p className="text-slate-600 dark:text-slate-300 font-medium">
                  Tem certeza que deseja cancelar o corte? Todos os dados desta sessão serão perdidos.
                </p>
              </div>

              <div className="p-6 bg-slate-50 dark:bg-slate-950 dark:bg-slate-100/50 border-t border-slate-100 dark:border-slate-700 flex gap-4">
                <Button
                  variant="secondary"
                  onClick={() => setShowCancelModal(false)}
                  className="flex-1"
                >
                  Voltar
                </Button>
                <Button
                  onClick={() => {
                    onCancel();
                    setShowCancelModal(false);
                  }}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white"
                >
                  Confirmar
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-24 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex justify-between items-center mb-8 pl-16 md:pl-0">
        <div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-white">Corte</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">OPs: {sessionData.opNumbers.join(', ')}</p>
        </div>
        <div className="flex flex-col md:flex-row gap-2">
          <button
            onClick={onReturnToHub}
            className="bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-sm uppercase tracking-widest px-4 py-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
          >
            Voltar ao Hub
          </button>
          <button
            onClick={() => setShowRiscoDetails(!showRiscoDetails)}
            className="bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 text-brand-600 dark:text-brand-400 font-bold text-sm uppercase tracking-widest px-4 py-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
          >
            {showRiscoDetails ? 'Ocultar Risco' : 'Ver Risco'}
          </button>
          <button onClick={() => setShowCancelModal(true)} className="text-red-500 hover:text-red-600 font-bold text-sm uppercase tracking-widest px-4 py-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
            Cancelar
          </button>
        </div>
      </div>

      {showRiscoDetails && (
        <div className="mb-8">
          <RiskConfigSummary sessionData={sessionData} confirmedLayers={enfestoExecution.confirmedLayers} />
        </div>
      )}

      <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 p-8 text-center">
        <div className="mb-4">
          <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Tempo de Corte</span>
        </div>

        <div className="flex justify-center mb-12">
          <TimerDisplay
            startTime={execution.startTime}
            pauses={execution.pauses}
            isPaused={execution.isPaused}
            frozenTime={frozenTime}
          />
        </div>

        <div className="flex flex-col md:flex-row gap-4 justify-center">
          {execution.isPaused ? (
            <button
              onClick={onResume}
              className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-5 rounded-2xl font-black text-lg tracking-wide transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
            >
              <PlayCircle size={28} /> RETOMAR
            </button>
          ) : (
            <button
              onClick={() => {
                setFrozenTime(Date.now());
                setShowPauseModal(true);
              }}
              className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-amber-500 hover:bg-amber-600 text-white px-8 py-5 rounded-2xl font-black text-lg tracking-wide transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
            >
              <Pause size={28} /> PAUSAR
            </button>
          )}

          <button
            onClick={() => setShowFinishModal(true)}
            disabled={execution.isPaused}
            className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-slate-100 dark:bg-slate-900 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 dark:hover:bg-slate-600 text-white px-8 py-5 rounded-2xl font-black text-lg tracking-wide transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckCircle2 size={28} /> FINALIZAR
          </button>
        </div>
      </div>

      {/* Modal de Pausa */}
      <PauseModal
        isOpen={showPauseModal}
        pauseReasons={pauseReasons}
        onClose={() => {
          setFrozenTime(null);
          setShowPauseModal(false);
        }}
        onConfirm={(reason) => {
          onPause(reason, frozenTime || Date.now());
          setFrozenTime(null);
          setShowPauseModal(false);
        }}
      />

      {/* Modal de Finalização */}
      {showFinishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-100 dark:bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-slate-800 dark:border-slate-700 animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center gap-3 bg-brand-50 dark:bg-brand-900/20">
              <div className="p-2 bg-brand-100 dark:bg-brand-900/50 rounded-xl text-brand-600 dark:text-brand-400">
                <CheckCircle2 size={24} />
              </div>
              <h3 className="font-black text-xl text-slate-800 dark:text-white">Finalizar Corte</h3>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-slate-600 dark:text-slate-300 font-medium text-sm">
                Confirme o número de peças realizadas no corte.
              </p>

              {confirmedLayers !== plannedLayers && (
                <div className="bg-amber-50 dark:bg-amber-900/20 p-3 rounded-lg border border-amber-200 dark:border-amber-800/50 mb-4">
                  <p className="text-xs text-amber-800 dark:text-amber-400 font-medium">
                    <AlertTriangle size={14} className="inline mr-1 mb-0.5" />
                    O enfesto foi finalizado com <strong>{confirmedLayers}</strong> camadas (planejado: {plannedLayers}).
                    A quantidade esperada foi recalculada para <strong>{expectedPieces}</strong> peças.
                  </p>
                </div>
              )}

              <div>
                <Input
                  label="Nº de Peças"
                  type="number"
                  value={confirmedPieces}
                  onChange={(e) => setConfirmedPieces(e.target.value)}
                  className="text-2xl font-black text-center"
                />
              </div>

              <div className="bg-slate-50 dark:bg-slate-950 dark:bg-slate-100 p-4 rounded-xl border border-slate-200 dark:border-slate-800 dark:border-slate-700">
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${restartWithConfig ? 'bg-brand-500 border-brand-500 text-white' : 'border-slate-300 dark:border-slate-700 dark:border-slate-600'}`}>
                    {restartWithConfig && <CheckCircle2 size={16} />}
                  </div>
                  <input
                    type="checkbox"
                    className="hidden"
                    checked={restartWithConfig}
                    onChange={(e) => setRestartWithConfig(e.target.checked)}
                  />
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-700 dark:text-slate-300 dark:text-slate-200 text-sm">Reiniciar com mesmas configurações</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">Inicia novo risco com os dados atuais</span>
                  </div>
                </label>
              </div>
            </div>

            <div className="p-6 bg-slate-50 dark:bg-slate-950 dark:bg-slate-100/50 border-t border-slate-100 dark:border-slate-700 flex gap-4">
              <Button
                variant="secondary"
                onClick={() => setShowFinishModal(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={() => {
                  const pieces = parseInt(confirmedPieces);
                  if (isNaN(pieces) || pieces <= 0) return setValidationAlert('Número de peças inválido.');
                  onFinish(pieces, restartWithConfig);
                  setShowFinishModal(false);
                }}
                className="flex-1"
              >
                Confirmar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Cancelamento (Execução) */}
      <ConfirmModal
        isOpen={showCancelModal}
        title="Cancelar Corte"
        message="Tem certeza que deseja cancelar o corte em andamento? Todos os dados desta sessão serão perdidos."
        confirmText="Confirmar"
        onConfirm={() => {
          onCancel();
          setShowCancelModal(false);
        }}
        onCancel={() => setShowCancelModal(false)}
      />
      <AlertModal
        isOpen={!!validationAlert}
        title="Atenção"
        message={validationAlert || ''}
        onClose={() => setValidationAlert(null)}
      />
    </div>
  );
};
