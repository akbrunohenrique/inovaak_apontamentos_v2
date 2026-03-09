import React, { useState } from 'react';
import { Button } from '../../../../components/Button';
import { Input } from '../../../../components/Input';
import {
    PrintCategory,
    addPrintCategory,
    updatePrintCategory,
    deletePrintCategory
} from '../../../../services/configService';
import { Folders, Plus, Pencil, Trash2, X } from 'lucide-react';
import { ConfirmModal } from '../../../../components/ConfirmModal';

interface CategorySectionProps {
    categories: PrintCategory[];
    setCategories: React.Dispatch<React.SetStateAction<PrintCategory[]>>;
}

export const CategorySection: React.FC<CategorySectionProps> = ({ categories, setCategories }) => {
    const [newCategoryName, setNewCategoryName] = useState('');
    const [categoryToEdit, setCategoryToEdit] = useState<PrintCategory | null>(null);
    const [categoryToDelete, setCategoryToDelete] = useState<PrintCategory | null>(null);

    const handleSubmitCategory = async () => {
        if (!newCategoryName.trim()) return;
        try {
            if (categoryToEdit) {
                const updated = await updatePrintCategory(categoryToEdit.id, { name: newCategoryName.trim() });
                setCategories(categories.map(c => c.id === categoryToEdit.id ? updated : c));
                setCategoryToEdit(null);
            } else {
                const added = await addPrintCategory(newCategoryName.trim());
                setCategories([...categories, added]);
            }
            setNewCategoryName('');
        } catch (error) {
            console.error('Failed to save category', error);
        }
    };

    const deleteCategory = async () => {
        if (!categoryToDelete) return;
        try {
            await deletePrintCategory(categoryToDelete.id);
            setCategories(categories.filter(c => c.id !== categoryToDelete.id));
            setCategoryToDelete(null);
        } catch (error) {
            console.error('Failed to delete category', error);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <div className="bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 dark:border-slate-700">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">{categoryToEdit ? 'Editar Categoria' : 'Nova Categoria'}</h3>
                <div className="flex flex-col md:flex-row gap-3 items-end">
                    <div className="flex-1 w-full relative">
                        <Input
                            label="Nome da Categoria"
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            placeholder="Ex: Roupa Superior"
                            className="mb-0"
                            onKeyDown={(e) => e.key === 'Enter' && handleSubmitCategory()}
                        />
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto mt-2 md:mt-0">
                        <Button
                            onClick={handleSubmitCategory}
                            disabled={!newCategoryName.trim()}
                            className={`h-[52px] w-full md:w-auto px-6 font-bold flex items-center justify-center gap-2 ${categoryToEdit ? 'bg-orange-500 hover:bg-orange-600' : 'bg-green-500 hover:bg-green-600'} text-white border-transparent`}
                        >
                            {categoryToEdit ? 'Salvar Edição' : <><Plus size={18} strokeWidth={3} /> Adicionar</>}
                        </Button>
                        {categoryToEdit && (
                            <Button variant="outline" onClick={() => { setCategoryToEdit(null); setNewCategoryName(''); }} className="h-[52px] px-4"><X size={20} /></Button>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 overflow-hidden">
                {categories.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 dark:text-slate-400 flex flex-col items-center gap-2">
                        <Folders size={32} className="opacity-20" />
                        <p>Nenhuma categoria cadastrada.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-700">
                        {categories.map(cat => (
                            <div key={cat.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-950 dark:hover:bg-slate-200/50 transition-colors gap-4">
                                <div className="font-semibold text-slate-800 dark:text-white dark:text-slate-200 flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-lg bg-brand-500/10 text-brand-600 flex items-center justify-center"><Folders size={16} /></div>
                                    {cat.name}
                                </div>
                                <div className="flex items-center gap-2 ml-10 sm:ml-0">
                                    <Button variant="outline" onClick={() => { setCategoryToEdit(cat); setNewCategoryName(cat.name); }} className="h-8 px-3 text-xs text-slate-500 dark:text-slate-400 hover:text-orange-500 border-slate-200 dark:border-slate-800"><Pencil size={14} className="mr-2" /> Editar</Button>
                                    <Button variant="outline" onClick={() => setCategoryToDelete(cat)} className="h-8 px-3 text-xs text-slate-400 hover:text-red-500 border-slate-200 dark:border-slate-800"><Trash2 size={14} className="mr-2" /> Excluir</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <ConfirmModal
                isOpen={!!categoryToDelete}
                onCancel={() => setCategoryToDelete(null)}
                onConfirm={deleteCategory}
                title="Excluir Categoria"
                message="Tem certeza que deseja remover esta categoria inteira? O histórico a manterá salva com segurança nos relatórios, porém ela não aparecerá mais para as novas Ordens de Produção."
                confirmText="Sim, remover categoria"
                cancelText="Cancelar"
            />
        </div>
    );
};
