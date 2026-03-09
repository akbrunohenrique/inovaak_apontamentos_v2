import React, { useState, useMemo } from 'react';
import { Button } from '../../../../components/Button';
import { Input } from '../../../../components/Input';
import { ComboboxInput } from '../../../../components/ComboboxInput';
import {
    PrintLocation,
    PrintCategory,
    PrintMacroZona,
    addPrintLocation,
    updatePrintLocation,
    deletePrintLocation
} from '../../../../services/configService';
import { Plus, Trash2, X, ChevronDown, ChevronRight, Layers, Tag, Pencil } from 'lucide-react';
import { ConfirmModal } from '../../../../components/ConfirmModal';

interface ComposerSectionProps {
    categories: PrintCategory[];
    macroZonas: PrintMacroZona[];
    locations: PrintLocation[];
    setLocations: React.Dispatch<React.SetStateAction<PrintLocation[]>>;
}

export const ComposerSection: React.FC<ComposerSectionProps> = ({ categories, macroZonas, locations, setLocations }) => {
    const [categoriaComposer, setCategoriaComposer] = useState('');
    const [zonaMacroComposer, setZonaMacroComposer] = useState('');
    const [detalheComposer, setDetalheComposer] = useState('');
    const [locationToEdit, setLocationToEdit] = useState<PrintLocation | null>(null);

    const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
    const [expandedZonas, setExpandedZonas] = useState<string[]>([]);
    const [locationToDelete, setLocationToDelete] = useState<PrintLocation | null>(null);

    const handleSubmitComposer = async () => {
        if (!categoriaComposer.trim() || !zonaMacroComposer.trim()) return;
        try {
            if (locationToEdit) {
                const updated = await updatePrintLocation(locationToEdit.id, {
                    categoria: categoriaComposer.trim(),
                    zona_macro: zonaMacroComposer.trim(),
                    detalhe: detalheComposer.trim() || undefined
                });
                setLocations(locations.map(l => l.id === locationToEdit.id ? updated : l));
                setLocationToEdit(null);
            } else {
                const added = await addPrintLocation(categoriaComposer.trim(), zonaMacroComposer.trim(), detalheComposer.trim() || undefined);
                setLocations([...locations, added]);
            }

            setCategoriaComposer('');
            setZonaMacroComposer('');
            setDetalheComposer('');

            if (categoriaComposer.trim() && !expandedCategories.includes(categoriaComposer.trim())) {
                setExpandedCategories(prev => [...prev, categoriaComposer.trim()]);
            }
            const zonaKey = `${categoriaComposer.trim()}|${zonaMacroComposer.trim()}`;
            if (zonaMacroComposer.trim() && !expandedZonas.includes(zonaKey)) {
                setExpandedZonas(prev => [...prev, zonaKey]);
            }
        } catch (error) {
            console.error('Failed to save print location', error);
        }
    };

    const startEditingComposer = (loc: PrintLocation) => {
        setLocationToEdit(loc);
        setCategoriaComposer(loc.categoria || '');
        setZonaMacroComposer(loc.zona_macro || '');
        setDetalheComposer(loc.detalhe || '');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelEditingComposer = () => {
        setLocationToEdit(null);
        setCategoriaComposer('');
        setZonaMacroComposer('');
        setDetalheComposer('');
    };

    const handleDelete = async () => {
        if (!locationToDelete) return;
        try {
            await deletePrintLocation(locationToDelete.id);
            setLocations(locations.filter(l => l.id !== locationToDelete.id));
            setLocationToDelete(null);
        } catch (error) {
            console.error('Failed to delete print location', error);
        }
    };

    const categoriasUnicas = useMemo(() => {
        return Array.from(new Set([
            ...categories.map(c => c.name),
            ...locations.map(l => l.categoria)
        ])).filter(Boolean).sort();
    }, [locations, categories]);

    const zonasMacrosFiltradas = useMemo(() => {
        const matchingZonasFromTable = macroZonas.filter(z => {
            const parentCat = categories.find(c => c.id === z.categoryId);
            return parentCat && parentCat.name.toLowerCase() === categoriaComposer.toLowerCase();
        }).map(z => z.name);

        return Array.from(new Set([
            ...matchingZonasFromTable,
            ...locations
                .filter(l => !categoriaComposer || (l.categoria && l.categoria.toLowerCase() === categoriaComposer.toLowerCase()))
                .map(l => l.zona_macro)
        ])).filter(Boolean).sort();
    }, [locations, categories, macroZonas, categoriaComposer]);

    const groupedLocations = useMemo(() => {
        const groups: Record<string, Record<string, PrintLocation[]>> = {};
        locations.forEach(loc => {
            const cat = loc.categoria || 'Sem Categoria';
            const zona = loc.zona_macro || 'Sem Zona';
            if (!groups[cat]) groups[cat] = {};
            if (!groups[cat][zona]) groups[cat][zona] = [];
            groups[cat][zona].push(loc);
        });
        return groups;
    }, [locations]);

    const toggleCategory = (cat: string) => {
        setExpandedCategories(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]);
    };

    const toggleZona = (zonaKey: string) => {
        setExpandedZonas(prev => prev.includes(zonaKey) ? prev.filter(z => z !== zonaKey) : [...prev, zonaKey]);
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <div className="bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 dark:border-slate-700 space-y-4">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">Montar Local Final de Estampa</h3>
                <div className="flex flex-col md:flex-row gap-3 items-start animate-in fade-in slide-in-from-top-2">
                    <div className="flex-1 w-full relative">
                        <ComboboxInput
                            label="1. Categoria *"
                            value={categoriaComposer}
                            onChange={setCategoriaComposer}
                            options={categoriasUnicas}
                            placeholder="Ex: Roupa Superior"
                            className="mb-0"
                        />
                    </div>

                    {categoriaComposer.trim() && (
                        <div className="flex-1 w-full animate-in fade-in slide-in-from-left-4 duration-300">
                            <ComboboxInput
                                label="2. Zona Macro *"
                                value={zonaMacroComposer}
                                onChange={setZonaMacroComposer}
                                options={zonasMacrosFiltradas}
                                placeholder="Ex: Frente, Costas"
                                className="mb-0 border-brand-500/50"
                            />
                        </div>
                    )}

                    {categoriaComposer.trim() && zonaMacroComposer.trim() && (
                        <div className="flex-1 w-full animate-in fade-in slide-in-from-left-4 duration-300">
                            <Input
                                label="3. Detalhe (Opcional)"
                                value={detalheComposer}
                                onChange={(e) => setDetalheComposer(e.target.value)}
                                placeholder="Ex: Centralizado"
                                className="mb-0 border-brand-500/50"
                                onKeyDown={(e) => e.key === 'Enter' && handleSubmitComposer()}
                            />
                        </div>
                    )}

                    {categoriaComposer.trim() && zonaMacroComposer.trim() && (
                        <div className="pt-7 w-full md:w-auto animate-in fade-in zoom-in-95 duration-300 flex items-center gap-2">
                            <Button
                                onClick={handleSubmitComposer}
                                disabled={!categoriaComposer.trim() || !zonaMacroComposer.trim()}
                                className={`h-[52px] w-full md:w-auto px-6 font-bold flex items-center justify-center gap-2 ${locationToEdit ? 'bg-orange-500 hover:bg-orange-600 text-white border-transparent' : 'bg-green-500 hover:bg-green-600 text-white border-transparent'}`}
                            >
                                {locationToEdit ? (
                                    <>Salvar Alteração</>
                                ) : (
                                    <><Plus size={18} strokeWidth={3} /> {detalheComposer.trim() ? 'Adicionar Detalhe' : 'Adicionar Zona'}</>
                                )}
                            </Button>
                            {locationToEdit && (
                                <Button
                                    variant="outline"
                                    onClick={cancelEditingComposer}
                                    className="h-[52px] px-4 border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900"
                                    title="Cancelar Edição"
                                >
                                    <X size={20} />
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 overflow-hidden">
                <div className="grid grid-cols-1 divide-y divide-slate-100 dark:divide-slate-700">
                    {locations.length === 0 ? (
                        <div className="p-8 text-center text-slate-400 italic">Nenhum local cadastrado.</div>
                    ) : (
                        Object.entries(groupedLocations).map(([catName, zonasData]) => {
                            const catZonasCount = Object.keys(zonasData).length;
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
                                                {catZonasCount} zona{catZonasCount !== 1 && 's'}
                                            </span>
                                        </div>
                                        {isCatExpanded ? <ChevronDown size={18} className="text-slate-400" /> : <ChevronRight size={18} className="text-slate-400" />}
                                    </button>

                                    {isCatExpanded && (
                                        <div className="flex flex-col border-b border-slate-100 dark:border-slate-700/50 bg-white dark:bg-slate-950 dark:bg-slate-100">
                                            {Object.entries(zonasData).map(([zonaName, locs]) => {
                                                const zonaKey = `${catName}|${zonaName}`;
                                                const isZonaExpanded = expandedZonas.includes(zonaKey);
                                                const hasDetails = locs.some(l => l.detalhe);

                                                return (
                                                    <div key={zonaKey} className="flex flex-col">
                                                        <div className="flex items-center justify-between p-3 pl-8 hover:bg-slate-50 dark:hover:bg-slate-950 dark:hover:bg-slate-200/50 transition-colors group border-b border-slate-50 dark:border-slate-800/50">
                                                            <div className="flex items-center gap-2">
                                                                <button onClick={() => toggleZona(zonaKey)} className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300 hover:text-brand-500 transition-colors">
                                                                    <Layers size={14} className="text-brand-400" />
                                                                    {zonaName}
                                                                </button>
                                                                {hasDetails && (
                                                                    <button onClick={() => toggleZona(zonaKey)} className="text-xs text-slate-400 hover:text-brand-500 hover:bg-slate-100 dark:hover:bg-slate-900 dark:hover:bg-slate-200 p-1 px-2 rounded-lg flex items-center gap-1 transition-colors">
                                                                        {locs.filter(l => !!l.detalhe).length} detalhes {isZonaExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                                                                    </button>
                                                                )}
                                                            </div>

                                                            {locs.some(l => !l.detalhe) && (
                                                                <Button
                                                                    variant="outline"
                                                                    className="text-red-400 hover:text-red-500 border-red-300 dark:border-red-500/30 hover:border-red-400 hover:bg-red-50 dark:border-slate-600 dark:hover:bg-red-900/20 transition-all h-8 w-8 p-0 flex items-center justify-center shrink-0"
                                                                    onClick={(e) => { e.stopPropagation(); setLocationToDelete(locs.find(l => !l.detalhe)!); }}
                                                                    title="Excluir Zona Genérica"
                                                                >
                                                                    <Trash2 size={16} />
                                                                </Button>
                                                            )}
                                                        </div>

                                                        {isZonaExpanded && (
                                                            <div className="flex flex-col bg-slate-50 dark:bg-slate-950/50 dark:bg-slate-100/50 pb-2">
                                                                {hasDetails ? (
                                                                    locs.filter(l => !!l.detalhe).map(location => (
                                                                        <div key={location.id} className="flex items-center justify-between p-2 pl-14 hover:bg-slate-100 dark:hover:bg-slate-900 dark:hover:bg-slate-200 transition-colors group">
                                                                            <div className="flex items-center gap-2 text-sm font-medium">
                                                                                <span className="text-brand-600 dark:text-brand-400 font-bold flex items-center gap-2">
                                                                                    <div className="w-1.5 h-1.5 rounded-full bg-brand-500/50" />
                                                                                    {location.detalhe}
                                                                                </span>
                                                                            </div>
                                                                            <div className="flex items-center gap-1 transition-all">
                                                                                <Button
                                                                                    variant="outline"
                                                                                    className="text-orange-400 hover:text-orange-500 border-orange-300 dark:border-orange-500/30 hover:border-orange-400 hover:bg-orange-50 dark:border-slate-600 dark:hover:bg-orange-900/20 h-7 w-7 p-0 flex items-center justify-center shrink-0"
                                                                                    onClick={() => startEditingComposer(location)}
                                                                                    title="Editar Detalhe"
                                                                                >
                                                                                    <Pencil size={13} />
                                                                                </Button>
                                                                                <Button
                                                                                    variant="outline"
                                                                                    className="text-red-400 hover:text-red-500 border-red-300 dark:border-red-500/30 hover:border-red-400 hover:bg-red-50 dark:border-slate-600 dark:hover:bg-red-900/20 h-7 w-7 p-0 flex items-center justify-center shrink-0"
                                                                                    onClick={() => setLocationToDelete(location)}
                                                                                    title="Excluir Detalhe"
                                                                                >
                                                                                    <Trash2 size={13} />
                                                                                </Button>
                                                                            </div>
                                                                        </div>
                                                                    ))
                                                                ) : (
                                                                    <div className="px-14 py-2">
                                                                        <div className="bg-brand-50 border border-brand-100 dark:bg-brand-900/10 dark:border-brand-500/20 rounded-md p-2 flex items-center justify-between group">
                                                                            <p className="text-xs text-brand-600 dark:text-brand-400 font-medium">Esta é uma zona genérica (sem detalhes específicos).</p>
                                                                            <div className="flex items-center gap-1">
                                                                                <Button
                                                                                    variant="outline"
                                                                                    className="text-brand-500 hover:text-orange-500 border-brand-200 hover:border-orange-200 hover:bg-orange-50 h-6 w-6 p-0 flex items-center justify-center shrink-0"
                                                                                    onClick={() => startEditingComposer(locs[0])}
                                                                                    title="Editar Zona"
                                                                                >
                                                                                    <Pencil size={12} />
                                                                                </Button>
                                                                                <Button
                                                                                    variant="outline"
                                                                                    className="text-brand-400 hover:text-red-500 border-brand-200 hover:border-red-200 hover:bg-red-50 h-6 w-6 p-0 flex items-center justify-center shrink-0"
                                                                                    onClick={() => setLocationToDelete(locs[0])}
                                                                                    title="Excluir Zona Genérica"
                                                                                >
                                                                                    <Trash2 size={12} />
                                                                                </Button>
                                                                            </div>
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
                isOpen={!!locationToDelete}
                onCancel={() => setLocationToDelete(null)}
                onConfirm={handleDelete}
                title="Excluir Local de Estampa"
                message="Tem certeza que deseja remover este local de estampa? Se for uma Zona Macro, isso também a removerá das opções disponíveis."
                confirmText="Sim, remover local"
                cancelText="Cancelar"
            />
        </div>
    );
};
