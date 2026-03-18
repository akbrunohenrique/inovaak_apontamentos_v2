import React, { useState, useMemo } from 'react';
import { User, FileText, Package, Scissors, ArrowLeft, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { Operator, Product } from '../../../services/configService';
import { Input } from '../../../components/Input';

interface DemandSetupStepProps {
  operators: Operator[];
  products: Product[];
  onStart: (data: {
    requesterName: string;
    opNumbers: string[];
    productNames: string[];
  }) => void;
  onCancel: () => void;
}

export const DemandSetupStep: React.FC<DemandSetupStepProps> = ({
  operators,
  products,
  onStart,
  onCancel
}) => {
  const [requesterName, setRequesterName] = useState('');

  // OPs
  const [newExecucao, setNewOp] = useState('');
  const [opNumbers, setOpNumbers] = useState<string[]>([]);

  // Produtos
  const [selectedProductOption, setSelectedProductOption] = useState('');
  const [productNames, setProductNames] = useState<string[]>([]);

  const handleAddOP = () => {
    if (newExecucao.trim() && !opNumbers.includes(newExecucao.trim())) {
      setOpNumbers(prev => [...prev, newExecucao.trim()]);
      setNewOp('');
    }
  };

  const handleRemoveOP = (index: number) => {
    setOpNumbers(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddProduct = () => {
    if (selectedProductOption && !productNames.includes(selectedProductOption)) {
      setProductNames(prev => [...prev, selectedProductOption]);
      setSelectedProductOption('');
    }
  };

  const handleRemoveProduct = (index: number) => {
    setProductNames(prev => prev.filter((_, i) => i !== index));
  };

  const canProceed = requesterName && opNumbers.length > 0 && productNames.length > 0;

  const handleConfirm = () => {
    if (!canProceed) return;
    onStart({
      requesterName,
      opNumbers,
      productNames,
    });
  };

  return (
    <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onCancel} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-900 dark:hover:bg-slate-200 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-3xl font-black text-slate-800 dark:text-white">Novo Plano de Corte</h2>
      </div>

      <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-[2.5rem] shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Solicitante */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">
              <User size={14} /> Solicitante
            </label>
            <select
              value={requesterName}
              onChange={(e) => setRequesterName(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 dark:bg-slate-100 border-2 border-slate-100 dark:border-slate-700 rounded-2xl px-4 py-3 font-bold focus:border-brand-500 outline-none transition-all"
            >
              <option value="">Selecione o solicitante...</option>
              {operators.map(op => (
                <option key={op.id} value={op.name}>{op.name}</option>
              ))}
            </select>
          </div>

          {/* OPs */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">
              <FileText size={14} /> Números da OP
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={newExecucao}
                onChange={(e) => setNewOp(e.target.value)}
                placeholder="Ex: 12345"
                className="w-full bg-slate-50 dark:bg-slate-950 dark:bg-slate-100 border-2 border-slate-100 dark:border-slate-700 rounded-2xl px-4 py-3 font-bold focus:border-brand-500 outline-none transition-all placeholder:text-slate-400"
                onKeyPress={(e) => e.key === 'Enter' && handleAddOP()}
              />
              <button
                onClick={handleAddOP}
                disabled={!newExecucao.trim()}
                className="bg-brand-500 hover:bg-brand-600 disabled:bg-slate-200 disabled:text-slate-400 text-slate-900 dark:text-white rounded-2xl w-14 flex items-center justify-center transition-colors"
                title="Adicionar OP"
              >
                <Plus size={24} strokeWidth={3} />
              </button>
            </div>
            {opNumbers.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3 p-3 bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                {opNumbers.map((op, idx) => (
                  <span key={idx} className="bg-white dark:bg-slate-950 dark:bg-slate-700 text-slate-700 dark:text-slate-300 dark:text-slate-200 px-3 py-1.5 rounded-xl text-sm font-black flex items-center gap-2 border border-slate-200 dark:border-slate-800 dark:border-slate-600 shadow-sm">
                    #{op}
                    <button onClick={() => handleRemoveOP(idx)} className="text-slate-400 hover:text-red-500 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {/* Produto */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">
              <Package size={14} /> Produtos
            </label>
            <div className="flex gap-2">
              <select
                value={selectedProductOption}
                onChange={(e) => setSelectedProductOption(e.target.value)}
                className="flex-1 bg-slate-50 dark:bg-slate-950 dark:bg-slate-100 border-2 border-slate-100 dark:border-slate-700 rounded-2xl px-4 py-3 font-bold focus:border-brand-500 outline-none transition-all"
              >
                <option value="">Selecione o produto...</option>
                {products.filter(p => !productNames.includes(p.name)).map(p => (
                  <option key={p.id} value={p.name}>{p.name}</option>
                ))}
              </select>
              <button
                onClick={handleAddProduct}
                disabled={!selectedProductOption}
                className="bg-brand-500 hover:bg-brand-600 disabled:bg-slate-200 disabled:text-slate-400 text-slate-900 dark:text-white rounded-2xl w-14 flex items-center justify-center transition-colors"
                title="Adicionar Produto"
              >
                <Plus size={24} strokeWidth={3} />
              </button>
            </div>
            {productNames.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3 p-3 bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                {productNames.map((prod, idx) => (
                  <span key={idx} className="bg-white dark:bg-slate-950 dark:bg-slate-700 text-slate-700 dark:text-slate-300 dark:text-slate-200 px-3 py-1.5 rounded-xl text-sm font-black flex items-center gap-2 border border-slate-200 dark:border-slate-800 dark:border-slate-600 shadow-sm">
                    {prod}
                    <button onClick={() => handleRemoveProduct(idx)} className="text-slate-400 hover:text-red-500 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>


        {/* Botão de Confirmação */}
        {canProceed && (
          <div className="flex justify-center pt-6 border-t border-slate-100 dark:border-slate-700 animate-in fade-in zoom-in-95">
            <button
              onClick={handleConfirm}
              className="bg-brand-500 hover:bg-brand-600 text-slate-900 dark:text-white font-black px-12 py-5 rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center gap-3 group"
            >
              <CheckCircle2 size={24} />
              CRIAR PLANO
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
