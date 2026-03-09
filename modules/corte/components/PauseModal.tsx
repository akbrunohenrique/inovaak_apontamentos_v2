import React, { useState, useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Input } from '../../../components/Input';
import { Button } from '../../../components/Button';

interface PauseModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (reason: string) => void;
    pauseReasons: import('../../../services/configService').PauseReasonConfig[];
}

export const PauseModal: React.FC<PauseModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    pauseReasons,
}) => {
    const [pauseObservation, setPauseObservation] = useState('');

    // Reset when opened
    useEffect(() => {
        if (isOpen) {
            setPauseObservation('');
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-100 dark:bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-slate-800 dark:border-slate-700 animate-in zoom-in-95 duration-200">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center gap-3 bg-amber-50 dark:bg-amber-900/20">
                    <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-xl text-amber-600 dark:text-amber-400">
                        <AlertTriangle size={24} />
                    </div>
                    <h3 className="font-black text-xl text-slate-800 dark:text-white">Motivo da Pausa</h3>
                </div>

                <div className="p-6 space-y-3">
                    {pauseReasons.map((reasonObj) => (
                        <button
                            key={reasonObj.id}
                            onClick={() => {
                                if (reasonObj.name === 'Outros') {
                                    // Keep observation clear but do not auto close
                                    setPauseObservation('');
                                } else {
                                    onConfirm(reasonObj.name);
                                }
                            }}
                            className={`w-full text-left px-5 py-4 rounded-xl font-bold transition-all ${pauseObservation !== '' && reasonObj.name === 'Outros'
                                ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                                : 'text-slate-700 dark:text-slate-300 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 hover:bg-amber-50 dark:bg-slate-100 dark:hover:bg-amber-900/30 border border-slate-200 dark:border-slate-800 dark:border-slate-700 hover:border-amber-300 dark:hover:border-amber-700'
                                }`}
                        >
                            {reasonObj.name}
                        </button>
                    ))}

                    {/* Input para Outros */}
                    <div className={`overflow-hidden transition-all duration-300 max-h-40`}>
                        <div className="pt-2">
                            <label className="block text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Motivo Personalizado</label>
                            <div className="flex gap-2">
                                <Input
                                    label=""
                                    value={pauseObservation}
                                    onChange={(e) => setPauseObservation(e.target.value)}
                                    placeholder="Descreva o motivo..."
                                    className="flex-1 !mb-0"
                                />
                                <Button
                                    onClick={() => {
                                        if (pauseObservation.trim()) {
                                            onConfirm(pauseObservation);
                                        }
                                    }}
                                    disabled={!pauseObservation.trim()}
                                >
                                    Confirmar
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-slate-50 dark:bg-slate-950 dark:bg-slate-100/50 border-t border-slate-100 dark:border-slate-700">
                    <button
                        onClick={onClose}
                        className="w-full py-3 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 font-bold uppercase tracking-widest text-sm"
                    >
                        Cancelar
                    </button>
                </div>
            </div>
        </div>
    );
};
