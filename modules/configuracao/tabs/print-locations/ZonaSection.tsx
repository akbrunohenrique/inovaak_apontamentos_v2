import React, { useState } from 'react';
import { Button } from '../../../../components/Button';
import { Input } from '../../../../components/Input';
import {
    PrintCategory,
    PrintMacroZona,
    addPrintMacroZona,
    updatePrintMacroZona,
    deletePrintMacroZona
} from '../../../../services/configService';
import { LayoutGrid, Plus, Pencil, Trash2, X, Folders } from 'lucide-react';
import { ConfirmModal } from '../../../../components/ConfirmModal';

interface ZonaSectionProps {
    categories: PrintCategory[];
    macroZonas: PrintMacroZona[];
    setMacroZonas: React.Dispatch<React.SetStateAction<PrintMacroZona[]>>;
}

export const ZonaSection: React.FC<ZonaSectionProps> = ({ categories, macroZonas, setMacroZonas }) => {
    const [newZonaName, setNewZonaName] = useState('');
    const [selectedParentCategory, setSelectedParentCategory] = useState('');
    const [zonaToEdit, setZonaToEdit] = useState<PrintMacroZona | null>(null);
    const [zonaToDelete, setZonaToDelete] = useState<PrintMacroZona | null>(null);

    const handleSubmitZona = async () => {
        if (!newZonaName.trim() || !selectedParentCategory) return;
        try {
            if (zonaToEdit) {
                const updated = await updatePrintMacroZona(zonaToEdit.id, { name: newZonaName.trim(), categoryId: selectedParentCategory });
                setMacroZonas(macroZonas.map(z => z.id === zonaToEdit.id ? updated : z));
                setZonaToEdit(null);
            } else {
                const added = await addPrintMacroZona(selectedParentCategory, newZonaName.trim());
                setMacroZonas([...macroZonas, added]);
            }
            setNewZonaName('');
        } catch (error) {
            console.error('Failed to save zona', error);
        }
    };

    const deleteZona = async () => {
        if (!zonaToDelete) return;
        try {
            await deletePrintMacroZona(zonaToDelete.id);
            setMacroZonas(macroZonas.filter(z => z.id !== zonaToDelete.id));
            setZonaToDelete(null);
        } catch (error) {
            console.error('Failed to delete zona', error);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <div className="bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 dark:border-slate-700">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">{zonaToEdit ? 'Editar Zona Macro' : 'Nova Zona Macro'}</h3>
                <div className="flex flex-col md:flex-row gap-3 items-end">
                    <div className="flex-1 w-full relative">
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Categoria Pai *</label>
                        <select
                            value={selectedParentCategory}
                            onChange={e => setSelectedParentCategory(e.target.value)}
                            className="w-full h-12 px-4 rounded-xl border-2 border-slate-200 dark:border-slate-800 dark:border-slate-700 bg-white dark:bg-slate-950 dark:bg-slate-100 focus:border-brand-500 outline-none transition-all dark:text-white"
                        >
                            <option value="" disabled>Selecione uma categoria...</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div className="flex-1 w-full relative">
                        <Input
                            label="Nome da Zona Macro"
                            value={newZonaName}
                            onChange={(e) => setNewZonaName(e.target.value)}
                            placeholder="Ex: Frente Central"
                            className="mb-0"
                            onKeyDown={(e) => e.key === 'Enter' && handleSubmitZona()}
                        />
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto mt-2 md:mt-0">
                        <Button
                            onClick={handleSubmitZona}
                            disabled={!newZonaName.trim() || !selectedParentCategory}
                            className={`h-[52px] w-full md:w-auto px-6 font-bold flex items-center justify-center gap-2 ${zonaToEdit ? 'bg-orange-500 hover:bg-orange-600' : 'bg-green-500 hover:bg-green-600'} text-white border-transparent`}
                        >
                            {zonaToEdit ? 'Salvar Edição' : <><Plus size={18} strokeWidth={3} /> Adicionar</>}
                        </Button>
                        {zonaToEdit && (
                            <Button variant="outline" onClick={() => { setZonaToEdit(null); setNewZonaName(''); }} className="h-[52px] px-4"><X size={20} /></Button>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 overflow-hidden">
                {macroZonas.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 dark:text-slate-400 flex flex-col items-center gap-2">
                        <LayoutGrid size={32} className="opacity-20" />
                        <p>Nenhuma zona cadastrada.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-700">
                        {macroZonas.map(zona => {
                            const parentCat = categories.find(c => c.id === zona.categoryId);
                            return (
                                <div key={zona.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-950 dark:hover:bg-slate-200/50 transition-colors gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-600 flex items-center justify-center"><LayoutGrid size={16} /></div>
                                        <div>
                                            <div className="font-semibold text-slate-800 dark:text-white dark:text-slate-200">{zona.name}</div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1"><Folders size={10} /> {parentCat ? parentCat.name : 'Categoria não encontrada'}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 ml-11 sm:ml-0">
                                        <Button variant="outline" onClick={() => { setZonaToEdit(zona); setNewZonaName(zona.name); setSelectedParentCategory(zona.categoryId); }} className="h-8 px-3 text-xs text-slate-500 dark:text-slate-400 hover:text-orange-500 border-slate-200 dark:border-slate-800"><Pencil size={14} className="mr-2" /> Editar</Button>
                                        <Button variant="outline" onClick={() => setZonaToDelete(zona)} className="h-8 px-3 text-xs text-slate-400 hover:text-red-500 border-slate-200 dark:border-slate-800"><Trash2 size={14} className="mr-2" /> Excluir</Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <ConfirmModal
                isOpen={!!zonaToDelete}
                onCancel={() => setZonaToDelete(null)}
                onConfirm={deleteZona}
                title="Excluir Zona Macro"
                message="Tem certeza que deseja remover esta zona macro permanentemente das opções desta categoria?"
                confirmText="Sim, remover zona"
                cancelText="Cancelar"
            />
        </div>
    );
};
