import React, { useState, useMemo } from 'react';
import { CorteFinishedRecord, Atado, CorteReplenishmentRequest } from '../../../types';
import { Package, ArrowLeft, Wand2, Plus, Save } from 'lucide-react';
import { ConfirmModal } from '../../../components/ConfirmModal';
import { PivotSummary } from './PivotSummary';
import { AtadoRow } from './AtadoRow';

interface LotePreparationStepProps {
    opRecord: CorteFinishedRecord;
    operatorName: string;
    onSave: (opNumbers: string[], atados: Atado[]) => void;
    onCreateReplenishment?: (request: Omit<CorteReplenishmentRequest, 'id' | 'createdAt' | 'status'>) => Promise<any>;
    onCancel: () => void;
}

export const LotePreparationStep: React.FC<LotePreparationStepProps> = ({ opRecord, operatorName, onSave, onCreateReplenishment, onCancel }) => {
    // Determine all OPs embedded in this record
    const linkedOps = opRecord.opNumbers || [];
    const hasMultipleOps = linkedOps.length > 1;
    
    // Available sizes from grid for selects
    const availableSizes = useMemo(() => 
        Array.from(new Set(opRecord.grid?.map(g => g.size) || [])),
    [opRecord.grid]);

    const [atados, setAtados] = useState<Atado[]>([]);
    const [showConfirm, setShowConfirm] = useState(false);
    const [showReplenishmentModal, setShowReplenishmentModal] = useState(false);
    
    const [replenishmentPart, setReplenishmentPart] = useState<'COMPLETA' | string>('COMPLETA');
    const [replenishmentColor, setReplenishmentColor] = useState<string>('');
    const [replenishmentSize, setReplenishmentSize] = useState<string>('');
    const [replenishmentQuantity, setReplenishmentQuantity] = useState<number>(0);
    
    // Suggest Atados based on grid ratios and total cut pieces
    const handleSuggestAtados = () => {
        const totalPieces = opRecord.corteConfirmedPieces || 0;
        if (totalPieces === 0 || !opRecord.grid || opRecord.grid.length === 0) return;

        const totalRatio = opRecord.grid.reduce((sum, item) => sum + item.ratio, 0);
        
        const suggested: Atado[] = [];
        let remainingPieces = totalPieces;

        const sizeGroups: Record<string, number> = {};
        opRecord.grid.forEach(item => {
            if (!sizeGroups[item.size]) sizeGroups[item.size] = 0;
            sizeGroups[item.size] += item.ratio;
        });

        const sizes = Object.entries(sizeGroups);
        
        sizes.forEach(([size, ratio], index) => {
            const qty = (index === sizes.length - 1) 
                            ? remainingPieces 
                            : Math.round((ratio / totalRatio) * totalPieces);
            
            if (qty > 0) {
                suggested.push({
                    id: crypto.randomUUID(),
                    barcode: '',
                    opNumber: linkedOps[0] || '',
                    layoutNumber: '', 
                    color: opRecord.materiaPrima?.selectedColors?.[0] || '',
                    size,
                    quantity: qty,
                    status: 'DISPONIVEL'
                });
                remainingPieces -= qty;
            }
        });

        setAtados(suggested);
    };

    const handleAddAtado = () => {
        setAtados([
            ...atados, 
            { 
               id: crypto.randomUUID(), 
               barcode: '',
               opNumber: linkedOps[0] || '',
               layoutNumber: '',
               color: opRecord.materiaPrima?.selectedColors?.[0] || '',
               size: availableSizes[0] || 'P', 
               quantity: 0, 
               status: 'DISPONIVEL' 
            }
        ]);
    };

    const handleRemoveAtado = (id: string) => {
        setAtados(atados.filter(a => a.id !== id));
    };

    const handleUpdateAtado = (id: string, field: keyof Atado, value: any) => {
        setAtados(atados.map(a => a.id === id ? { ...a, [field]: value } : a));
    };

    const totalAudited = useMemo(() => atados.reduce((sum, a) => sum + (Number(a.quantity) || 0), 0), [atados]);
    const difference = totalAudited - (opRecord.corteConfirmedPieces || 0);

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={onCancel} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full transition-colors">
                        <ArrowLeft size={24} className="text-slate-600 dark:text-slate-300" />
                    </button>
                    <div>
                        <h2 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
                            Montagem de Lote 
                            {hasMultipleOps ? (
                                <span className="text-lg bg-emerald-100 text-emerald-700 px-3 py-1 rounded-xl uppercase tracking-widest" title={linkedOps.join(', ')}>
                                    OPC ({linkedOps.length} OPs)
                                </span>
                            ) : (
                                <span className="text-lg bg-emerald-100 text-emerald-700 px-3 py-1 rounded-xl uppercase tracking-widest">{linkedOps[0]}</span>
                            )}
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Auditando execução de corte associada.</p>
                    </div>
                </div>
            </div>

            {/* Sub-component: Resumo do Corte */}
            <PivotSummary opRecord={opRecord} />

            {/* Atados (Auditoria) */}
            <div className="bg-white dark:bg-slate-950 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                 <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-brand-500/10 rounded-xl">
                            <Package className="text-brand-500" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Formação de Atados (Lote)</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Audite e separe o lote em atados.</p>
                        </div>
                    </div>
                    
                    <button 
                        onClick={handleSuggestAtados}
                         className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700 bg-purple-50 hover:bg-purple-100 dark:bg-purple-900/20 dark:text-purple-400 px-4 py-2 rounded-xl transition-colors font-bold"
                    >
                        <Wand2 size={16} />
                        Sugerir pelo Corte
                    </button>
                 </div>

                 <div className="space-y-3 mb-6">
                     {atados.length === 0 ? (
                         <div className="text-center py-10 bg-slate-50 dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                             <p className="text-slate-500 font-medium">Nenhum atado formado.</p>
                             <button onClick={handleAddAtado} className="text-brand-500 font-bold hover:underline mt-2">Mais Atado</button>
                         </div>
                     ) : (
                         <>
                             <div className="grid grid-cols-12 gap-3 px-4 text-[10px] font-black tracking-widest text-slate-400 uppercase">
                                 <div className="col-span-1">#</div>
                                 <div className="col-span-3">OP Vinculada</div>
                                 <div className="col-span-3">Layout / Ref</div>
                                 <div className="col-span-2">Tamanho</div>
                                 <div className="col-span-2">Qtd (pçs)</div>
                                 <div className="col-span-1"></div>
                             </div>
                             {atados.map((atado, index) => (
                                 <AtadoRow 
                                    key={atado.id}
                                    index={index}
                                    atado={atado}
                                    linkedOps={linkedOps}
                                    availableSizes={availableSizes}
                                    onUpdate={handleUpdateAtado}
                                    onRemove={handleRemoveAtado}
                                 />
                             ))}
                         </>
                     )}
                 </div>

                 <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-6">
                     <button onClick={handleAddAtado} className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 px-4 py-2 rounded-xl transition-colors font-bold">
                         <Plus size={16} /> Adicionar Atado Manual
                     </button>
                     
                     <div className="flex items-center gap-8">
                         <div className="text-right">
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Auditado</p>
                             <div className="flex items-end gap-3 justify-end">
                                 <p className="text-2xl font-black text-slate-800 dark:text-white">{totalAudited}</p>
                                 {difference !== 0 && (
                                     <span className={`text-xs font-bold mb-1 px-2 py-0.5 rounded ${difference > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                         {difference > 0 ? '+' : ''}{difference}
                                     </span>
                                 )}
                             </div>
                         </div>
                         <button 
                             onClick={() => setShowConfirm(true)}
                             disabled={atados.length === 0}
                             className="flex items-center gap-2 text-white bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-brand-600 px-6 py-3 rounded-xl transition-colors font-black uppercase tracking-widest shadow-sm"
                         >
                             <Save size={18} /> Salvar Lote
                         </button>
                     </div>
                 </div>
            </div>

            <ConfirmModal 
                isOpen={showConfirm}
                title="Confirmar Lote"
                message={`Deseja registrar o Lote contendo ${atados.length} atados e total de ${totalAudited} peças?`}
                confirmText="Confirmar Lote"
                onConfirm={() => {
                    setShowConfirm(false);
                    if (difference < 0) {
                        setReplenishmentQuantity(Math.abs(difference));
                        setReplenishmentSize(atados.find(a => a.quantity > 0)?.size || availableSizes[0] || 'U');
                        setReplenishmentColor(atados.find(a => a.quantity > 0)?.color || opRecord.materiaPrima?.selectedColors?.[0] || '');
                        setShowReplenishmentModal(true);
                    } else {
                        onSave(linkedOps, atados);
                    }
                }}
                onCancel={() => setShowConfirm(false)}
            />

            <ConfirmModal 
                isOpen={showReplenishmentModal}
                title="Detectada Falta de Peças"
                message={`Foi detectado um déficit de ${Math.abs(difference)} peças em relação ao informado pelo Corte. Deseja solicitar uma REPOSIÇÃO para o setor de Corte agora?`}
                confirmText="Solicitar Reposição"
                cancelText="Salvar sem Reposição"
                onConfirm={async () => {
                    if (onCreateReplenishment) {
                        await onCreateReplenishment({
                            corteRecordId: opRecord.id,
                            opNumber: linkedOps[0] || 'DESCONHECIDA',
                            productNames: opRecord.products,
                            color: replenishmentColor,
                            size: replenishmentSize,
                            quantity: replenishmentQuantity,
                            part: replenishmentPart,
                            requestedBy: operatorName
                        });
                    }
                    onSave(linkedOps, atados);
                    setShowReplenishmentModal(false);
                }}
                onCancel={() => {
                    onSave(linkedOps, atados);
                    setShowReplenishmentModal(false);
                }}
            >
                <div className="mt-4 p-5 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-xl space-y-5">
                    <div>
                        <p className="text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest mb-3">O que precisa ser reposto?</p>
                        <div className="flex flex-wrap gap-2">
                            {['COMPLETA', ...(opRecord.selectedParts || [])].map(p => (
                                <button
                                    key={p}
                                    onClick={() => setReplenishmentPart(p)}
                                    className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${replenishmentPart === p ? 'bg-amber-500 border-amber-500 text-white shadow-md' : 'bg-white dark:bg-slate-900 text-amber-600 border-amber-200 hover:bg-amber-50'}`}
                                >
                                    {p === 'COMPLETA' ? 'Peça Completa' : p}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {(opRecord.materiaPrima?.selectedColors || []).length > 0 && (
                            <div>
                                <label className="block text-[10px] font-black tracking-widest text-amber-600 uppercase mb-2">Cor</label>
                                <select 
                                    value={replenishmentColor} 
                                    onChange={e => setReplenishmentColor(e.target.value)} 
                                    className="w-full bg-white dark:bg-slate-950 text-slate-800 dark:text-white px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold outline-none"
                                >
                                    {opRecord.materiaPrima?.selectedColors.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                        )}
                        <div>
                            <label className="block text-[10px] font-black tracking-widest text-amber-600 uppercase mb-2">Tamanho</label>
                            <select 
                                value={replenishmentSize} 
                                onChange={e => setReplenishmentSize(e.target.value)} 
                                className="w-full bg-white dark:bg-slate-950 text-slate-800 dark:text-white px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold outline-none"
                            >
                                {availableSizes.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[10px] font-black tracking-widest text-amber-600 uppercase mb-2">Quantidade (pçs)</label>
                            <input 
                                type="number" 
                                value={replenishmentQuantity || ''} 
                                onChange={e => setReplenishmentQuantity(Number(e.target.value))} 
                                className="w-full bg-white dark:bg-slate-950 text-slate-800 dark:text-white px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold outline-none"
                            />
                        </div>
                    </div>
                </div>
            </ConfirmModal>
        </div>
    );
};
