import React, { useState, useEffect } from 'react';
import { PackageCheck, Edit, RotateCcw, ArrowLeft, Plus, X, Play } from 'lucide-react';
import { ProductionContext, TaskInput } from '../../../types';
import { Input } from '../../../components/Input';
import { EXECUTION_GROUPS } from '../constants';
import { Operator, Product, SizeGrid } from '../../../services/configService';
import { ConfirmSetupModal } from './ConfirmSetupModal';

interface SetupStepProps {
  activeGroupId: string;
  context: ProductionContext;
  task: TaskInput;
  bundleCount: number;
  updateContext: (updates: Partial<ProductionContext>) => void;
  updateTask: (updates: Partial<TaskInput>) => void;
  onStart: () => void;
  onBack: () => void;
  onClear: () => void;
  onEditSelection: () => void;
  operators: Operator[];
  productsList: Product[];
  sizesData: SizeGrid[];
}

export const SetupStep: React.FC<SetupStepProps> = ({
  activeGroupId,
  context,
  task,
  bundleCount,
  updateContext,
  updateTask,
  onStart,
  onBack,
  onClear,
  onEditSelection,
  operators,
  productsList,
  sizesData
}) => {
  // Estado local para inputs de UI que não precisam ir pro estado global até serem confirmados/blur
  const [layoutInput, setLayoutInput] = useState('');
  const [opInput, setOpInput] = useState('');
  const [customOperator, setCustomOperator] = useState('');
  const [selectedOperatorOption, setSelectedOperatorOption] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isQuickChange, setIsQuickChange] = useState(bundleCount > 0);

  const LAYOUT_SUGGESTIONS = Array.from({ length: 30 }, (_, i) => (i + 1).toString().padStart(2, '0'));

  // Reset quick change if bundleCount becomes 0
  useEffect(() => {
    if (bundleCount === 0) setIsQuickChange(false);
    else setIsQuickChange(true);
  }, [bundleCount]);

  // Sincroniza estado local do operador com o context global ao montar
  useEffect(() => {
    if (context.operatorName) {
      const known = operators.find(o => o.name === context.operatorName);
      if (known) {
        setSelectedOperatorOption(known.name);
      } else {
        setSelectedOperatorOption('OUTRO');
        setCustomOperator(context.operatorName);
      }
    } else {
      setSelectedOperatorOption('');
      setCustomOperator('');
    }
  }, [context.operatorName, operators]);

  const handleOperatorChange = (val: string) => {
    setSelectedOperatorOption(val);
    if (val !== 'OUTRO') {
      updateContext({ operatorName: val });
      setCustomOperator('');
    } else {
      updateContext({ operatorName: '' });
    }
  };

  const handleCustomOperatorBlur = () => {
    if (selectedOperatorOption === 'OUTRO') {
      updateContext({ operatorName: customOperator });
    }
  };

  const handleAddOp = () => {
    if (!opInput.trim()) return;
    const currentOps = Array.isArray(context.opNumber) ? context.opNumber : (context.opNumber ? [context.opNumber] : []);
    if (currentOps.includes(opInput.trim())) return alert("OP já adicionada.");

    updateContext({
      opNumber: [...currentOps, opInput.trim()]
    });
    setOpInput('');
  };

  const handleRemoveOp = (op: string) => {
    const currentOps = Array.isArray(context.opNumber) ? context.opNumber : (context.opNumber ? [context.opNumber] : []);
    updateContext({
      opNumber: currentOps.filter(o => o !== op)
    });
  };

  const handleAddLayout = () => {
    if (!layoutInput.trim()) return;
    const currentLayouts = Array.isArray(context.layoutNumber) ? context.layoutNumber : [];
    if (currentLayouts.includes(layoutInput.trim())) return alert("Layout já adicionado.");

    updateContext({
      layoutNumber: [...currentLayouts, layoutInput.trim()]
    });
    setLayoutInput('');
  };

  const handleRemoveLayout = (layout: string) => {
    const currentLayouts = Array.isArray(context.layoutNumber) ? context.layoutNumber : [];
    updateContext({
      layoutNumber: currentLayouts.filter(l => l !== layout)
    });
  };

  const toggleLayout = (layout: string) => {
    const currentLayouts = Array.isArray(context.layoutNumber) ? context.layoutNumber : [];
    if (currentLayouts.includes(layout)) {
      handleRemoveLayout(layout);
    } else {
      updateContext({ layoutNumber: [...currentLayouts, layout] });
    }
  };

  const handleStartClick = () => {
    if (!context.opNumber) return alert("Preencha a OP");
    if (!context.operatorName) return alert("Selecione o Operador");
    if (!task.quantity || task.quantity <= 0) return alert("Quantidade inválida");

    setShowConfirmModal(true);
  };

  const confirmStart = () => {
    setShowConfirmModal(false);
    onStart();
  };

  const isSizeSelected = !!task.size;

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-300 ease-out">
      <div className="flex justify-between items-center gap-2 mb-2 px-1 pl-4 md:pl-1">
        <div className="flex-1">
          <h2 className="text-lg md:text-2xl font-black text-gray-800 dark:text-white tracking-tight leading-tight flex items-center gap-2">
            Preparação
            {bundleCount > 0 && (
              <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 px-2 py-0.5 rounded-full text-[10px] md:text-xs font-black align-middle border border-emerald-200 dark:border-emerald-800">
                <PackageCheck className="h-3 w-3" /> {bundleCount}
              </span>
            )}
          </h2>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            {EXECUTION_GROUPS.find(g => g.id === activeGroupId)?.label}
          </span>
        </div>

        <div className="flex gap-1.5">
          <button
            onClick={onEditSelection}
            className="bg-blue-50 border border-blue-200 text-blue-600 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-300 p-2 md:px-4 rounded-lg text-[10px] font-bold shadow-sm active:bg-blue-100 hover:bg-blue-100 transition-colors flex items-center gap-1"
            title="Alterar Operação ou Máquina"
          >
            <Edit className="h-4 w-4" /> <span className="hidden md:inline">EDITAR</span>
          </button>

          <button onClick={onClear} className="bg-white dark:bg-slate-950 border border-red-200 text-red-500 dark:bg-slate-800 dark:border-red-900 dark:text-red-400 p-2 md:px-4 rounded-lg text-[10px] font-bold shadow-sm active:bg-red-50 hover:bg-red-50 transition-colors flex items-center gap-1">
            <RotateCcw className="h-4 w-4" /> <span className="hidden md:inline">LIMPAR</span>
          </button>
          <button onClick={onBack} className="bg-white dark:bg-slate-950 border border-gray-200 text-gray-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 p-2 md:px-4 rounded-lg text-[10px] font-bold shadow-sm active:bg-gray-50 hover:bg-gray-100 transition-colors flex items-center gap-1">
            <ArrowLeft className="h-4 w-4" /> <span className="hidden md:inline">PAINEL</span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 p-4 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] shadow-xl border-t-4 border-brand-500 relative flex-1 flex flex-col justify-between">

        {isQuickChange ? (
          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg text-emerald-600 dark:text-emerald-400">
                  <PackageCheck size={20} />
                </div>
                <div>
                  <h3 className="font-black text-slate-800 dark:text-white uppercase tracking-tight">Próximo Atado</h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">Mantendo OP e Produto</p>
                </div>
              </div>
              <button
                onClick={() => setIsQuickChange(false)}
                className="text-[10px] font-black text-brand-600 hover:text-brand-700 uppercase tracking-widest border-b border-brand-600"
              >
                Alterar Produto/OP
              </button>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 dark:bg-slate-100/50 rounded-2xl p-4 border border-slate-100 dark:border-slate-700 mb-6 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">OPs</span>
                <span className="font-black text-slate-700 dark:text-slate-300 dark:text-slate-200">{(Array.isArray(context.opNumber) ? context.opNumber : [context.opNumber]).join(', ')}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Produto</span>
                <span className="font-black text-slate-700 dark:text-slate-300 dark:text-slate-200 truncate max-w-[200px]">{context.productName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Layouts</span>
                <span className="font-black text-slate-700 dark:text-slate-300 dark:text-slate-200">{(Array.isArray(context.layoutNumber) ? context.layoutNumber : []).join(', ')}</span>
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-center">
              <div className="p-4 md:p-8 bg-brand-50 rounded-3xl border border-brand-100 shadow-inner dark:bg-slate-700 dark:border-slate-600">
                <label className="block text-xs md:text-sm font-black text-brand-600 dark:text-brand-400 uppercase mb-4 text-center tracking-widest">Informe Tamanho e Quantidade</label>

                <div className="flex flex-col gap-6 items-center justify-center">
                  <div className="flex justify-center gap-2 flex-wrap">
                    {sizesData.flatMap(grid => grid.grid).filter((v, i, a) => a.indexOf(v) === i).map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => updateTask({ size: s })}
                        className={`w-12 h-12 md:w-16 md:h-16 rounded-2xl font-black text-sm md:text-lg border transition-all ${task.size === s
                          ? 'bg-brand-600 border-brand-600 text-white shadow-lg scale-110'
                          : 'bg-white dark:bg-slate-950 dark:bg-slate-800 text-gray-400 dark:text-slate-500 border-gray-200 dark:border-slate-600 hover:border-brand-200 dark:hover:border-slate-500'
                          }`}
                      >
                        {s === 'Único' ? 'UN' : s}
                      </button>
                    ))}
                  </div>

                  <div className="w-full max-w-xs text-center">
                    <label className="block text-xs font-black text-brand-600 dark:text-brand-400 uppercase mb-2 tracking-widest">Quantidade do Atado</label>
                    <input
                      type="number"
                      min="0"
                      autoFocus
                      inputMode="numeric"
                      placeholder={isSizeSelected ? "0" : "-"}
                      disabled={!isSizeSelected}
                      className={`w-full text-center text-5xl md:text-6xl font-black rounded-3xl py-4 outline-none transition-all shadow-xl border-4
                        ${isSizeSelected
                          ? 'text-brand-700 dark:text-brand-400 bg-white dark:bg-slate-950 dark:bg-slate-800 border-brand-200 dark:border-slate-600 focus:ring-4 focus:ring-brand-100 focus:border-brand-500'
                          : 'text-gray-300 dark:text-slate-600 bg-gray-100 dark:bg-slate-100 border-gray-200 dark:border-slate-700 cursor-not-allowed'
                        }
                      `}
                      value={task.quantity || ''}
                      onChange={e => {
                        const val = parseInt(e.target.value);
                        if (e.target.value === '') {
                          updateTask({ quantity: 0 });
                          return;
                        }
                        updateTask({ quantity: Math.max(0, isNaN(val) ? 0 : val) });
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex gap-2 mb-3 md:mb-6 text-sm md:text-base bg-gray-50 dark:bg-slate-700 p-2 rounded-xl border border-gray-100 dark:border-slate-600">
              <div className="flex-1 text-center border-r border-gray-200 dark:border-slate-600">
                <span className="text-[9px] md:text-[10px] font-black text-gray-400 dark:text-slate-400 uppercase">OPERAÇÃO</span>
                <div className="flex flex-wrap justify-center gap-1 mt-0.5">
                  {context.applications.map((app, idx) => (
                    <span key={idx} className="bg-white dark:bg-slate-950 dark:bg-white border border-gray-200 dark:border-slate-500 px-2 py-0.5 rounded-md text-[10px] font-bold text-brand-700 dark:text-brand-300 shadow-sm">
                      {app === 'Outras' && context.applicationCustom ? context.applicationCustom : app}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex-1 text-center">
                <span className="text-[9px] md:text-[10px] font-black text-gray-400 dark:text-slate-400 uppercase">MÁQUINA</span>
                <p className="font-black text-gray-800 dark:text-white leading-tight mt-0.5 text-sm md:text-base">{context.machine}</p>
              </div>
            </div>

            <div className="space-y-2 md:space-y-4 flex-1">
              <div className="grid grid-cols-2 gap-2 md:gap-3">
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-slate-400 mb-2 ml-1 uppercase tracking-wider">
                    Operador
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {operators.map((op) => (
                      <button
                        key={op.id}
                        onClick={() => handleOperatorChange(op.name)}
                        className={`px-3 py-2 rounded-xl text-sm font-bold transition-all border ${selectedOperatorOption === op.name
                          ? 'bg-brand-600 text-white border-brand-600 shadow-md scale-105'
                          : 'bg-white dark:bg-slate-950 text-gray-700 border-gray-200 hover:border-brand-300 hover:bg-brand-50 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-300'
                          }`}
                      >
                        {op.name}
                      </button>
                    ))}
                    <button
                      onClick={() => handleOperatorChange('OUTRO')}
                      className={`px-3 py-2 rounded-xl text-sm font-bold transition-all border ${selectedOperatorOption === 'OUTRO'
                        ? 'bg-brand-600 text-white border-brand-600 shadow-md scale-105'
                        : 'bg-white dark:bg-slate-950 text-gray-700 border-gray-200 hover:border-brand-300 hover:bg-brand-50 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-300'
                        }`}
                    >
                      Outro
                    </button>
                  </div>
                  {selectedOperatorOption === 'OUTRO' && (
                    <div className="mt-2 animate-in fade-in slide-in-from-top-2">
                      <Input
                        label="Nome do Operador"
                        placeholder="Nome Completo"
                        value={customOperator}
                        onChange={e => {
                          setCustomOperator(e.target.value);
                          updateContext({ operatorName: e.target.value });
                        }}
                        onBlur={handleCustomOperatorBlur}
                        className="bg-brand-50 border-brand-200 dark:bg-slate-700 dark:border-slate-600 py-1.5 text-sm mb-0"
                      />
                    </div>
                  )}
                </div>

                <div className="col-span-2 md:col-span-1 flex flex-col">
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-slate-400 mb-1 ml-1 uppercase tracking-wider">
                    Nº OP
                  </label>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <Input
                        label=""
                        type="number"
                        className="mb-0 text-base py-1.5"
                        value={opInput}
                        onChange={e => setOpInput(e.target.value.replace(/\D/g, ''))}
                        placeholder="12345"
                        onKeyDown={(e) => e.key === 'Enter' && handleAddOp()}
                      />
                    </div>
                    <button
                      onClick={handleAddOp}
                      className="bg-brand-600 text-white p-1.5 rounded-lg hover:bg-brand-700 transition-colors h-[38px] mt-0.5 flex items-center justify-center w-10"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-1 min-h-[24px]">
                    {(Array.isArray(context.opNumber) ? context.opNumber : (context.opNumber ? [context.opNumber] : [])).map((op, idx) => (
                      <span key={idx} className="bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 border border-brand-100 dark:border-brand-800 animate-in zoom-in">
                        {op}
                        <button onClick={() => handleRemoveOp(op)} className="text-brand-400 hover:text-red-500">
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="col-span-2 md:col-span-1">
                  <Input
                    label="Produto"
                    placeholder="Descrição..."
                    value={context.productName}
                    onChange={e => updateContext({ productName: e.target.value })}
                    className="mb-0 text-base py-1.5"
                    list="products-list-acab"
                  />
                  <datalist id="products-list-acab">
                    {productsList.map(p => (
                      <option key={p.id} value={p.name} />
                    ))}
                  </datalist>
                </div>

                {/* Layouts Multiplos */}
                <div className="col-span-2 flex flex-col">
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-slate-400 mb-1 ml-1 uppercase tracking-wider">
                    Layouts
                  </label>

                  {/* Sugestões de Layout */}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {LAYOUT_SUGGESTIONS.map(layout => {
                      const isSelected = (Array.isArray(context.layoutNumber) ? context.layoutNumber : []).includes(layout);
                      return (
                        <button
                          key={layout}
                          onClick={() => toggleLayout(layout)}
                          className={`w-8 h-8 rounded-lg text-xs font-bold transition-all border flex items-center justify-center ${isSelected
                            ? 'bg-yellow-400 text-yellow-900 border-yellow-500 shadow-sm scale-105'
                            : 'bg-white dark:bg-slate-950 text-gray-600 border-gray-200 hover:border-yellow-400 hover:bg-yellow-50 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-300'
                            }`}
                        >
                          {layout}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex gap-2">
                    <div className="flex-1">
                      <Input
                        label=""
                        type="number"
                        className="mb-0 text-base py-1.5"
                        value={layoutInput}
                        onChange={e => setLayoutInput(e.target.value.replace(/\D/g, ''))}
                        placeholder="Add..."
                        onKeyDown={(e) => e.key === 'Enter' && handleAddLayout()}
                      />
                    </div>
                    <button
                      onClick={handleAddLayout}
                      className="bg-brand-600 text-white p-1.5 rounded-lg hover:bg-brand-700 transition-colors h-[38px] mt-0.5 flex items-center justify-center w-10"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-1 min-h-[24px]">
                    {(Array.isArray(context.layoutNumber) ? context.layoutNumber : []).map((layout, idx) => (
                      <span key={idx} className="bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 border border-brand-100 dark:border-brand-800 animate-in zoom-in">
                        {layout}
                        <button onClick={() => handleRemoveLayout(layout)} className="text-brand-400 hover:text-red-500">
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {context.applications.includes('Outras') && (
                  <div className="col-span-2 animate-in fade-in slide-in-from-top-2">
                    <Input
                      label="Especifique Operação"
                      placeholder="Ex: Pregar Ilhós..."
                      value={context.applicationCustom}
                      onChange={e => updateContext({ applicationCustom: e.target.value })}
                      className="mb-0 bg-brand-50 border-brand-200 dark:bg-slate-700 dark:border-slate-600 py-1.5 text-sm"
                    />
                  </div>
                )}

                <div className="col-span-2">
                  <Input
                    label="Observação (Opcional)"
                    placeholder="Detalhes adicionais..."
                    value={context.observations || ''}
                    onChange={e => updateContext({ observations: e.target.value })}
                    className="mb-0 text-sm py-1.5"
                  />
                </div>
              </div>

              <div className="p-2 md:p-4 bg-brand-50 rounded-xl md:rounded-2xl border border-brand-100 shadow-inner mt-2 dark:bg-slate-700 dark:border-slate-600">
                <label className="block text-[10px] md:text-xs font-black text-brand-600 dark:text-brand-400 uppercase mb-2 text-center tracking-widest">Tamanho e Quantidade</label>

                <div className="flex flex-col md:flex-row gap-3 md:gap-4 items-center justify-center">
                  <div className="flex justify-center gap-1.5 flex-wrap">
                    {sizesData.flatMap(grid => grid.grid).filter((v, i, a) => a.indexOf(v) === i).map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => updateTask({ size: s })}
                        className={`w-9 h-9 md:w-12 md:h-12 rounded-lg md:rounded-xl font-black text-xs md:text-sm border transition-all ${task.size === s
                          ? 'bg-brand-600 border-brand-600 text-white shadow-lg scale-105'
                          : 'bg-white dark:bg-slate-950 dark:bg-slate-800 text-gray-400 dark:text-slate-500 border-gray-200 dark:border-slate-600 hover:border-brand-200 dark:hover:border-slate-500'
                          }`}
                      >
                        {s === 'Único' ? 'UN' : s}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 md:gap-3 w-full md:w-auto">
                    {task.size === 'Único' && (
                      <div className="flex-1 md:w-24 animate-in zoom-in duration-200">
                        <Input
                          label="Tam. Esp."
                          placeholder="Digite..."
                          value={task.sizeCustom || ''}
                          onChange={e => updateTask({ sizeCustom: e.target.value })}
                          className="mb-0 text-center text-sm py-1.5"
                          style={{ textAlign: 'center' }}
                        />
                      </div>
                    )}

                    <div className="flex-1 md:w-32 text-center">
                      <label className="block text-[9px] font-black text-brand-600 dark:text-brand-400 uppercase mb-1">Qtd Plan.</label>
                      <input
                        type="number"
                        min="0"
                        inputMode="numeric"
                        placeholder={isSizeSelected ? "0" : "-"}
                        disabled={!isSizeSelected}
                        className={`w-full text-center text-2xl md:text-3xl font-black rounded-lg md:rounded-xl py-1.5 md:py-2 outline-none transition-all shadow-md border-2
                             ${isSizeSelected
                            ? 'text-brand-700 dark:text-brand-400 bg-white dark:bg-slate-950 dark:bg-slate-800 border-brand-200 dark:border-slate-600 focus:ring-2 focus:ring-brand-100 focus:border-brand-500'
                            : 'text-gray-300 dark:text-slate-600 bg-gray-100 dark:bg-slate-100 border-gray-200 dark:border-slate-700 cursor-not-allowed placeholder:text-lg placeholder:font-bold'
                          }
                           `}
                        value={task.quantity || ''}
                        onChange={e => {
                          const val = parseInt(e.target.value);
                          if (e.target.value === '') {
                            updateTask({ quantity: 0 });
                            return;
                          }
                          updateTask({ quantity: Math.max(0, isNaN(val) ? 0 : val) });
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        <button
          type="button"
          onClick={handleStartClick}
          className="mt-3 md:mt-4 w-full h-14 md:h-16 bg-brand-600 hover:bg-brand-700 text-white rounded-xl md:rounded-2xl text-lg md:text-xl font-black shadow-lg hover:-translate-y-1 active:scale-95 transition-all flex items-center justify-center gap-2 md:gap-3"
        >
          <Play className="h-5 w-5 md:h-6 md:w-6 fill-current" /> INICIAR
        </button>
      </div>

      {/* Modal de Confirmação */}
      <ConfirmSetupModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={confirmStart}
        context={context}
        task={task}
      />
    </div>
  );
};