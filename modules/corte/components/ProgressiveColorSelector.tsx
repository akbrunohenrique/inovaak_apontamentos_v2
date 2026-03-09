import React, { useState, useMemo } from 'react';
import { ArrowLeft, Check, Folders, Palette } from 'lucide-react';
import { FabricColor, FabricColorCategory, FabricColorVariation } from '../../../services/configService';

interface ProgressiveColorSelectorProps {
    categories: FabricColorCategory[];
    colors: FabricColor[];
    variations: FabricColorVariation[];
    onSelect: (formattedColor: string) => void;
    onCancel?: () => void;
}

export const ProgressiveColorSelector: React.FC<ProgressiveColorSelectorProps> = ({
    categories,
    colors,
    variations,
    onSelect,
    onCancel
}) => {
    const [selectedCategoryName, setSelectedCategoryName] = useState<string | null>(null);
    const [selectedMainColor, setSelectedMainColor] = useState<FabricColor | null>(null);

    // Filter categories that actually have colors
    const activeCategoryNames = useMemo(() => {
        const cats = new Set<string>();
        colors.forEach(c => {
            if (c.categoryId) {
                const cat = categories.find(cat => cat.id === c.categoryId);
                if (cat) cats.add(cat.name);
            } else {
                cats.add('Sem Categoria');
            }
        });
        return Array.from(cats).sort((a, b) => {
            if (a === 'Sem Categoria') return 1;
            if (b === 'Sem Categoria') return -1;
            return a.localeCompare(b);
        });
    }, [colors, categories]);

    // Colors inside selected category
    const availableColors = useMemo(() => {
        if (!selectedCategoryName) return [];
        if (selectedCategoryName === 'Sem Categoria') {
            return colors.filter(c => !c.categoryId).sort((a, b) => a.name.localeCompare(b.name));
        }
        const cat = categories.find(c => c.name === selectedCategoryName);
        if (!cat) return [];
        return colors.filter(c => c.categoryId === cat.id).sort((a, b) => a.name.localeCompare(b.name));
    }, [colors, categories, selectedCategoryName]);

    // Variations inside selected color
    const availableVariations = useMemo(() => {
        if (!selectedMainColor) return [];
        return variations.filter(v => v.colorId === selectedMainColor.id).sort((a, b) => a.name.localeCompare(b.name));
    }, [variations, selectedMainColor]);

    const handleConfirm = (variationName?: string) => {
        if (!selectedMainColor) return;
        let parts = [selectedCategoryName === 'Sem Categoria' ? '' : selectedCategoryName, selectedMainColor.name];
        // Clean empty parts if category didn't exist
        parts = parts.filter(Boolean);

        if (variationName) {
            parts.push(variationName);
        }
        onSelect(parts.join(' > '));
        setSelectedCategoryName(null);
        setSelectedMainColor(null);
    };

    // Phase 1: Choose Category
    if (!selectedCategoryName) {
        return (
            <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-200">
                <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                        Qual é a Categoria da Cor?
                    </p>
                    {onCancel && (
                        <button onClick={onCancel} className="text-xs font-bold text-slate-400 hover:text-slate-600">
                            Cancelar
                        </button>
                    )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {activeCategoryNames.map((cat, index) => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategoryName(cat)}
                            className="p-4 rounded-xl border-2 border-slate-200 dark:border-slate-800 dark:border-slate-700 hover:border-brand-500 hover:bg-brand-50/50 dark:hover:bg-brand-500/10 transition-all text-left flex items-center justify-center gap-2 group"
                        >
                            <Folders size={16} className="text-slate-400 group-hover:text-brand-500 transition-colors" />
                            <span className="font-black text-slate-700 dark:text-slate-300 dark:text-slate-200 group-hover:text-brand-600 dark:group-hover:text-brand-400">
                                {cat}
                            </span>
                        </button>
                    ))}
                    {activeCategoryNames.length === 0 && (
                        <p className="text-xs text-slate-400 col-span-full italic">Nenhuma categoria com cores cadastrada no sistema.</p>
                    )}
                </div>
            </div>
        );
    }

    // Phase 2: Choose Main Color
    if (!selectedMainColor) {
        return (
            <div className="space-y-3 animate-in fade-in slide-in-from-right-4 duration-200">
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setSelectedCategoryName(null)}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-brand-500 transition-colors"
                    >
                        <ArrowLeft size={16} />
                    </button>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-tight">
                        <span className="font-black text-slate-800 dark:text-white dark:text-slate-200">{selectedCategoryName}</span> selecionada. Qual é a cor exata?
                    </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {availableColors.map((color) => (
                        <button
                            key={color.id}
                            onClick={() => setSelectedMainColor(color)}
                            className="p-4 rounded-xl border-2 border-slate-200 dark:border-slate-800 dark:border-slate-700 hover:border-brand-500 hover:bg-brand-50/50 dark:hover:bg-brand-500/10 transition-all text-left flex items-center justify-center gap-2 group"
                        >
                            <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-700 shadow-sm shrink-0" style={{ backgroundColor: color.hex }} />
                            <span className="font-black text-slate-700 dark:text-slate-300 dark:text-slate-200 group-hover:text-brand-600 dark:group-hover:text-brand-400 truncate">
                                {color.name}
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    // Phase 3: Choose Variation (Optional) and Confirm
    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
            <div className="flex items-center gap-2">
                <button
                    onClick={() => setSelectedMainColor(null)}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-brand-500 transition-colors"
                >
                    <ArrowLeft size={16} />
                </button>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full border border-slate-400" style={{ backgroundColor: selectedMainColor.hex }} />
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-tight">
                        <span className="font-black text-slate-800 dark:text-white dark:text-slate-200">{selectedMainColor.name}</span> selecionado. Qual a variação exata? (Opcional)
                    </p>
                </div>
            </div>

            {availableVariations.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                    {availableVariations.map((variation) => (
                        <button
                            key={variation.id}
                            onClick={() => handleConfirm(variation.name)}
                            className="p-3 flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 dark:border-slate-700 hover:border-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10 transition-colors group"
                        >
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full border border-slate-300 dark:border-slate-700" style={{ backgroundColor: variation.hex }} />
                                <span className="font-bold text-sm text-slate-700 dark:text-slate-300 group-hover:text-brand-600 dark:group-hover:text-brand-400 truncate">
                                    {variation.name}
                                </span>
                            </div>
                            <Check size={16} className="text-brand-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                    ))}
                </div>
            ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 p-2 rounded-lg">Nenhuma variação específica cadastrada para esta cor.</p>
            )}

            {/* Giant green confirm button without variation */}
            <button
                onClick={() => handleConfirm()}
                className="w-full flex items-center justify-center gap-2 p-3 mt-2 rounded-xl bg-green-500 hover:bg-green-600 text-white font-black uppercase tracking-widest transition-colors shadow-lg shadow-green-500/30"
            >
                <Check size={20} />
                <span>CONFIRMAR {selectedMainColor.name.toUpperCase()} (SEM VARIAÇÃO)</span>
            </button>
        </div>
    );
};
