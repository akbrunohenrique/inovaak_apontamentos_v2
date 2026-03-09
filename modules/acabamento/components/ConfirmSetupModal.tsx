import React, { useState, useEffect } from 'react';
import { Play, AlertCircle } from 'lucide-react';
import { ProductionContext, TaskInput } from '../../../types';

interface ConfirmSetupModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    context: ProductionContext;
    task: TaskInput;
}

export const ConfirmSetupModal: React.FC<ConfirmSetupModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    context,
    task
}) => {
    const [confirmCountdown, setConfirmCountdown] = useState(3);

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (isOpen && confirmCountdown > 0) {
            timer = setInterval(() => {
                setConfirmCountdown(prev => prev - 1);
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [isOpen, confirmCountdown]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center gap-4 shrink-0">
                    <div className="bg-brand-500/20 p-3 rounded-full text-brand-500 shrink-0">
                        <AlertCircle className="w-8 h-8" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black text-white">Confirme os Dados</h3>
                        <p className="text-slate-400 text-sm">Verifique o resumo antes de iniciar.</p>
                    </div>
                </div>

                <div className="p-6 overflow-y-auto flex-1 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-300 dark:border-slate-700/50">
                            <span className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Operador</span>
                            <span className="font-bold text-white text-sm">{context.operatorName}</span>
                        </div>
                        <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-300 dark:border-slate-700/50">
                            <span className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Nº OP</span>
                            <div className="flex flex-wrap gap-1">
                                {(Array.isArray(context.opNumber) ? context.opNumber : (context.opNumber ? [context.opNumber] : [])).map((op, idx) => (
                                    <span key={idx} className="bg-slate-700 text-slate-300 px-2 py-0.5 rounded text-xs font-bold">
                                        {op}
                                    </span>
                                ))}
                                {(!context.opNumber || context.opNumber.length === 0) && <span className="text-slate-500 dark:text-slate-400 text-sm">-</span>}
                            </div>
                        </div>
                        <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-300 dark:border-slate-700/50 col-span-2">
                            <span className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Produto</span>
                            <span className="font-bold text-white text-sm">{context.productName || '-'}</span>
                        </div>
                        <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-300 dark:border-slate-700/50">
                            <span className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Máquina</span>
                            <span className="font-bold text-white text-sm">{context.machine}</span>
                        </div>
                        <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-300 dark:border-slate-700/50">
                            <span className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Operação</span>
                            <div className="flex flex-wrap gap-1">
                                {context.applications.map((app, idx) => (
                                    <span key={idx} className="bg-brand-500/20 text-brand-400 px-1.5 py-0.5 rounded text-[10px] font-bold">
                                        {app === 'Outras' && context.applicationCustom ? context.applicationCustom : app}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-300 dark:border-slate-700/50 col-span-2">
                            <span className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Layouts</span>
                            <div className="flex flex-wrap gap-1">
                                {(Array.isArray(context.layoutNumber) ? context.layoutNumber : []).map((layout, idx) => (
                                    <span key={idx} className="bg-slate-700 text-slate-300 px-2 py-0.5 rounded text-xs font-bold">
                                        {layout}
                                    </span>
                                ))}
                                {(!context.layoutNumber || context.layoutNumber.length === 0) && <span className="text-slate-500 dark:text-slate-400 text-sm">-</span>}
                            </div>
                        </div>
                        {context.observations && (
                            <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-300 dark:border-slate-700/50 col-span-2">
                                <span className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Observação</span>
                                <span className="font-bold text-white text-sm">{context.observations}</span>
                            </div>
                        )}
                        <div className="bg-brand-500/10 p-3 rounded-xl border border-brand-500/20 col-span-2 flex justify-between items-center">
                            <div>
                                <span className="block text-[10px] font-black text-brand-500/70 uppercase tracking-wider mb-1">Tamanho</span>
                                <span className="font-black text-brand-400 text-xl">{task.size === 'Único' && task.sizeCustom ? task.sizeCustom : task.size}</span>
                            </div>
                            <div className="text-right">
                                <span className="block text-[10px] font-black text-brand-500/70 uppercase tracking-wider mb-1">Quantidade</span>
                                <span className="font-black text-brand-400 text-3xl">{task.quantity}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t border-slate-200 dark:border-slate-800 flex gap-3 shrink-0 bg-slate-100 dark:bg-slate-900">
                    <button
                        onClick={() => { setConfirmCountdown(3); onClose(); }}
                        className="flex-1 px-4 py-4 rounded-2xl font-black text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                    >
                        CANCELAR
                    </button>
                    <button
                        onClick={() => { setConfirmCountdown(3); onConfirm(); }}
                        disabled={confirmCountdown > 0}
                        className="flex-1 px-4 py-4 rounded-2xl font-black bg-brand-600 hover:bg-brand-500 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {confirmCountdown > 0 ? (
                            `AGUARDE (${confirmCountdown}s)`
                        ) : (
                            <>
                                <Play className="w-5 h-5 fill-current" /> CONFIRMAR
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};
