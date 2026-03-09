import React from 'react';
import { 
  CheckCircle2, ArrowLeft, Hash, 
  ClipboardList, Clock, RotateCcw,
  AlertCircle
} from 'lucide-react';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { SerigrafiaProductionData, SerigrafiaRoundRecord } from '../../../types';

interface PostInputStepProps {
  data: SerigrafiaProductionData;
  rounds: SerigrafiaRoundRecord[];
  qtyProducedInput: string;
  setQtyProducedInput: (val: string) => void;
  onSave: (restartWithConfig?: boolean) => void;
  onBack: () => void;
}

export const PostInputStep: React.FC<PostInputStepProps> = ({
  data,
  rounds,
  qtyProducedInput,
  setQtyProducedInput,
  onSave,
  onBack
}) => {
  const totalRoundsQty = rounds.reduce((acc, r) => acc + r.quantity, 0);
  const totalRounds = rounds.length;

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-300 ease-out">
      <div className="text-center space-y-4">
        <div className="inline-flex p-6 rounded-[2.5rem] bg-brand-500 text-slate-900 dark:text-white shadow-2xl shadow-brand-500/20 mb-4">
          <CheckCircle2 size={64} />
        </div>
        <h2 className="text-4xl font-black font-montserrat text-slate-800 dark:text-white uppercase tracking-tight">Finalizar Produção</h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium">Confirme a quantidade total produzida para a OP <span className="font-black text-slate-900 dark:text-white">{Array.isArray(data.opNumber) ? data.opNumber.join(', ') : data.opNumber}</span></p>
      </div>

      <div className="bg-white dark:bg-slate-950 dark:bg-slate-100 p-10 rounded-[3rem] border-2 border-slate-100 dark:border-slate-800 shadow-xl space-y-8">
        {/* Resumo Rápido */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-950 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-2 text-slate-400 mb-1">
              <ClipboardList size={14} />
              <span className="text-[10px] font-black uppercase tracking-widest">Rodadas</span>
            </div>
            <p className="text-2xl font-black text-slate-800 dark:text-white">{totalRounds}</p>
          </div>
          <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-950 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-2 text-slate-400 mb-1">
              <RotateCcw size={14} />
              <span className="text-[10px] font-black uppercase tracking-widest">Soma Rodadas</span>
            </div>
            <p className="text-2xl font-black text-brand-500">{totalRoundsQty}</p>
          </div>
        </div>

        <div className="space-y-6">
          <Input
            label="Quantidade Total Produzida"
            type="number"
            value={qtyProducedInput}
            onChange={(e) => setQtyProducedInput(e.target.value)}
            placeholder="Digite a quantidade final"
            icon={<Hash size={24} />}
            className="text-3xl font-black py-8"
          />

          <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl flex items-start gap-3">
            <AlertCircle className="text-amber-500 shrink-0 mt-0.5" size={18} />
            <p className="text-xs font-bold text-amber-600 dark:text-amber-400 leading-relaxed">
              A quantidade sugerida é baseada na soma de todas as rodadas registradas. Verifique se houve perdas ou peças extras antes de salvar.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-4">
          <Button 
            onClick={() => onSave(false)}
            className="w-full py-6 rounded-[2rem] text-xl font-black uppercase tracking-widest shadow-2xl shadow-brand-500/30 flex items-center justify-center gap-4 group"
          >
            <CheckCircle2 size={28} className="group-hover:scale-110 transition-transform" />
            Salvar e Finalizar
          </Button>

          <Button 
            onClick={() => onSave(true)}
            variant="outline"
            className="w-full py-6 rounded-[2rem] text-lg font-black uppercase tracking-widest border-2 border-slate-200 dark:border-slate-800 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-950 dark:hover:bg-slate-200 flex items-center justify-center gap-3 group"
          >
            <RotateCcw size={24} className="group-hover:rotate-180 transition-transform duration-500" />
            Reiniciar com Mesma Config
          </Button>
          
          <button 
            onClick={onBack}
            className="w-full py-4 text-sm font-black text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 uppercase tracking-widest flex items-center justify-center gap-2 transition-colors"
          >
            <ArrowLeft size={16} /> Voltar para o Cronômetro
          </button>
        </div>
      </div>
    </div>
  );
};
