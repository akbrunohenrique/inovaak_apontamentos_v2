import { useState, useEffect } from 'react';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { getConfig, addSize, deleteSize, SizeGrid } from '../../../services/configService';
import { Trash2, Plus, Ruler, X } from 'lucide-react';
import { ConfirmModal } from '../../../components/ConfirmModal';

export const SizesTab = () => {
    const [sizes, setSizes] = useState<SizeGrid[]>([]);
    const [newSizeName, setNewSizeName] = useState('');
    const [newGridSizes, setNewGridSizes] = useState<string[]>([]);
    const [currentGridInput, setCurrentGridInput] = useState('');
    const [loading, setLoading] = useState(true);
    const [sizeToDelete, setSizeToDelete] = useState<SizeGrid | null>(null);

    useEffect(() => {
        fetchConfig();
    }, []);

    const fetchConfig = async () => {
        try {
            setLoading(true);
            const config = await getConfig();
            setSizes(config.sizes || []);
        } catch (error) {
            console.error('Failed to fetch config', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddGridItem = () => {
        const trimmed = currentGridInput.trim().toUpperCase();
        if (trimmed && !newGridSizes.includes(trimmed)) {
            setNewGridSizes([...newGridSizes, trimmed]);
            setCurrentGridInput('');
        }
    };

    const handleRemoveGridItem = (itemToRemove: string) => {
        setNewGridSizes(newGridSizes.filter(item => item !== itemToRemove));
    };

    const handleAdd = async () => {
        if (!newSizeName || newGridSizes.length === 0) return;
        try {
            const newSize = await addSize(newSizeName, newGridSizes);
            setSizes([...sizes, newSize]);
            setNewSizeName('');
            setNewGridSizes([]);
        } catch (error) {
            console.error('Failed to add size grid', error);
        }
    };

    const handleDelete = async () => {
        if (!sizeToDelete) return;
        try {
            await deleteSize(sizeToDelete.id);
            setSizes(sizes.filter(s => s.id !== sizeToDelete.id));
            setSizeToDelete(null);
        } catch (error) {
            console.error('Failed to delete size grid', error);
        }
    };

    if (loading) return <div>Carregando...</div>;

    return (
        <div className="p-6 space-y-6">
            <h2 className="text-2xl font-black text-slate-800 dark:text-white">Gerenciar Grades de Tamanhos</h2>

            <div className="bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 dark:border-slate-700 space-y-4">
                <div className="flex flex-col md:flex-row gap-4 items-end">
                    <Input
                        label="Nome da Grade"
                        value={newSizeName}
                        onChange={(e) => setNewSizeName(e.target.value)}
                        placeholder="Ex: Adulto Padrão"
                        className="flex-1 mb-0"
                    />
                    <div className="flex-1 flex gap-2 items-end">
                        <Input
                            label="Adicionar Tamanho"
                            value={currentGridInput}
                            onChange={(e) => setCurrentGridInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddGridItem()}
                            placeholder="Ex: PP"
                            className="flex-1 mb-0 uppercase"
                        />
                        <Button onClick={handleAddGridItem} variant="outline" className="h-[42px] px-3 border-slate-300 dark:border-slate-700 dark:border-slate-600">
                            <Plus size={18} />
                        </Button>
                    </div>
                    <Button onClick={handleAdd} disabled={!newSizeName || newGridSizes.length === 0} className="flex items-center gap-2 h-[42px] w-full md:w-auto justify-center">
                        Salvar Grade
                    </Button>
                </div>

                {/* Grid Preview */}
                {newGridSizes.length > 0 && (
                    <div className="bg-white dark:bg-slate-950 dark:bg-slate-100 p-3 rounded-lg border border-slate-200 dark:border-slate-800 dark:border-slate-700">
                        <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">Preview da Grade</div>
                        <div className="flex flex-wrap gap-2">
                            {newGridSizes.map((size) => (
                                <div key={size} className="flex items-center gap-1 bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20 px-2 py-1 rounded-md text-sm font-bold">
                                    {size}
                                    <button onClick={() => handleRemoveGridItem(size)} className="text-brand-600 hover:text-brand-800 dark:hover:text-brand-300 ml-1">
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 overflow-hidden">
                <div className="grid grid-cols-12 gap-4 p-4 bg-slate-50 dark:bg-slate-950 dark:bg-slate-100/50 border-b border-slate-200 dark:border-slate-800 dark:border-slate-700 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                    <div className="col-span-4 md:col-span-3">Grade</div>
                    <div className="col-span-6 md:col-span-7">Tamanhos</div>
                    <div className="col-span-2 text-right">Ações</div>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                    {sizes.map(sizeGrid => (
                        <div key={sizeGrid.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-slate-50 dark:hover:bg-slate-950 dark:hover:bg-slate-700/50 transition-colors">
                            <div className="col-span-4 md:col-span-3 font-medium text-slate-700 dark:text-slate-300 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-900 dark:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 flex-shrink-0">
                                    <Ruler size={14} />
                                </div>
                                {sizeGrid.name}
                            </div>
                            <div className="col-span-6 md:col-span-7 flex flex-wrap gap-1.5">
                                {sizeGrid.grid.map((s, i) => (
                                    <span key={i} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 dark:border-slate-700">
                                        {s}
                                    </span>
                                ))}
                            </div>
                            <div className="col-span-2 text-right flex justify-end">
                                <button aria-label="Remover" onClick={() => setSizeToDelete(sizeGrid)} className="flex items-center justify-center w-8 h-8 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-slate-200 rounded-lg transition-colors border border-transparent hover:border-red-200">
                                    <Trash2 size={15} />
                                </button>
                            </div>
                        </div>
                    ))}

                    {sizes.length === 0 && (
                        <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                            Nenhuma grade cadastrada.
                        </div>
                    )}
                </div>
            </div>

            <ConfirmModal
                isOpen={!!sizeToDelete}
                onCancel={() => setSizeToDelete(null)}
                onConfirm={handleDelete}
                title="Excluir Grade"
                message={`Tem certeza que deseja excluir a grade ${sizeToDelete?.name}?`}
                confirmText="Excluir"
                cancelText="Cancelar"
            />
        </div>
    );
};
