import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CorteProductionData, CorteBlock, CorteGridItem } from '../../../../types';

interface RiscoBlockEditorProps {
    data: CorteProductionData;
    activeBlockId: string | null;
    setActiveBlockId: (id: string | null) => void;
    availableGridItems: CorteGridItem[];
    activeBlock?: CorteBlock;
    handleAddBlock: () => void;
    handleRemoveBlock: (id: string) => void;
    handleMoveItemToBlock: (itemId: string, blockId: string) => void;
    handleRemoveItemFromBlock: (itemId: string, blockId: string) => void;
    handleUpdateBlock: (blockId: string, updates: Partial<CorteBlock>) => void;
    handleUpdateColorAllocation: (blockId: string, color: string, layers: number) => void;
    calculateBlockPieces: (block: CorteBlock) => number;
}

export const RiscoBlockEditor: React.FC<RiscoBlockEditorProps> = ({
    data,
    activeBlockId,
    setActiveBlockId,
    availableGridItems,
    activeBlock,
    handleAddBlock,
    handleRemoveBlock,
    handleMoveItemToBlock,
    handleRemoveItemFromBlock,
    handleUpdateBlock,
    handleUpdateColorAllocation,
    calculateBlockPieces
}) => {
    if (data.blocks.length === 0) {
        return (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400 font-medium">
                Nenhum bloco criado. Clique em "Novo Bloco" para começar.
            </div>
        );
    }

    return (
        <div>
            {/* Abas */}
            <div className="flex overflow-x-auto gap-2 mb-4 pb-2 scrollbar-hide">
                {data.blocks.map(b => (
                    <button
                        key={b.id}
                        onClick={() => setActiveBlockId(b.id)}
                        className={`whitespace-nowrap px-4 py-2 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${activeBlockId === b.id ? 'bg-brand-500 text-slate-900 dark:text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'}`}
                    >
                        {b.name}
                        <div
                            onClick={(e) => { e.stopPropagation(); handleRemoveBlock(b.id); }}
                            className={`p-1 rounded-md hover:bg-black/10 ${activeBlockId === b.id ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-red-400'}`}
                        >
                            <Trash2 size={12} />
                        </div>
                    </button>
                ))}
            </div>

            {activeBlock && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 bg-slate-50 dark:bg-slate-950/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                    {/* Itens Disponíveis */}
                    <div className="lg:col-span-1 border-r border-slate-200 dark:border-slate-800 pr-4">
                        <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-3">Itens Disponíveis</label>
                        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                            {availableGridItems.length === 0 ? (
                                <div className="text-xs text-slate-500 dark:text-slate-400 italic">Todos os itens alocados.</div>
                            ) : (
                                availableGridItems.map(item => (
                                    <div
                                        key={item.id}
                                        onClick={() => handleMoveItemToBlock(item.id, activeBlock.id)}
                                        className="bg-slate-200 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 p-2 rounded-lg cursor-pointer flex items-center justify-between group transition-colors border border-slate-300 dark:border-slate-700 hover:border-brand-500/50"
                                    >
                                        <div>
                                            <div className="text-[10px] text-slate-500 dark:text-slate-400">{item.product}</div>
                                            <div className="font-bold text-slate-900 dark:text-white text-sm">{item.size} <span className="text-brand-500 ml-1">x{item.ratio}</span></div>
                                        </div>
                                        <Plus size={16} className="text-slate-500 dark:text-slate-400 group-hover:text-brand-500" />
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Itens no Bloco & Configs */}
                    <div className="lg:col-span-2 space-y-6">
                        <div>
                            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-3">Itens no {activeBlock.name}</label>
                            <div className="flex flex-wrap gap-2 min-h-[60px] bg-slate-100 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                                {activeBlock.items.length === 0 ? (
                                    <div className="text-xs text-slate-500 dark:text-slate-400 italic w-full text-center py-2">Clique nos itens disponíveis para adicionar aqui.</div>
                                ) : (
                                    activeBlock.items.map(itemId => {
                                        const item = data.grid.find(g => g.id === itemId);
                                        if (!item) return null;
                                        return (
                                            <div
                                                key={itemId}
                                                onClick={() => handleRemoveItemFromBlock(itemId, activeBlock.id)}
                                                className="bg-brand-500/10 border border-brand-500/30 px-3 py-1.5 rounded-lg cursor-pointer flex items-center gap-2 group hover:bg-red-500/10 hover:border-red-500/30 transition-colors"
                                            >
                                                <div className="text-xs">
                                                    <span className="text-slate-600 dark:text-slate-300 mr-1">{item.product}</span>
                                                    <span className="font-bold text-slate-900 dark:text-white">{item.size}</span>
                                                    <span className="text-brand-700 dark:text-brand-400 font-bold ml-1">x{item.ratio}</span>
                                                </div>
                                                <Trash2 size={12} className="text-brand-500 group-hover:text-red-400" />
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-2">Comprimento (cm)</label>
                                <div className="flex items-center gap-4">
                                    <input
                                        type="range"
                                        min="0"
                                        max="2000"
                                        step="1"
                                        value={activeBlock.length || 0}
                                        onChange={e => handleUpdateBlock(activeBlock.id, { length: parseFloat(e.target.value) })}
                                        className="flex-1 accent-brand-500"
                                    />
                                    <input
                                        type="number"
                                        value={activeBlock.length || ''}
                                        onChange={e => handleUpdateBlock(activeBlock.id, { length: parseFloat(e.target.value) })}
                                        className="w-24 bg-slate-200 dark:bg-slate-800 border-none rounded-xl px-3 py-2 text-center text-sm text-slate-900 dark:text-white font-bold"
                                        placeholder="0"
                                    />
                                </div>
                            </div>

                            {data.materiaPrima?.selectedColors && data.materiaPrima.selectedColors.length > 0 ? (
                                <div className="bg-slate-200 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-300 dark:border-slate-700 space-y-3">
                                    <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-1">Camadas por Cor</label>
                                    {data.materiaPrima.selectedColors.map(color => {
                                        const alloc = activeBlock.colorAllocations?.find(a => a.color === color);
                                        const colorLayers = alloc?.layers || 0;
                                        const ratioSum = activeBlock.items.reduce((sum, itemId) => {
                                            const item = data.grid.find(g => g.id === itemId);
                                            return sum + (item ? item.ratio : 0);
                                        }, 0);
                                        const multiplier = data.materiaPrima?.fabricType === 'TUBULAR' ? 2 : 1;
                                        const colorPieces = ratioSum * colorLayers * multiplier;

                                        return (
                                            <div key={color} className="flex items-center justify-between gap-3 bg-slate-200 dark:bg-slate-800 p-2 rounded-lg border border-slate-300 dark:border-slate-700">
                                                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate flex-1">{color}</span>
                                                <div className="flex items-center gap-2">
                                                    <input
                                                        type="number"
                                                        value={alloc?.layers || ''}
                                                        onChange={e => handleUpdateColorAllocation(activeBlock.id, color, parseInt(e.target.value) || 0)}
                                                        className="w-20 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1.5 text-center text-sm text-slate-900 dark:text-white font-bold"
                                                        placeholder="0"
                                                    />
                                                    <span className="text-xs font-bold text-brand-700 dark:text-brand-400 whitespace-nowrap min-w-[50px] text-right">
                                                        {colorPieces} pç{data.materiaPrima?.fabricType === 'TUBULAR' && <span className="text-[8px] text-amber-600 dark:text-amber-400 ml-0.5">x2</span>}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <div className="flex items-center justify-between pt-2 border-t border-slate-300 dark:border-slate-700 px-2 mt-2">
                                        <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Total de Camadas:</span>
                                        <span className="text-sm font-black text-brand-700 dark:text-brand-500">{activeBlock.layers || 0}</span>
                                    </div>
                                    <div className="flex items-center justify-between px-2">
                                        <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Peças Totais:</span>
                                        <span className="text-sm font-black text-brand-700 dark:text-brand-500">
                                            {calculateBlockPieces(activeBlock)}{data.materiaPrima?.fabricType === 'TUBULAR' && <span className="text-[9px] text-amber-600 dark:text-amber-400 ml-1">x2</span>}
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-1">Camadas</label>
                                        <input
                                            type="number"
                                            value={activeBlock.layers || ''}
                                            onChange={e => handleUpdateBlock(activeBlock.id, { layers: parseInt(e.target.value) })}
                                            className="w-full bg-slate-200 dark:bg-slate-800 border-none rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white font-bold"
                                            placeholder="0"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase mb-1">Peças (Auto){data.materiaPrima?.fabricType === 'TUBULAR' && <span className="text-[8px] text-amber-600 dark:text-amber-400 ml-1">x2</span>}</label>
                                        <div className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-brand-500 font-black text-center">
                                            {calculateBlockPieces(activeBlock)}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
