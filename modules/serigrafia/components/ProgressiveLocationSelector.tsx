import React, { useState, useMemo } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { PrintLocation } from '../../../services/configService';

interface ProgressiveLocationSelectorProps {
    locations: PrintLocation[];
    onSelect: (formattedLocation: string) => void;
    onCancel?: () => void;
}

export const ProgressiveLocationSelector: React.FC<ProgressiveLocationSelectorProps> = ({
    locations,
    onSelect,
    onCancel
}) => {
    const [selectedCategoria, setSelectedCategoria] = useState<string | null>(null);
    const [selectedZona, setSelectedZona] = useState<string | null>(null);

    // Deriva dados únicos
    const categorias = useMemo(() => {
        const cats = new Set<string>();
        locations.forEach(l => cats.add(l.categoria));
        return Array.from(cats).sort();
    }, [locations]);

    const zonas = useMemo(() => {
        if (!selectedCategoria) return [];
        const zs = new Set<string>();
        locations.filter(l => l.categoria === selectedCategoria).forEach(l => zs.add(l.zona_macro));
        return Array.from(zs).sort();
    }, [locations, selectedCategoria]);

    const detalhes = useMemo(() => {
        if (!selectedCategoria || !selectedZona) return [];
        const ds = new Set<string>();
        locations
            .filter(l => l.categoria === selectedCategoria && l.zona_macro === selectedZona && l.detalhe)
            .forEach(l => ds.add(l.detalhe as string));
        return Array.from(ds).sort();
    }, [locations, selectedCategoria, selectedZona]);

    const handleConfirm = (detalhe?: string) => {
        if (!selectedCategoria || !selectedZona) return;
        let parts = [selectedCategoria, selectedZona];
        if (detalhe) {
            parts.push(detalhe);
        }
        onSelect(parts.join(' > '));
        // Reseta estado para próximo uso
        setSelectedCategoria(null);
        setSelectedZona(null);
    };

    // Fase 1: Escolha da Categoria
    if (!selectedCategoria) {
        return (
            <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-200">
                <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                        Qual é o tipo de peça?
                    </p>
                    {onCancel && (
                        <button onClick={onCancel} className="text-xs font-bold text-slate-400 hover:text-slate-600">
                            Cancelar
                        </button>
                    )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {categorias.map((cat, index) => (
                        <button
                            key={`cat-${cat}-${index}`}
                            onClick={() => setSelectedCategoria(cat)}
                            className="p-4 rounded-xl border-2 border-slate-200 dark:border-slate-800 dark:border-slate-700 hover:border-brand-500 hover:bg-brand-50/50 dark:hover:bg-brand-500/10 transition-all text-left flex items-center justify-center gap-2 group"
                        >
                            <span className="font-black text-slate-700 dark:text-slate-300 dark:text-slate-200 group-hover:text-brand-600 dark:group-hover:text-brand-400">
                                {cat}
                            </span>
                        </button>
                    ))}
                    {categorias.length === 0 && (
                        <p className="text-xs text-slate-400 col-span-full italic">Nenhum local cadastrado no sistema.</p>
                    )}
                </div>
            </div>
        );
    }

    // Fase 2: Escolha da Zona Macro
    if (!selectedZona) {
        return (
            <div className="space-y-3 animate-in fade-in slide-in-from-right-4 duration-200">
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setSelectedCategoria(null)}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-brand-500 transition-colors"
                    >
                        <ArrowLeft size={16} />
                    </button>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                        <span className="font-black text-slate-800 dark:text-white dark:text-slate-200">{selectedCategoria}</span> selecionado. Qual a zona da estampa?
                    </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {zonas.map((zona, index) => (
                        <button
                            key={`zona-${zona}-${index}`}
                            onClick={() => setSelectedZona(zona)}
                            className="p-3 rounded-xl border-2 border-slate-200 dark:border-slate-800 dark:border-slate-700 hover:border-brand-500 hover:bg-brand-50/50 dark:hover:bg-brand-500/10 transition-all flex items-center justify-center group"
                        >
                            <span className="font-bold text-sm text-slate-700 dark:text-slate-300 dark:text-slate-200 group-hover:text-brand-600 dark:group-hover:text-brand-400">
                                {zona}
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    // Fase 3: Detalhamento (Opcional) e Confirmação
    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
            <div className="flex items-center gap-2">
                <button
                    onClick={() => setSelectedZona(null)}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-brand-500 transition-colors"
                >
                    <ArrowLeft size={16} />
                </button>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-tight">
                    <span className="font-black text-slate-800 dark:text-white dark:text-slate-200">{selectedZona}</span> selecionado. Qual a posição exata?
                </p>
            </div>

            {detalhes.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                    {detalhes.map((detalhe, index) => (
                        <button
                            key={`detalhe-${detalhe}-${index}`}
                            onClick={() => handleConfirm(detalhe)}
                            className="p-3 flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 dark:border-slate-700 hover:border-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10 transition-colors group"
                        >
                            <span className="font-bold text-sm text-slate-700 dark:text-slate-300 group-hover:text-brand-600 dark:group-hover:text-brand-400">
                                {detalhe}
                            </span>
                            <Check size={16} className="text-brand-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                    ))}
                </div>
            ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 p-2 rounded-lg">Nenhum detalhe específico cadastrado para esta zona.</p>
            )}

            {/* Botão de atalho verde gigante */}
            <button
                onClick={() => handleConfirm()}
                className="w-full flex items-center justify-center gap-2 p-3 mt-2 rounded-xl bg-green-500 hover:bg-green-600 text-white font-black uppercase tracking-widest transition-colors shadow-lg shadow-green-500/30"
            >
                <Check size={20} />
                <span>CONFIRMAR {selectedZona.toUpperCase()}</span>
            </button>
        </div>
    );
};
