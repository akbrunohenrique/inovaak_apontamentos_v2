import React, { useState } from 'react';
import { Button } from '../../../../components/Button';
import { Input } from '../../../../components/Input';
import {
    FabricColorCategory,
    FabricColor,
    addFabricColor,
    updateFabricColor,
    deleteFabricColor
} from '../../../../services/configService';
import { Palette, Plus, Pencil, Trash2, X, Folders } from 'lucide-react';
import { ConfirmModal } from '../../../../components/ConfirmModal';

interface ColorSectionProps {
    categories: FabricColorCategory[];
    colors: FabricColor[];
    setColors: React.Dispatch<React.SetStateAction<FabricColor[]>>;
}

export const ColorSection: React.FC<ColorSectionProps> = ({ categories, colors, setColors }) => {
    const [selectedParentCategoryForColor, setSelectedParentCategoryForColor] = useState('');
    const [newColorName, setNewColorName] = useState('');
    const [newColorHex, setNewColorHex] = useState('');
    const [colorToEdit, setColorToEdit] = useState<FabricColor | null>(null);
    const [colorToDelete, setColorToDelete] = useState<FabricColor | null>(null);

    const handleSubmitColor = async () => {
        if (!newColorName.trim() || !selectedParentCategoryForColor) return;
        try {
            if (colorToEdit) {
                const updated = await updateFabricColor(colorToEdit.id, {
                    name: newColorName.trim(),
                    hex: newColorHex.trim() || undefined,
                    categoryId: selectedParentCategoryForColor || undefined,
                });
                setColors(colors.map(c => c.id === colorToEdit.id ? updated : c));
                setColorToEdit(null);
            } else {
                const added = await addFabricColor(newColorName.trim(), newColorHex.trim() || undefined);
                if (selectedParentCategoryForColor) {
                    const linked = await updateFabricColor(added.id, { categoryId: selectedParentCategoryForColor });
                    setColors([...colors, linked]);
                } else {
                    setColors([...colors, added]);
                }
            }
            setNewColorName('');
            setNewColorHex('');
        } catch (error) {
            console.error('Failed to save color', error);
        }
    };

    const handleDeleteColor = async () => {
        if (!colorToDelete) return;
        try {
            await deleteFabricColor(colorToDelete.id);
            setColors(colors.filter(c => c.id !== colorToDelete.id));
            setColorToDelete(null);
        } catch (error) {
            console.error('Failed to delete color', error);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <div className="bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 dark:border-slate-700">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">{colorToEdit ? 'Editar Cor' : 'Nova Cor'}</h3>
                <div className="flex flex-col md:flex-row gap-3 items-end">
                    <div className="flex-1 w-full relative">
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Categoria Pai *</label>
                        <select
                            value={selectedParentCategoryForColor}
                            onChange={e => setSelectedParentCategoryForColor(e.target.value)}
                            className="w-full h-12 px-4 rounded-xl border-2 border-slate-200 dark:border-slate-800 dark:border-slate-700 bg-white dark:bg-slate-950 dark:bg-slate-100 focus:border-brand-500 outline-none transition-all dark:text-white"
                        >
                            <option value="" disabled>Selecione uma categoria...</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div className="flex-1 w-full relative">
                        <Input
                            label="Nome da Cor"
                            value={newColorName}
                            onChange={(e) => setNewColorName(e.target.value)}
                            placeholder="Ex: Branco"
                            className="mb-0"
                            onKeyDown={(e) => e.key === 'Enter' && handleSubmitColor()}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Hex</label>
                        <div className="h-[52px] w-[52px] flex items-center justify-center bg-white dark:bg-slate-950 dark:bg-slate-100 border border-slate-200 dark:border-slate-800 dark:border-slate-700 rounded-xl overflow-hidden">
                            <input type="color" value={newColorHex || '#ffffff'} onChange={e => setNewColorHex(e.target.value)} className="w-full h-full cursor-pointer border-none p-0 outline-none" title="Cor" />
                        </div>
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto mt-2 md:mt-0">
                        <Button
                            onClick={handleSubmitColor}
                            disabled={!newColorName.trim() || !selectedParentCategoryForColor}
                            className={`h-[52px] w-full md:w-auto px-6 font-bold flex items-center justify-center gap-2 ${colorToEdit ? 'bg-orange-500 hover:bg-orange-600' : 'bg-green-500 hover:bg-green-600'} text-white border-transparent`}
                        >
                            {colorToEdit ? 'Salvar Edição' : <><Plus size={18} strokeWidth={3} /> Adicionar</>}
                        </Button>
                        {colorToEdit && (
                            <Button variant="outline" onClick={() => { setColorToEdit(null); setNewColorName(''); setNewColorHex(''); }} className="h-[52px] px-4"><X size={20} /></Button>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 overflow-hidden">
                {colors.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 dark:text-slate-400 flex flex-col items-center gap-2">
                        <Palette size={32} className="opacity-20" />
                        <p>Nenhuma cor cadastrada.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-700">
                        {colors.map(color => {
                            const parentCat = categories.find(c => c.id === color.categoryId);
                            return (
                                <div key={color.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-950 dark:hover:bg-slate-200/50 transition-colors gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-600 flex items-center justify-center">
                                            <div className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-700 shadow-sm" style={{ backgroundColor: color.hex || '#ccc' }} />
                                        </div>
                                        <div>
                                            <div className="font-semibold text-slate-800 dark:text-white dark:text-slate-200">{color.name}</div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1"><Folders size={10} /> {parentCat ? parentCat.name : 'Sem Categoria'}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 ml-11 sm:ml-0">
                                        <Button variant="outline" onClick={() => { setColorToEdit(color); setNewColorName(color.name); setNewColorHex(color.hex || ''); setSelectedParentCategoryForColor(color.categoryId || ''); }} className="h-8 px-3 text-xs text-slate-500 dark:text-slate-400 hover:text-orange-500 border-slate-200 dark:border-slate-800"><Pencil size={14} className="mr-2" /> Editar</Button>
                                        <Button variant="outline" onClick={() => setColorToDelete(color)} className="h-8 px-3 text-xs text-slate-400 hover:text-red-500 border-slate-200 dark:border-slate-800"><Trash2 size={14} className="mr-2" /> Excluir</Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <ConfirmModal
                isOpen={!!colorToDelete}
                onCancel={() => setColorToDelete(null)}
                onConfirm={handleDeleteColor}
                title="Excluir Cor"
                message={`Tem certeza que deseja remover a cor "${colorToDelete?.name}"?`}
                confirmText="Sim, remover"
                cancelText="Cancelar"
            />
        </div>
    );
};
