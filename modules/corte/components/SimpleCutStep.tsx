import React, { useState, useEffect, useMemo } from 'react';
import { PlayCircle, Pause, CheckCircle2, AlertTriangle, Users, Scissors } from 'lucide-react';
import { CorteProductionData, CorteSimpleExecution, CortePauseRecord } from '../../../types';
import { Product } from '../../../services/configService';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { TimerDisplay } from './TimerDisplay';
import { PauseModal } from './PauseModal';
import { ConfirmModal } from '../../../components/ConfirmModal';
import { AlertModal } from '../../../components/AlertModal';

interface SimpleCutStepProps {
  machineId: string;
  sessionData: CorteProductionData;
  execution?: CorteSimpleExecution;
  onStart: (part: string, quantity: number) => void;
  onPause: (reason: string, customStartTime?: number) => void;
  onResume: () => void;
  onFinish: (confirmedPieces: number) => void;
  onCancel: () => void;
  onReturnToHub?: () => void;
  frozenTime: number | null;
  setFrozenTime: (time: number | null) => void;
  pauseReasons: import('../../../services/configService').PauseReasonConfig[];
  productsList: Product[];
}

export const SimpleCutStep: React.FC<SimpleCutStepProps> = ({
  machineId,
  sessionData,
  execution,
  onStart,
  onPause,
  onResume,
  onFinish,
  onCancel,
  onReturnToHub,
  frozenTime,
  setFrozenTime,
  pauseReasons,
  productsList
}) => {
  const [selectedPart, setSelectedPart] = useState('');
  const [quantity, setQuantity] = useState('');
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [confirmedPieces, setConfirmedPieces] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [validationAlert, setValidationAlert] = useState<string | null>(null);

  // Find the product to get its mold parts
  const moldParts = useMemo(() => {
    let parts: string[] = [];
    if (sessionData.selectedParts && sessionData.selectedParts.length > 0) {
      parts = sessionData.selectedParts;
    } else {
      const matchedProduct = productsList.find((p: Product) => sessionData.products.includes(p.name));
      parts = matchedProduct?.moldParts ? matchedProduct.moldParts.split(',').map((p: string) => p.trim()) : [];
    }
    return ['Peça Completa', ...parts];
  }, [sessionData.selectedParts, sessionData.products, productsList]);

  if (!execution?.startTime) {
    return (
      <div className="max-w-2xl mx-auto mt-10 text-center animate-in fade-in slide-in-from-bottom-4">
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="p-3 bg-brand-500/10 rounded-2xl text-brand-500">
            <Scissors size={32} />
          </div>
          <div className="text-left">
            <h2 className="text-3xl font-black text-slate-800 dark:text-white">Corte Simples</h2>
            <p className="text-slate-500 dark:text-slate-400">Execução rápida para partes específicas</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 mb-8 space-y-6 text-left">
          {sessionData.products && sessionData.products.length > 0 && (
            <div className="bg-slate-50 dark:bg-slate-950 dark:bg-slate-100/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Produto Pai</label>
              <div className="text-xl font-black text-slate-800 dark:text-white uppercase">{sessionData.products.join(', ')}</div>
            </div>
          )}
          <div>
            <label className="block text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3 ml-1">Selecione a Parte</label>
            <div className="flex flex-wrap gap-2">
              {moldParts.length > 0 ? (
                moldParts.map((part: string) => (
                  <button
                    key={part}
                    onClick={() => setSelectedPart(part)}
                    className={`px-4 py-2 rounded-xl font-bold transition-all border ${selectedPart === part ? 'bg-brand-500 border-brand-500 text-slate-900 dark:text-white shadow-lg' : 'bg-slate-100 dark:bg-slate-900 dark:bg-slate-700 text-slate-500 dark:text-slate-400 border-transparent hover:bg-slate-200 dark:hover:bg-slate-800 dark:hover:bg-slate-600'}`}
                  >
                    {part}
                  </button>
                ))
              ) : (
                <Input
                  label=""
                  placeholder="Digite a parte (ex: Gola, Punho...)"
                  value={selectedPart}
                  onChange={(e) => setSelectedPart(e.target.value)}
                  className="w-full"
                />
              )}
            </div>
          </div>

          <Input
            label="Quantidade"
            type="number"
            placeholder="Ex: 100"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="text-xl font-bold"
          />
        </div>

        <button
          onClick={() => {
            if (!selectedPart) return setValidationAlert('Selecione ou digite a parte.');
            if (!quantity || parseInt(quantity) <= 0) return setValidationAlert('Informe uma quantidade válida.');
            onStart(selectedPart, parseInt(quantity));
          }}
          className="w-full bg-brand-500 hover:bg-brand-600 text-slate-900 dark:text-white font-black text-2xl py-6 rounded-3xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all flex items-center justify-center gap-4"
        >
          <PlayCircle size={40} />
          INICIAR CORTE SIMPLES
        </button>

        <button onClick={() => onCancel()} className="mt-8 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 font-bold uppercase tracking-widest text-sm py-2">
          Cancelar e Voltar
        </button>

        <AlertModal
          isOpen={!!validationAlert}
          title="Atenção"
          message={validationAlert || ''}
          onClose={() => setValidationAlert(null)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-24 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-white">Corte Simples: <span className="text-brand-500">{execution?.part || 'N/A'}</span></h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            {sessionData.products && sessionData.products.length > 0 && `${sessionData.products.join(', ')} • `}
            OPs: {sessionData.opNumbers.join(', ')} • Qtd: {execution?.quantity || 0}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {onReturnToHub && (
            <button onClick={onReturnToHub} className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-400 dark:hover:text-slate-300 font-bold text-sm uppercase tracking-widest px-4 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 dark:hover:bg-slate-200 transition-colors">
              Voltar ao Hub
            </button>
          )}
          <button onClick={() => setShowCancelModal(true)} className="text-red-500 hover:text-red-600 font-bold text-sm uppercase tracking-widest px-4 py-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
            Cancelar Corte
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 p-8 text-center">
        <div className="mb-4">
          <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Tempo de Execução</span>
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
            onClick={() => {
              setConfirmedPieces(execution.quantity.toString());
              setShowFinishModal(true);
            }}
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
                Confirme a quantidade realizada.
              </p>

              <div>
                <Input
                  label="Quantidade Final"
                  type="number"
                  value={confirmedPieces}
                  onChange={(e) => setConfirmedPieces(e.target.value)}
                  className="text-2xl font-black text-center"
                />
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
                  if (isNaN(pieces) || pieces <= 0) return setValidationAlert('Quantidade inválida.');
                  onFinish(pieces);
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

      <ConfirmModal
        isOpen={showCancelModal}
        title="Cancelar Corte"
        message="Tem certeza que deseja cancelar o corte simples em andamento?"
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
