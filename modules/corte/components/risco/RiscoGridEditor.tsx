import React from 'react';
import { Trash2 } from 'lucide-react';
import { CorteProductionData, CorteGridItem } from '../../../../types';

interface RiscoGridEditorProps {
    data: CorteProductionData;
    sessionData: CorteProductionData;
    sizesData: import('../../../../services/configService').SizeGrid[];
    selectedProduct: string;
    setSelectedProduct: (val: string) => void;
    sizeCategory: string;
    setSizeCategory: (val: string) => void;
    manualSize: string;
    setManualSize: (val: string) => void;
    selectedSizes: { size: string; ratio: number }[];
    handleToggleSize: (size: string) => void;
    handleUpdateRatio: (size: string, delta: number) => void;
    handleSetRatio: (size: string, value: string) => void;
    handleAddSizesToGrid: () => void;
    handleRemoveGridItem: (id: string) => void;
}

export const RiscoGridEditor: React.FC<RiscoGridEditorProps> = ({
    data,
    sessionData,
    sizesData,
    selectedProduct,
    setSelectedProduct,
    sizeCategory,
    setSizeCategory,
    manualSize,
    setManualSize,
    selectedSizes,
    handleToggleSize,
    handleUpdateRatio,
    handleSetRatio,
    handleAddSizesToGrid,
    handleRemoveGridItem
}) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Controles de Adição */}
            <div className="space-y-4">
                <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 ml-1">Produto selecionado</label>
                    <select
                        value={selectedProduct}
                        onChange={(e) => setSelectedProduct(e.target.value)}
                        className="w-full bg-slate-200 dark:bg-slate-800 border-none rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-brand-500 outline-none appearance-none"
                    >
                        <option value="">Selecione um produto...</option>
                        {(data.products || []).map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                </div>

                {selectedProduct && (
                    <div className="animate-in fade-in slide-in-from-top-2">
                        <div className="flex gap-2 mb-3 bg-slate-200 dark:bg-slate-800 p-1 rounded-xl overflow-x-auto scrollbar-hide">
                            {sizesData.map(grid => (
                                <button
                                    key={grid.id}
                                    onClick={() => setSizeCategory(grid.name)}
                                    className={`flex-1 min-w-[80px] py-1.5 rounded-lg text-xs font-bold transition-all ${sizeCategory === grid.name ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-300'}`}
                                >
                                    {grid.name}
                                </button>
                            ))}
                            <button
                                onClick={() => setSizeCategory('MANUAL')}
                                className={`flex-1 min-w-[80px] py-1.5 rounded-lg text-xs font-bold transition-all ${sizeCategory === 'MANUAL' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-300'}`}
                            >
                                Manual
                            </button>
                        </div>

                        <div className="mb-4">
                            {sizesData.map(grid => sizeCategory === grid.name && (
                                <div key={grid.id} className="flex flex-wrap gap-2">
                                    {grid.grid.map(s => (
                                        <button
                                            key={s}
                                            onClick={() => handleToggleSize(s)}
                                            className={`w-12 h-10 rounded-xl font-bold text-sm transition-all ${selectedSizes.some(sel => sel.size === s) ? 'bg-brand-500 text-slate-900 dark:text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'}`}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            ))}
                            {sizeCategory === 'MANUAL' && (
                                <div className="flex gap-2">
                                    <input
                                        value={manualSize}
                                        onChange={e => setManualSize(e.target.value)}
                                        placeholder="Ex: ÚNICO"
                                        className="flex-1 bg-slate-200 dark:bg-slate-800 border-none rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white uppercase"
                                    />
                                    <button
                                        onClick={() => { if (manualSize) handleToggleSize(manualSize.toUpperCase()) }}
                                        className="bg-slate-200 dark:bg-slate-800 text-brand-500 px-4 rounded-xl font-bold"
                                    >
                                        Add
                                    </button>
                                </div>
                            )}
                        </div>

                        {selectedSizes.length > 0 && (
                            <div className="space-y-2 bg-slate-100 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                                <label className="block text-[10px] font-bold text-slate-400 uppercase">Definir Ratios</label>
                                {selectedSizes.map(s => (
                                    <div key={s.size} className="flex items-center justify-between bg-slate-200 dark:bg-slate-800 p-2 rounded-lg">
                                        <span className="font-bold text-slate-900 dark:text-white w-12">{s.size}</span>
                                        <div className="flex items-center gap-2">
                                            <button onClick={() => handleUpdateRatio(s.size, -0.5)} className="w-8 h-8 bg-slate-700 rounded-lg text-white font-bold hover:bg-slate-600">-</button>
                                            <input
                                                type="number"
                                                step="0.5"
                                                value={s.ratio}
                                                onChange={e => handleSetRatio(s.size, e.target.value)}
                                                className="w-16 bg-slate-100 dark:bg-slate-900 text-center rounded-lg py-1 text-slate-900 dark:text-white font-bold border-none"
                                            />
                                            <button onClick={() => handleUpdateRatio(s.size, 0.5)} className="w-8 h-8 bg-slate-700 rounded-lg text-white font-bold hover:bg-slate-600">+</button>
                                        </div>
                                    </div>
                                ))}
                                <button
                                    onClick={handleAddSizesToGrid}
                                    className="w-full mt-2 bg-brand-500 hover:bg-brand-600 text-slate-900 dark:text-white font-bold py-2 rounded-xl transition-colors"
                                >
                                    Adicionar à Grade
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Visualização da Grade */}
            <div className="bg-slate-200 dark:bg-slate-800/30 rounded-xl p-4 border border-slate-300 dark:border-slate-800 min-h-[200px]">
                <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-3">Itens Adicionados</label>
                {data.grid.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-slate-500 dark:text-slate-400 text-sm font-medium">Nenhum item na grade</div>
                ) : (
                    <div className="space-y-4">
                        {(sessionData.products || []).map(prod => {
                            const items = data.grid.filter(g => g.product === prod);
                            if (items.length === 0) return null;
                            return (
                                <div key={prod}>
                                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">{prod}</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {items.map(item => (
                                            <div key={item.id} className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg flex items-center overflow-hidden">
                                                <div className="px-2 py-1 bg-slate-600 dark:bg-slate-700 font-bold text-white text-xs">{item.size}</div>
                                                <div className="px-2 py-1 font-mono text-brand-700 dark:text-brand-400 text-xs font-bold">x{item.ratio}</div>
                                                <button
                                                    onClick={() => handleRemoveGridItem(item.id)}
                                                    className="px-2 py-1 text-slate-500 dark:text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};
