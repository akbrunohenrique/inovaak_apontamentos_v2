import React, { useState } from 'react';
import { PlayCircle, ArrowLeft, AlertTriangle, CheckCircle2, Trash2, Plus, ChevronRight, ChevronLeft } from 'lucide-react';
import { CorteProductionData } from '../../../types';
import { Operator, Product } from '../../../services/configService';
import { Button } from '../../../components/Button';
import { AlertModal } from '../../../components/AlertModal';
import { ConfirmModal } from '../../../components/ConfirmModal';
import { ProgressiveColorSelector } from './ProgressiveColorSelector';
import { useRisco } from './risco/useRisco';
import { RiscoGridEditor } from './risco/RiscoGridEditor';
import { RiscoBlockEditor } from './risco/RiscoBlockEditor';

interface RiscoStepProps {
  machineId: string;
  sessionData: CorteProductionData;
  isStarted: boolean;
  onStart: (data: CorteProductionData) => void;
  onFinish: (data: CorteProductionData) => void;
  onSave: (data: CorteProductionData) => void;
  onCancel: () => void;
  operators: Operator[];
  productsList: Product[];
  sizesData: import('../../../services/configService').SizeGrid[];
  fabricColorCategories: import('../../../services/configService').FabricColorCategory[];
  fabricColors: import('../../../services/configService').FabricColor[];
  fabricColorVariations: import('../../../services/configService').FabricColorVariation[];
}

export const RiscoStep: React.FC<RiscoStepProps> = ({
  machineId,
  sessionData,
  isStarted,
  onStart,
  onFinish,
  onSave,
  onCancel,
  operators,
  productsList,
  sizesData,
  fabricColorCategories,
  fabricColors,
  fabricColorVariations
}) => {
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const steps = [
    { id: 1, title: 'Identificação' },
    { id: 2, title: 'Matéria Prima' },
    { id: 3, title: 'Grade' },
    { id: 4, title: 'Encaixe' },
    { id: 5, title: 'Blocos' },
    { id: 6, title: 'Resumo' },
    { id: 7, title: 'Finalizar' }
  ];

  const handleNextStep = () => setCurrentStep(prev => Math.min(prev + 1, steps.length));
  const handlePrevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const {
    data,
    setData,
    selectedProduct,
    setSelectedProduct,
    sizeCategory,
    setSizeCategory,
    manualSize,
    setManualSize,
    selectedSizes,
    activeBlockId,
    setActiveBlockId,
    isAddingColor,
    setIsAddingColor,
    validationAlert,
    setValidationAlert,
    showUnallocatedConfirm,
    setShowUnallocatedConfirm,
    handleToggleProduct,
    handleSelectAllParts,
    handleToggleSize,
    handleUpdateRatio,
    handleSetRatio,
    handleAddSizesToGrid,
    handleRemoveGridItem,
    handleAddBlock,
    handleRemoveBlock,
    handleMoveItemToBlock,
    handleRemoveItemFromBlock,
    handleUpdateBlock,
    handleUpdateColorAllocation,
    moldParts,
    availableGridItems,
    activeBlock,
    calculateBlockPieces,
    summaryData,
    handleStart,
    handleFinish
  } = useRisco(sessionData, productsList, onStart, onFinish);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-200 p-2 md:p-4 font-sans pb-24">
      {/* Header */}
      <div className="max-w-5xl mx-auto flex items-center justify-between mb-4">
        <button
          onClick={() => setShowCancelModal(true)}
          className="p-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-all"
          title="Cancelar e Limpar"
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-xl md:text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white flex gap-2 items-center">
          Configurar Risco
          {isStarted && <span className="text-[10px] bg-brand-500 text-slate-900 dark:text-white px-2 py-0.5 rounded-full font-black italic">EM ANDAMENTO</span>}
        </h1>
        <button
          onClick={() => onSave(data)}
          className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 text-brand-500 rounded-xl font-bold text-xs transition-colors border border-brand-500/30"
        >
          Salvar e Voltar
        </button>
      </div>

      <div className="max-w-5xl mx-auto space-y-6">

        {/* Stepper Header */}
        <div className="bg-slate-100 dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between overflow-x-auto hide-scrollbar">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div 
                className={`flex flex-col items-center justify-center gap-2 cursor-pointer min-w-[80px] group transition-all`}
                onClick={() => setCurrentStep(step.id)}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm transition-all duration-300 ${currentStep === step.id ? 'bg-brand-500 text-slate-900 shadow-lg shadow-brand-500/30 scale-110' : currentStep > step.id ? 'bg-brand-500/20 text-brand-500' : 'bg-slate-200 dark:bg-slate-800 text-slate-400 group-hover:bg-slate-300 dark:group-hover:bg-slate-700'}`}>
                  {step.id}
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider text-center transition-colors ${currentStep === step.id ? 'text-brand-500' : currentStep > step.id ? 'text-slate-500 dark:text-slate-400' : 'text-slate-500'}`}>
                  {step.title}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className="flex-1 min-w-[20px] mx-2 h-[2px] rounded-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                  <div className={`h-full bg-brand-500 transition-all duration-500 ${currentStep > step.id ? 'w-full' : 'w-0'}`} />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step Content */}
        <div className="relative min-h-[400px]">

        {/* 1. Identificação do Risco */}
        {currentStep === 1 && (
        <section className="bg-slate-100 dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xl animate-in fade-in slide-in-from-right-8 duration-300">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-500 flex items-center justify-center font-bold text-xs">1</div>
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Identificação do Risco</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-2">
            {sessionData.products && sessionData.products.length > 0 && (
              <div className="bg-slate-200 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-300 dark:border-slate-700 h-full flex flex-col justify-center">
                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Produto Pai</label>
                <div className="text-lg font-black text-brand-500 uppercase">{sessionData.products.join(', ')}</div>
              </div>
            )}
            <div className="bg-slate-200 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-300 dark:border-slate-700 h-full flex flex-col justify-center">
              <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-2">Operador Responsável *</label>
              <select
                value={data.operatorName || ''}
                onChange={(e) => setData({ ...data, operatorName: e.target.value })}
                className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-brand-500 outline-none appearance-none"
              >
                <option value="">Selecione...</option>
                {operators.map(op => (
                  <option key={op.id} value={op.name}>{op.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Mold parts toggle */}
          {moldParts.length > 0 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2 pt-4 mt-4 border-t border-slate-200 dark:border-slate-800/50">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest">Partes do Molde (selecione as que serão cortadas)</label>
                <button
                  onClick={() => handleSelectAllParts(moldParts)}
                  className="text-[10px] font-bold text-slate-900 dark:text-white bg-brand-500 hover:bg-brand-400 px-3 py-1.5 rounded-lg uppercase tracking-widest transition-colors flex-shrink-0"
                >
                  Selecionar Tudo
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {moldParts.map(part => {
                  const isSelected = (data.selectedParts || []).includes(part);
                  return (
                    <button
                      key={part}
                      onClick={() => handleToggleProduct(part)}
                      className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${isSelected
                        ? 'bg-yellow-400 border-yellow-500 text-slate-900 dark:text-white shadow-sm'
                        : 'bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-white'
                        }`}
                    >
                      {part}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
        )}

        {/* 2. Matéria Prima do Risco */}
        {currentStep === 2 && (
        <section className="bg-slate-100 dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xl animate-in fade-in slide-in-from-right-8 duration-300">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-500 flex items-center justify-center font-bold text-xs">2</div>
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Matéria Prima do Risco</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-2">Largura do Tecido (cm)</label>
                <div className="flex items-center gap-4">
                  <input type="range" min="0" max="300" value={data.materiaPrima?.fabricWidth || 0} onChange={(e) => setData({ ...data, materiaPrima: { ...data.materiaPrima!, fabricWidth: parseFloat(e.target.value) } })} className="flex-1 accent-brand-500" />
                  <input type="number" value={data.materiaPrima?.fabricWidth || ''} onChange={(e) => setData({ ...data, materiaPrima: { ...data.materiaPrima!, fabricWidth: parseFloat(e.target.value) } })} className="w-20 bg-slate-200 dark:bg-slate-800 border-none rounded-xl px-2 py-1.5 text-center text-sm text-slate-900 dark:text-white font-bold" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-2">Tipo de Tecido</label>
                <div className="flex gap-2">
                  <button onClick={() => setData({ ...data, materiaPrima: { ...data.materiaPrima!, fabricType: 'TUBULAR' } })} className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-1.5 ${data.materiaPrima?.fabricType === 'TUBULAR' ? 'bg-brand-500 text-slate-900 dark:text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'}`}>Tubular {data.materiaPrima?.fabricType === 'TUBULAR' && <span className="text-[9px] font-black bg-slate-100 dark:bg-slate-900/30 text-brand-200 px-1.5 py-0.5 rounded-md">x2</span>}</button>
                  <button onClick={() => setData({ ...data, materiaPrima: { ...data.materiaPrima!, fabricType: 'RAMADA' } })} className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-all ${data.materiaPrima?.fabricType === 'RAMADA' ? 'bg-brand-500 text-slate-900 dark:text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'}`}>Ramada</button>
                </div>
              </div>
            </div>

            <div className="space-y-4 bg-slate-200 dark:bg-slate-800/30 rounded-xl p-4 border border-slate-200 dark:border-slate-800 flex flex-col">
              <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">Cores do Produto</label>

              <div className="flex flex-col gap-3">
                {isAddingColor ? (
                  <div className="p-3 bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800 dark:border-slate-700">
                    <ProgressiveColorSelector
                      categories={fabricColorCategories}
                      colors={fabricColors}
                      variations={fabricColorVariations}
                      onSelect={(colorString) => {
                        if (!data.materiaPrima?.selectedColors.includes(colorString)) {
                          setData({
                            ...data,
                            materiaPrima: {
                              ...data.materiaPrima!,
                              selectedColors: [...(data.materiaPrima?.selectedColors || []), colorString]
                            }
                          });
                        }
                        setIsAddingColor(false);
                      }}
                      onCancel={() => setIsAddingColor(false)}
                    />
                  </div>
                ) : (
                  <button
                    onClick={() => setIsAddingColor(true)}
                    className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-brand-500 hover:text-brand-500 hover:bg-brand-50/50 dark:hover:bg-brand-500/10 transition-all text-slate-500 dark:text-slate-400 font-bold text-sm group"
                  >
                    <Plus size={18} className="group-hover:scale-110 transition-transform" /> Adicionar Cor do Produto
                  </button>
                )}
              </div>

              {/* Selected Colors Tags */}
              <div className="mt-3 flex flex-wrap gap-2">
                {data.materiaPrima?.selectedColors && data.materiaPrima.selectedColors.length > 0 ? (
                  data.materiaPrima.selectedColors.map(colorStr => (
                    <div key={colorStr} className="bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg flex items-center overflow-hidden">
                      <div className="px-2 py-1 font-bold text-slate-800 dark:text-white text-xs">{colorStr}</div>
                      <button
                        onClick={() => {
                          setData({
                            ...data,
                            materiaPrima: {
                              ...data.materiaPrima!,
                              selectedColors: data.materiaPrima!.selectedColors.filter(c => c !== colorStr)
                            }
                          });
                        }}
                        className="px-2 py-1 text-slate-500 dark:text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-slate-500 dark:text-slate-400 italic">Nenhuma cor selecionada.</div>
                )}
              </div>

            </div>
          </div>
        </section>
        )}

        {/* 3. Grade do Risco */}
        {currentStep === 3 && (
        <section className="bg-slate-100 dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xl animate-in fade-in slide-in-from-right-8 duration-300">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-500 flex items-center justify-center font-bold text-xs">3</div>
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Grade do Risco</h3>
          </div>
          <RiscoGridEditor
            data={data}
            sessionData={sessionData}
            sizesData={sizesData}
            selectedProduct={selectedProduct}
            setSelectedProduct={setSelectedProduct}
            sizeCategory={sizeCategory}
            setSizeCategory={setSizeCategory}
            manualSize={manualSize}
            setManualSize={setManualSize}
            selectedSizes={selectedSizes}
            handleToggleSize={handleToggleSize}
            handleUpdateRatio={handleUpdateRatio}
            handleSetRatio={handleSetRatio}
            handleAddSizesToGrid={handleAddSizesToGrid}
            handleRemoveGridItem={handleRemoveGridItem}
          />
        </section>
        )}

        {/* 4. Detalhe do Encaixe */}
        {currentStep === 4 && (
        <section className="bg-slate-100 dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xl animate-in fade-in slide-in-from-right-8 duration-300">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-500 flex items-center justify-center font-bold text-xs">4</div>
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Detalhe do Encaixe</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-2">Tipo de Encaixe</label>
                <div className="flex gap-2">
                  <button onClick={() => setData({ ...data, encaixe: { ...data.encaixe, type: 'Manual' } })} className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-all ${data.encaixe.type === 'Manual' ? 'bg-brand-500 text-slate-900 dark:text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'}`}>Manual</button>
                  <button onClick={() => setData({ ...data, encaixe: { ...data.encaixe, type: 'CAD' } })} className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-all ${data.encaixe.type === 'CAD' ? 'bg-brand-500 text-slate-900 dark:text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'}`}>CAD</button>
                </div>
              </div>
            </div>

            {data.encaixe?.type === 'CAD' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-2">Eficiência (%)</label>
                  <input type="number" value={data.encaixe.efficiency || ''} onChange={(e) => setData({ ...data, encaixe: { ...data.encaixe, efficiency: parseFloat(e.target.value) } })} className="w-full bg-slate-200 dark:bg-slate-800 border-none rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white font-bold" placeholder="Ex: 85" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-2">Margem de Segurança (cm)</label>
                  <div className="flex flex-wrap gap-2">
                    {[0.5, 1.0, 1.5, 2.0, 2.5, 3.0].map(m => (
                      <button key={m} onClick={() => setData({ ...data, encaixe: { ...data.encaixe, margin: m } })} className={`px-3 py-1.5 rounded-lg font-bold text-sm transition-all ${data.encaixe.margin === m ? 'bg-brand-500 text-slate-900 dark:text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'}`}>{m.toFixed(1)}</button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
        )}

        {/* 5. Configuração de Blocos */}
        {currentStep === 5 && (
        <section className="bg-slate-100 dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xl animate-in fade-in slide-in-from-right-8 duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-500 flex items-center justify-center font-bold text-xs">5</div>
              <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Configuração de Blocos</h3>
            </div>
            <button onClick={handleAddBlock} className="text-xs font-bold bg-slate-200 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 text-brand-500 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"><Plus size={14} /> Novo Bloco</button>
          </div>
          <RiscoBlockEditor
            data={data}
            activeBlockId={activeBlockId}
            setActiveBlockId={setActiveBlockId}
            availableGridItems={availableGridItems}
            activeBlock={activeBlock}
            handleAddBlock={handleAddBlock}
            handleRemoveBlock={handleRemoveBlock}
            handleMoveItemToBlock={handleMoveItemToBlock}
            handleRemoveItemFromBlock={handleRemoveItemFromBlock}
            handleUpdateBlock={handleUpdateBlock}
            handleUpdateColorAllocation={handleUpdateColorAllocation}
            calculateBlockPieces={calculateBlockPieces}
          />
        </section>
        )}

        {/* 6. Resumo do Planejamento */}
        {currentStep === 6 && (
          <section className="bg-slate-100 dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xl animate-in fade-in slide-in-from-right-8 duration-300">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-500 flex items-center justify-center font-bold text-xs">6</div>
              <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Resumo do Planejamento</h3>
            </div>

            {data.grid.length > 0 && data.blocks.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              {(() => {
                const selectedColors = data.materiaPrima?.selectedColors || [];
                const hasColors = selectedColors.length > 0;
                const multiplier = data.materiaPrima?.fabricType === 'TUBULAR' ? 2 : 1;

                // Build color-aware matrix: product > color > size > qty
                const colorMatrix: Record<string, Record<string, Record<string, number>>> = {};
                summaryData.products.forEach(p => {
                  colorMatrix[p] = {};
                  const colors = hasColors ? selectedColors : [''];
                  colors.forEach(c => {
                    colorMatrix[p][c] = {};
                    summaryData.sizes.forEach(s => colorMatrix[p][c][s] = 0);
                  });
                });

                // Fill matrix per block + color allocation
                data.blocks.forEach(block => {
                  block.items.forEach(itemId => {
                    const item = data.grid.find(g => g.id === itemId);
                    if (!item) return;
                    const matchedProduct = summaryData.products.find(p => p === item.product) || summaryData.products[0];
                    if (!matchedProduct) return;

                    if (hasColors) {
                      const allocations = block.colorAllocations || [];
                      selectedColors.forEach(color => {
                        const alloc = allocations.find(a => a.color === color);
                        const colorLayers = alloc?.layers || 0;
                        if (!colorMatrix[matchedProduct][color]) {
                          colorMatrix[matchedProduct][color] = {};
                          summaryData.sizes.forEach(s => colorMatrix[matchedProduct][color][s] = 0);
                        }
                        colorMatrix[matchedProduct][color][item.size] = (colorMatrix[matchedProduct][color][item.size] || 0) + (item.ratio * colorLayers * multiplier);
                      });
                    } else {
                      colorMatrix[matchedProduct][''][item.size] = (colorMatrix[matchedProduct][''][item.size] || 0) + (item.ratio * (block.layers || 0) * multiplier);
                    }
                  });
                });

                return (
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-200 dark:bg-slate-800 text-xs uppercase font-bold text-slate-600 dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-3">Produto</th>
                        {hasColors && <th className="px-4 py-3">Cor</th>}
                        {summaryData.sizes.map(s => <th key={s} className="px-4 py-3 text-center">{s}</th>)}
                        <th className="px-4 py-3 text-center text-brand-700 dark:text-brand-500">Total{multiplier === 2 && <span className="text-[9px] text-amber-600 dark:text-amber-400 ml-1">x2</span>}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {summaryData.products.flatMap(prod => {
                        const colors = hasColors ? selectedColors : [''];
                        return colors.map((color, cIdx) => {
                          const rowTotal = summaryData.sizes.reduce((sum, s) => sum + (colorMatrix[prod]?.[color]?.[s] || 0), 0);
                          if (rowTotal === 0 && hasColors) return null;
                          return (
                            <tr key={`${prod}-${color}`} className="bg-slate-100 dark:bg-slate-900/50 hover:bg-slate-200 dark:hover:bg-slate-800/50 transition-colors">
                              {cIdx === 0 ? (
                                <td className="px-4 py-3" rowSpan={hasColors ? colors.length : 1}>
                                  <div className="font-bold text-slate-700 dark:text-slate-300">{prod}</div>
                                  {data.selectedParts && data.selectedParts.length > 0 && (
                                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5 max-w-[200px] truncate" title={data.selectedParts.join(', ')}>
                                      Partes: {data.selectedParts.join(', ')}
                                    </div>
                                  )}
                                </td>
                              ) : null}
                              {hasColors && (
                                <td className="px-4 py-3">
                                  <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{color}</span>
                                </td>
                              )}
                              {summaryData.sizes.map(s => (
                                <td key={s} className="px-4 py-3 text-center font-mono text-slate-600 dark:text-slate-400">
                                  {(colorMatrix[prod]?.[color]?.[s as unknown as string] || 0) > 0 ? colorMatrix[prod][color][s as unknown as string] : '-'}
                                </td>
                              ))}
                              <td className="px-4 py-3 text-center font-black text-slate-900 dark:text-white">{rowTotal}</td>
                            </tr>
                          );
                        });
                      })}
                    </tbody>
                    <tfoot className="bg-slate-200 dark:bg-slate-800 font-black">
                      <tr>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300 uppercase text-xs" colSpan={hasColors ? 2 : 1}>Total Geral</td>
                        {summaryData.sizes.map(s => {
                          const allColors = hasColors ? selectedColors : [''];
                          const colTotal = summaryData.products.reduce((sum, p) => sum + allColors.reduce((cSum, c) => cSum + (colorMatrix[p]?.[c]?.[s as unknown as string] || 0), 0), 0);
                          return <td key={s} className="px-4 py-3 text-center text-slate-900 dark:text-white">{colTotal}</td>;
                        })}
                        <td className="px-4 py-3 text-center text-brand-700 dark:text-brand-500 text-lg">
                          {(() => {
                            const allColors = hasColors ? selectedColors : [''];
                            return summaryData.products.reduce((sum, p) => sum + allColors.reduce((cSum, c) => cSum + summaryData.sizes.reduce((sSum, s) => sSum + (colorMatrix[p]?.[c]?.[s as unknown as string] || 0), 0), 0), 0);
                          })()}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                );
              })()}
            </div>
            ) : (
                <div className="p-8 mt-4 text-center text-slate-500 dark:text-slate-400 bg-slate-200/50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                   Adicione itens na grade e crie os blocos para visualizar o resumo.
                </div>
            )}
          </section>
        )}

        {/* 7. Observações e Finalizar */}
        {currentStep === 7 && (
        <section className="bg-slate-100 dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xl animate-in fade-in slide-in-from-right-8 duration-300">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-500 flex items-center justify-center font-bold text-xs">7</div>
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Observações e Finalizar</h3>
          </div>
          <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-2">Observações Gerais</label>
          <textarea
            value={data.observations || ''}
            onChange={(e) => setData({ ...data, observations: e.target.value })}
            className="w-full bg-slate-200 dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-brand-500 outline-none placeholder:text-slate-600 resize-none h-24 mb-6"
            placeholder="Anotações importantes, ressalvas sobre o tecido, defeitos esperados, etc."
          />
        </section>
        )}

        </div> {/* End Step Content */}

        {/* Stepper Navigation */}
        <div className="flex justify-between items-center pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button
            variant="secondary"
            onClick={handlePrevStep}
            disabled={currentStep === 1}
            className={`flex items-center gap-2 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white hover:bg-slate-300 dark:hover:bg-slate-700 border-none transition-all ${currentStep === 1 ? 'opacity-0 pointer-events-none' : ''}`}
          >
            <ChevronLeft size={18} /> Anterior
          </Button>

          {currentStep < steps.length ? (
            <Button
              onClick={handleNextStep}
              className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-slate-900 font-bold border-none transition-all shadow-xl shadow-brand-500/20"
            >
              Próximo <ChevronRight size={18} />
            </Button>
          ) : (
            isStarted ? (
              <Button
                onClick={handleFinish}
                className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-slate-950 font-black border-none px-6 shadow-xl shadow-brand-500/20"
              >
                <CheckCircle2 size={18} /> FINALIZAR RISCO
              </Button>
            ) : (
              <Button
                onClick={handleStart}
                className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-slate-950 font-black border-none px-6 shadow-xl shadow-brand-500/20"
              >
                <PlayCircle size={18} /> INICIAR RISCO
              </Button>
            )
          )}
        </div>

      </div>

      {/* Modal Cancelar */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-100 dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3 bg-red-900/20">
              <div className="p-2 bg-red-900/50 rounded-xl text-red-400">
                <AlertTriangle size={24} />
              </div>
              <h3 className="font-black text-xl text-slate-900 dark:text-white">Cancelar Risco</h3>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-slate-300 font-medium">Tem certeza que deseja cancelar o risco? Todos os dados preenchidos serão perdidos.</p>
            </div>
            <div className="p-6 bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex gap-4">
              <Button variant="secondary" onClick={() => setShowCancelModal(false)} className="flex-1 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-white border-none">Voltar</Button>
              <Button onClick={() => { onCancel(); setShowCancelModal(false); }} className="flex-1 bg-red-500 hover:bg-red-600 text-white border-none">Confirmar</Button>
            </div>
          </div>
        </div>
      )}

      {/* Validation / Confirmation Modals */}
      <AlertModal
        isOpen={!!validationAlert}
        title="Atenção"
        message={validationAlert || ''}
        onClose={() => setValidationAlert(null)}
      />
      <ConfirmModal
        isOpen={showUnallocatedConfirm}
        title="Itens não alocados"
        message="Existem itens na grade que não foram alocados em nenhum bloco. Deseja continuar mesmo assim?"
        confirmText="Continuar"
        onConfirm={() => {
          setShowUnallocatedConfirm(false);
          onFinish(data);
        }}
        onCancel={() => setShowUnallocatedConfirm(false)}
      />
    </div>
  );
};
