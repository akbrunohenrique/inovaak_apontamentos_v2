import React, { useState, useMemo } from 'react';
import { Button } from '../../../../components/Button';
import { Input } from '../../../../components/Input';
import { ComboboxInput } from '../../../../components/ComboboxInput';
import {
    FabricColorCategory,
    FabricColor,
    FabricColorVariation,
    addFabricColorVariation,
    updateFabricColorVariation,
    deleteFabricColorVariation
} from '../../../../services/configService';
import { Plus, Pencil, Trash2, X, ChevronDown, ChevronRight, Tag } from 'lucide-react';
import { ConfirmModal } from '../../../../components/ConfirmModal';

interface ComposerSectionProps {
    categories: FabricColorCategory[];
    colors: FabricColor[];
    variations: FabricColorVariation[];
    setVariations: React.Dispatch<React.SetStateAction<FabricColorVariation[]>>;
}

export const ComposerSection: React.FC<ComposerSectionProps> = ({ categories, colors, variations, setVariations }) => {
    const [composerCategory, setComposerCategory] = useState('');
    const [composerColor, setComposerColor] = useState('');
    const [composerVariation, setComposerVariation] = useState('');
    const [composerHex, setComposerHex] = useState('');
    const [variationToEdit, setVariationToEdit] = useState<FabricColorVariation | null>(null);

    const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
    const [expandedColors, setExpandedColors] = useState<string[]>([]);
    const [variationToDelete, setVariationToDelete] = useState<FabricColorVariation | null>(null);

    const handleSubmitComposer = async () => {
        if (!composerCategory.trim() || !composerColor.trim()) return;
        const parentColor = colors.find(c => c.name.toLowerCase() === composerColor.trim().toLowerCase());
        if (!parentColor) return;

        try {
            if (variationToEdit) {
                const updated = await updateFabricColorVariation(variationToEdit.id, {
                    name: composerVariation.trim() || undefined,
                    hex: composerHex.trim() || undefined,
                    colorId: parentColor.id,
                });
                setVariations(variations.map(v => v.id === variationToEdit.id ? updated : v));
                setVariationToEdit(null);
            } else {
                const added = await addFabricColorVariation(
                    parentColor.id,
                    composerVariation.trim() || parentColor.name,
                    composerHex.trim() || parentColor.hex || undefined
                );
                setVariations([...variations, added]);
            }

            setComposerVariation('');
            setComposerHex('');

            if (!expandedCategories.includes(composerCategory.trim())) {
                setExpandedCategories(prev => [...prev, composerCategory.trim()]);
            }
            const colorKey = `${composerCategory.trim()}|${composerColor.trim()}`;
            if (!expandedColors.includes(colorKey)) {
                setExpandedColors(prev => [...prev, colorKey]);
            }
        } catch (error) {
            console.error('Failed to save composer entry', error);
        }
    };

    const startEditingComposer = (variation: FabricColorVariation) => {
        const parentColor = colors.find(c => c.id === variation.colorId);
        const parentCat = parentColor ? categories.find(cat => cat.id === parentColor.categoryId) : null;
        setVariationToEdit(variation);
        setComposerCategory(parentCat?.name || '');
        setComposerColor(parentColor?.name || '');
        setComposerVariation(variation.name || '');
        setComposerHex(variation.hex || '');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelEditingComposer = () => {
        setVariationToEdit(null);
        setComposerCategory('');
        setComposerColor('');
        setComposerVariation('');
        setComposerHex('');
    };

    const deleteVariation = async () => {
        if (!variationToDelete) return;
        try {
            await deleteFabricColorVariation(variationToDelete.id);
            setVariations(variations.filter(v => v.id !== variationToDelete.id));
            setVariationToDelete(null);
        } catch (error) {
            console.error('Failed to delete variation', error);
        }
    };

    const categoriasUnicas = useMemo(() => {
        return Array.from(new Set([
            ...categories.map(c => c.name),
        ])).filter(Boolean).sort();
    }, [categories]);

    const coresFiltradas = useMemo(() => {
        if (!composerCategory.trim()) return [];
        const cat = categories.find(c => c.name.toLowerCase() === composerCategory.toLowerCase());
        if (!cat) return [];
        return colors.filter(c => c.categoryId === cat.id).map(c => c.name).sort();
    }, [colors, categories, composerCategory]);

    const groupedData = useMemo(() => {
        const groups: Record<string, Record<string, FabricColorVariation[]>> = {};
        colors.forEach(color => {
            const cat = categories.find(c => c.id === color.categoryId);
            const catName = cat ? cat.name : 'Sem Categoria';
            if (!groups[catName]) groups[catName] = {};
            if (!groups[catName][color.name]) groups[catName][color.name] = [];

            const colorVariations = variations.filter(v => v.colorId === color.id);
            groups[catName][color.name] = colorVariations;
        });
        return groups;
    }, [categories, colors, variations]);

    const toggleCategory = (cat: string) => {
        setExpandedCategories(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]);
    };

    const toggleColor = (colorKey: string) => {
        setExpandedColors(prev => prev.includes(colorKey) ? prev.filter(c => c !== colorKey) : [...prev, colorKey]);
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <div className="bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 dark:border-slate-700 space-y-4">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">Montar Variação de Cor Final</h3>
                <div className="flex flex-col md:flex-row gap-3 items-start animate-in fade-in slide-in-from-top-2">
                    <div className="flex-1 w-full relative">
                        <ComboboxInput
                            label="1. Categoria *"
                            value={composerCategory}
                            onChange={setComposerCategory}
                            options={categoriasUnicas}
                            placeholder="Ex: Cores Claras"
                            className="mb-0"
                        />
                    </div>

                    {composerCategory.trim() && (
                        <div className="flex-1 w-full animate-in fade-in slide-in-from-left-4 duration-300">
                            <ComboboxInput
                                label="2. Cor Principal *"
                                value={composerColor}
                                onChange={setComposerColor}
                                options={coresFiltradas}
                                placeholder="Ex: Branco"
                                className="mb-0 border-brand-500/50"
                            />
                        </div>
                    )}

                    {composerCategory.trim() && composerColor.trim() && (
                        <div className="flex-1 w-full animate-in fade-in slide-in-from-left-4 duration-300 flex gap-2 items-end">
                            <div className="flex-1">
                                <Input
                                    label="3. Variação (Opcional)"
                                    value={composerVariation}
                                    onChange={(e) => setComposerVariation(e.target.value)}
                                    placeholder="Ex: Gelo, Neve"
                                    className="mb-0 border-brand-500/50"
                                    onKeyDown={(e) => e.key === 'Enter' && handleSubmitComposer()}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Hex</label>
                                <div className="h-[52px] w-[52px] flex items-center justify-center bg-white dark:bg-slate-950 dark:bg-slate-100 border border-slate-200 dark:border-slate-800 dark:border-slate-700 rounded-xl overflow-hidden">
                                    <input type="color" value={composerHex || '#ffffff'} onChange={e => setComposerHex(e.target.value)} className="w-full h-full cursor-pointer border-none p-0 outline-none" title="Cor" />
                                </div>
                            </div>
                        </div>
                    )}

                    {composerCategory.trim() && composerColor.trim() && (
                        <div className="pt-7 w-full md:w-auto animate-in fade-in zoom-in-95 duration-300 flex items-center gap-2">
                            <Button
                                onClick={handleSubmitComposer}
                                disabled={!composerCategory.trim() || !composerColor.trim()}
                                className={`h-[52px] w-full md:w-auto px-6 font-bold flex items-center justify-center gap-2 ${variationToEdit ? 'bg-orange-500 hover:bg-orange-600 text-white border-transparent' : 'bg-green-500 hover:bg-green-600 text-white border-transparent'}`}
                            >
                                {variationToEdit ? (
                                    <>Salvar Alteração</>
                                ) : (
                                    <><Plus size={18} strokeWidth={3} /> {composerVariation.trim() ? 'Adicionar Variação' : 'Adicionar Cor'}</>
                                )}
                            </Button>
                            {variationToEdit && (
                                <Button variant="outline" onClick={cancelEditingComposer} className="h-[52px] px-4 border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900" title="Cancelar Edição">
                                    <X size={20} />
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 overflow-hidden">
                <div className="grid grid-cols-1 divide-y divide-slate-100 dark:divide-slate-700">
                    {Object.keys(groupedData).length === 0 ? (
                        <div className="p-8 text-center text-slate-400 italic">Nenhuma cor cadastrada.</div>
                    ) : (
                        Object.entries(groupedData).map(([catName, colorsData]) => {
                            const colorsCount = Object.keys(colorsData).length;
                            const isCatExpanded = expandedCategories.includes(catName);

                            return (
                                <div key={catName} className="flex flex-col">
                                    <button
                                        onClick={() => toggleCategory(catName)}
                                        className="w-full bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-900 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 p-3 text-sm font-black text-slate-600 dark:text-slate-300 flex items-center justify-between border-b border-slate-100 dark:border-slate-700 transition-colors"
                                    >
                                        <div className="flex items-center gap-2">
                                            <Tag size={16} className="text-brand-500" />
                                            {catName}
                                            <span className="text-xs font-medium text-slate-400 dark:text-slate-500 ml-2 bg-slate-200 dark:bg-slate-800 dark:bg-slate-100 px-2 py-0.5 rounded-full">
                                                {colorsCount} cor{colorsCount !== 1 && 'es'}
                                            </span>
                                        </div>
                                        {isCatExpanded ? <ChevronDown size={18} className="text-slate-400" /> : <ChevronRight size={18} className="text-slate-400" />}
                                    </button>

                                    {isCatExpanded && (
                                        <div className="flex flex-col border-b border-slate-100 dark:border-slate-700/50 bg-white dark:bg-slate-950 dark:bg-slate-100">
                                            {Object.entries(colorsData).map(([colorName, colorVariations]) => {
                                                const colorKey = `${catName}|${colorName}`;
                                                const isColorExpanded = expandedColors.includes(colorKey);
                                                const parentColor = colors.find(c => c.name === colorName);
                                                const hasVariations = colorVariations.length > 0;

                                                return (
                                                    <div key={colorKey} className="flex flex-col">
                                                        <div className="flex items-center justify-between p-3 pl-8 hover:bg-slate-50 dark:hover:bg-slate-950 dark:hover:bg-slate-200/50 transition-colors group border-b border-slate-50 dark:border-slate-800/50">
                                                            <div className="flex items-center gap-2">
                                                                <button onClick={() => toggleColor(colorKey)} className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300 hover:text-brand-500 transition-colors">
                                                                    <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-700 shadow-sm" style={{ backgroundColor: parentColor?.hex || '#ccc' }} />
                                                                    {colorName}
                                                                </button>
                                                                {hasVariations && (
                                                                    <button onClick={() => toggleColor(colorKey)} className="text-xs text-slate-400 hover:text-brand-500 hover:bg-slate-100 dark:hover:bg-slate-900 dark:hover:bg-slate-200 p-1 px-2 rounded-lg flex items-center gap-1 transition-colors">
                                                                        {colorVariations.length} variação{colorVariations.length !== 1 && 'ões'} {isColorExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {isColorExpanded && (
                                                            <div className="flex flex-col bg-slate-50 dark:bg-slate-950/50 dark:bg-slate-100/50 pb-2">
                                                                {hasVariations ? (
                                                                    colorVariations.map(variation => (
                                                                        <div key={variation.id} className="flex items-center justify-between p-2 pl-14 hover:bg-slate-100 dark:hover:bg-slate-900 dark:hover:bg-slate-200 transition-colors group">
                                                                            <div className="flex items-center gap-2 text-sm font-medium">
                                                                                <span className="text-brand-600 dark:text-brand-400 font-bold flex items-center gap-2">
                                                                                    <div className="w-3 h-3 rounded-full border border-slate-300 dark:border-slate-700" style={{ backgroundColor: variation.hex || parentColor?.hex || '#ccc' }} />
                                                                                    {variation.name}
                                                                                </span>
                                                                            </div>
                                                                            <div className="flex items-center gap-1 transition-all">
                                                                                <Button
                                                                                    variant="outline"
                                                                                    className="text-orange-400 hover:text-orange-500 border-orange-300 dark:border-orange-500/30 hover:border-orange-400 hover:bg-orange-50 dark:border-slate-600 dark:hover:bg-orange-900/20 h-7 w-7 p-0 flex items-center justify-center shrink-0"
                                                                                    onClick={() => startEditingComposer(variation)}
                                                                                    title="Editar Variação"
                                                                                >
                                                                                    <Pencil size={13} />
                                                                                </Button>
                                                                                <Button
                                                                                    variant="outline"
                                                                                    className="text-red-400 hover:text-red-500 border-red-300 dark:border-red-500/30 hover:border-red-400 hover:bg-red-50 dark:border-slate-600 dark:hover:bg-red-900/20 h-7 w-7 p-0 flex items-center justify-center shrink-0"
                                                                                    onClick={() => setVariationToDelete(variation)}
                                                                                    title="Excluir Variação"
                                                                                >
                                                                                    <Trash2 size={13} />
                                                                                </Button>
                                                                            </div>
                                                                        </div>
                                                                    ))
                                                                ) : (
                                                                    <div className="px-14 py-2">
                                                                        <div className="bg-brand-50 border border-brand-100 dark:bg-brand-900/10 dark:border-brand-500/20 rounded-md p-2">
                                                                            <p className="text-xs text-brand-600 dark:text-brand-400 font-medium">Nenhuma variação cadastrada para esta cor.</p>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            <ConfirmModal
                isOpen={!!variationToDelete}
                onCancel={() => setVariationToDelete(null)}
                onConfirm={deleteVariation}
                title="Excluir Variação"
                message={`Tem certeza que deseja remover a variação "${variationToDelete?.name}"?`}
                confirmText="Sim, remover"
                cancelText="Cancelar"
            />
        </div>
    );
};
