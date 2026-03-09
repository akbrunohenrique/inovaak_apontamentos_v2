import React, { useState, useEffect } from 'react';
import { PlayCircle, Pause, CheckCircle2, AlertTriangle, Users, Plus, Trash2 } from 'lucide-react';
import { CorteProductionData, CortePhaseExecution } from '../../../types';
import { Operator } from '../../../services/configService';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { RiskConfigSummary } from './RiskConfigSummary';
import { TimerDisplay } from './TimerDisplay';
import { AlertModal } from '../../../components/AlertModal';
import { PauseModal } from './PauseModal';
import { ConfirmModal } from '../../../components/ConfirmModal';

interface EnfestoStepProps {
  machineId: string;
  sessionData: CorteProductionData;
  execution: CortePhaseExecution;
  onStart: (operators: string[]) => void;
  onPause: (reason: string, customStartTime?: number) => void;
  onResume: () => void;
  onFinish: (confirmedLayers: number) => void;
  onCancel: () => void;
  onReturnToHub: () => void;
  onEditRisco: () => void;
  frozenTime: number | null;
  setFrozenTime: (time: number | null) => void;
  operators: Operator[];
  pauseReasons: import('../../../services/configService').PauseReasonConfig[];
}
export const EnfestoStep: React.FC<EnfestoStepProps> = ({
  machineId,
  sessionData,
  execution,
  onStart,
  onPause,
  onResume,
  onFinish,
  onCancel,
  onReturnToHub,
  onEditRisco,
  frozenTime,
  setFrozenTime,
  operators,
  pauseReasons
}) => {
  const [showPauseModal, setShowPauseModal] = useState(false);

  const [showFinishModal, setShowFinishModal] = useState(false);
  const totalLayers = (sessionData.blocks || []).reduce((sum, b) => sum + (b.layers || 0), 0);
  const [confirmedLayers, setConfirmedLayers] = useState(totalLayers.toString() || '0');
  const [confirmedLayersMap, setConfirmedLayersMap] = useState<Record<string, string>>({});

  const [showRiscoDetails, setShowRiscoDetails] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const [showStartModal, setShowStartModal] = useState(false);
  const [selectedOperators, setSelectedOperators] = useState<string[]>([]);
  const [newOperator, setNewOperator] = useState('');

  useEffect(() => {
    const initialMap: Record<string, string> = {};
    (sessionData.blocks || []).forEach(b => {
      initialMap[b.id] = (b.layers || 0).toString();
    });
    setConfirmedLayersMap(initialMap);
  }, [sessionData.blocks]);

  const handleAddOperator = () => {
    if (newOperator && !selectedOperators.includes(newOperator)) {
      setSelectedOperators([...selectedOperators, newOperator]);
      setNewOperator('');
    }
  };

  const handleRemoveOperator = (op: string) => {
    setSelectedOperators(selectedOperators.filter(o => o !== op));
  };

  const [validationAlert, setValidationAlert] = useState<string | null>(null);

  const handleConfirmStart = () => {
    if (selectedOperators.length === 0) return setValidationAlert('Selecione pelo menos um operador.');
    onStart(selectedOperators);
    setShowStartModal(false);
  };

  if (!execution.startTime) {
    return (
      <div className="max-w-2xl mx-auto mt-20 text-center animate-in fade-in slide-in-from-bottom-4">
        <h2 className="text-4xl font-black text-slate-800 dark:text-white mb-4">Iniciar Enfesto</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-8">Execução selecionada: <strong className="text-brand-500">{machineId.replace('_', ' ')}</strong></p>

        <button
          onClick={() => setShowStartModal(true)}
          className="bg-brand-500 hover:bg-brand-600 text-slate-900 dark:text-white font-black text-2xl py-6 px-12 rounded-3xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all flex items-center gap-4 mx-auto"
        >
          <PlayCircle size={40} />
          INICIAR ENFESTO
        </button>

        <div className="mt-12 flex flex-col gap-4 max-w-md mx-auto">
          <div className="flex gap-4">
            <button
              onClick={() => setShowRiscoDetails(!showRiscoDetails)}
              className="flex-1 py-3 bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
            >
              {showRiscoDetails ? 'Ocultar Risco' : 'Ver Risco'}
            </button>
            <button
              onClick={onEditRisco}
              className="flex-1 py-3 bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
            >
              Editar Risco
            </button>
          </div>

          {showRiscoDetails && (
            <RiskConfigSummary sessionData={sessionData} />
          )}

          <button
            onClick={() => setShowCancelModal(true)}
            className="w-full py-3 text-red-500 hover:text-red-600 font-bold uppercase tracking-widest text-sm border border-transparent hover:border-red-200 hover:bg-red-50 rounded-xl transition-all"
          >
            Cancelar Risco
          </button>
        </div>


        {showStartModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-100 dark:bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-slate-800 dark:border-slate-700 animate-in zoom-in-95 duration-200">
              <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center gap-3 bg-brand-50 dark:bg-brand-900/20">
                <div className="p-2 bg-brand-100 dark:bg-brand-900/50 rounded-xl text-brand-600 dark:text-brand-400">
                  <Users size={24} />
                </div>
                <h3 className="font-black text-xl text-slate-800 dark:text-white">Operadores do Enfesto</h3>
              </div>

              <div className="p-6 space-y-4">
                <p className="text-slate-600 dark:text-slate-300 font-medium text-sm">
                  Selecione os operadores responsáveis pelo enfesto.
                </p>

                <div className="flex gap-2">
                  <select
                    value={newOperator}
                    onChange={(e) => setNewOperator(e.target.value)}
                    className="flex-1 bg-slate-100 dark:bg-slate-900 dark:bg-slate-100 border-none rounded-xl px-3 py-2.5 text-sm text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-brand-500 outline-none appearance-none"
                  >
                    <option value="">Selecione...</option>
                    {operators.map(op => (
                      <option key={op.id} value={op.name}>{op.name}</option>
                    ))}
                  </select>
                  <button
                    onClick={handleAddOperator}
                    disabled={!newOperator}
                    className="bg-slate-100 dark:bg-slate-900 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 text-white rounded-xl w-11 flex items-center justify-center transition-colors disabled:opacity-50"
                  >
                    <Plus size={18} strokeWidth={3} />
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 min-h-[40px]">
                  {selectedOperators.map((op, idx) => (
                    <span key={idx} className="bg-slate-100 dark:bg-slate-900 dark:bg-slate-700 text-slate-800 dark:text-white dark:text-slate-200 px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-2 border border-slate-200 dark:border-slate-800 dark:border-slate-600">
                      {op}
                      <button onClick={() => handleRemoveOperator(op)} className="text-slate-400 hover:text-red-500"><Trash2 size={14} /></button>
                    </span>
                  ))}
                  {selectedOperators.length === 0 && (
                    <span className="text-slate-400 text-sm italic py-1.5">Nenhum operador selecionado</span>
                  )}
                </div>
              </div>

              <div className="p-6 bg-slate-50 dark:bg-slate-950 dark:bg-slate-100/50 border-t border-slate-100 dark:border-slate-700 flex gap-4">
                <Button
                  variant="secondary"
                  onClick={() => setShowStartModal(false)}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleConfirmStart}
                  className="flex-1"
                  disabled={selectedOperators.length === 0}
                >
                  Confirmar
                </Button>
              </div>
            </div>
          </div>
        )}

        {showCancelModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-100 dark:bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-slate-800 dark:border-slate-700 animate-in zoom-in-95 duration-200">
              <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center gap-3 bg-red-50 dark:bg-red-900/20">
                <div className="p-2 bg-red-100 dark:bg-red-900/50 rounded-xl text-red-600 dark:text-red-400">
                  <AlertTriangle size={24} />
                </div>
                <h3 className="font-black text-xl text-slate-800 dark:text-white">Cancelar Risco</h3>
              </div>

              <div className="p-6 space-y-4">
                <p className="text-slate-600 dark:text-slate-300 font-medium">
                  Tem certeza que deseja cancelar o risco realizado?Todos os dados desta sessão serão perdidos.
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
          <h2 className="text-3xl font-black text-slate-800 dark:text-white">Enfesto</h2>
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
          <RiskConfigSummary sessionData={sessionData} />
        </div>
      )}

      <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 p-8 text-center">
        <div className="mb-4">
          <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Tempo de Enfesto</span>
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
              <h3 className="font-black text-xl text-slate-800 dark:text-white">Finalizar Enfesto</h3>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-slate-600 dark:text-slate-300 font-medium text-sm">
                Confirme o número de camadas realizadas no enfesto.
              </p>

              {(sessionData.blocks || []).length > 1 ? (
                <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                  {(sessionData.blocks || []).map(block => (
                    <div key={block.id} className="flex items-center justify-between bg-slate-50 dark:bg-slate-950 dark:bg-slate-100/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                      <span className="font-bold text-slate-700 dark:text-slate-300 text-sm">{block.name}</span>
                      <div className="flex items-center gap-2">
                        <Input
                          label="Camadas"
                          type="number"
                          value={confirmedLayersMap[block.id] || ''}
                          onChange={(e) => setConfirmedLayersMap({ ...confirmedLayersMap, [block.id]: e.target.value })}
                          className="w-24 text-center font-black text-lg mb-0"
                        />
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-700 mt-2">
                    <span className="font-bold text-slate-500 dark:text-slate-400 text-sm uppercase">Total</span>
                    <span className="font-black text-2xl text-brand-600 dark:text-brand-400">
                      {Object.values(confirmedLayersMap).reduce((sum, val) => sum + (parseInt(val) || 0), 0)}
                    </span>
                  </div>
                </div>
              ) : (
                <div>
                  <Input
                    label="Nº de Camadas"
                    type="number"
                    value={confirmedLayers}
                    onChange={(e) => setConfirmedLayers(e.target.value)}
                    className="text-2xl font-black text-center"
                  />
                </div>
              )}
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
                  let layers = 0;
                  if ((sessionData.blocks || []).length > 1) {
                    layers = Object.values(confirmedLayersMap).reduce((sum, val) => sum + (parseInt(val) || 0), 0);
                  } else {
                    layers = parseInt(confirmedLayers);
                  }

                  if (isNaN(layers) || layers <= 0) return setValidationAlert('Número de camadas inválido.');
                  onFinish(layers);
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
        title="Cancelar Enfesto"
        message="Tem certeza que deseja cancelar o enfesto em andamento? Todos os dados desta sessão serão perdidos."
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
