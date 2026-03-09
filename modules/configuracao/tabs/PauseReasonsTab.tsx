import React, { useState, useEffect } from 'react';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { ComboboxInput } from '../../../components/ComboboxInput';
import {
  getPauseReasons,
  addPauseReason,
  updatePauseReason,
  deletePauseReason
} from '../../../services/configService';
import { Trash2, Plus, Pencil, X, Clock } from 'lucide-react';
import { ConfirmModal } from '../../../components/ConfirmModal';
import { PauseReasonConfig } from '../../../types';

const SECTOR_OPTIONS = ['Todos', 'Corte', 'Serigrafia', 'Acabamento'];

export const PauseReasonsTab = () => {
  const [reasons, setReasons] = useState<PauseReasonConfig[]>([]);

  const [newName, setNewName] = useState('');
  const [newSector, setNewSector] = useState('Todos');
  const [reasonToEdit, setReasonToEdit] = useState<PauseReasonConfig | null>(null);

  const [loading, setLoading] = useState(true);
  const [reasonToDelete, setReasonToDelete] = useState<PauseReasonConfig | null>(null);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      setLoading(true);
      const data = await getPauseReasons();
      setReasons(data);
    } catch (error) {
      console.error('Failed to fetch config', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!newName.trim()) return;
    try {
      if (reasonToEdit) {
        const updated = await updatePauseReason(reasonToEdit.id, {
          name: newName.trim(),
          sector: newSector.trim()
        });
        setReasons(reasons.map(r => r.id === reasonToEdit.id ? updated : r));
        setReasonToEdit(null);
      } else {
        const added = await addPauseReason(newName.trim(), newSector.trim());
        setReasons([...reasons, added]);
      }
      setNewName('');
      setNewSector('Todos');
    } catch (error) {
      console.error('Failed to save pause reason', error);
    }
  };

  const handleDelete = async () => {
    if (!reasonToDelete) return;
    try {
      await deletePauseReason(reasonToDelete.id);
      setReasons(reasons.filter(r => r.id !== reasonToDelete.id));
      setReasonToDelete(null);
    } catch (error) {
      console.error('Failed to delete pause reason', error);
    }
  };

  const startEditing = (reason: PauseReasonConfig) => {
    setReasonToEdit(reason);
    setNewName(reason.name);
    setNewSector(reason.sector || 'Todos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEditing = () => {
    setReasonToEdit(null);
    setNewName('');
    setNewSector('Todos');
  };

  if (loading) return <div className="p-8 text-center text-slate-500 dark:text-slate-400">Carregando motivos de pausa...</div>;

  return (
    <div className="p-6 space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-brand-500/10 rounded-xl text-brand-500">
            <Clock size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white">Motivos de Pausa</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Cadastre motivos e categorize por setor.</p>
          </div>
        </div>
      </div>

      <div className="bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 dark:border-slate-700">
        <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">{reasonToEdit ? 'Editar Motivo' : 'Novo Motivo'}</h3>
        <div className="flex flex-col md:flex-row gap-3 items-end">
          <div className="flex-1 w-full md:w-1/3">
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Setor *</label>
            <ComboboxInput
              label="Setor"
              value={newSector}
              onChange={setNewSector}
              options={SECTOR_OPTIONS}
              placeholder="Selecione o setor..."
            />
          </div>
          <div className="flex-1 w-full relative">
            <Input
              label="Descrição do Motivo *"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ex: Falta de Material"
              className="mb-0"
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto mt-2 md:mt-0">
            <Button
              onClick={handleSubmit}
              disabled={!newName.trim() || !newSector.trim()}
              className={`h-[52px] w-full md:w-auto px-6 font-bold flex items-center justify-center gap-2 ${reasonToEdit ? 'bg-orange-500 hover:bg-orange-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'} border-transparent`}
            >
              {reasonToEdit ? 'Salvar Edição' : <><Plus size={18} strokeWidth={3} /> Adicionar</>}
            </Button>
            {reasonToEdit && (
              <Button variant="outline" onClick={cancelEditing} className="h-[52px] px-4 border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                <X size={20} />
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-950 dark:bg-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {reasons.map(reason => (
            <li key={reason.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-950 dark:hover:bg-slate-200/50 transition-colors gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-600 flex items-center justify-center shrink-0">
                  <Clock size={16} />
                </div>
                <div>
                  <div className="font-bold text-slate-700 dark:text-slate-300 dark:text-white uppercase tracking-wider">{reason.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 px-2 py-0.5 rounded-full inline-block mt-1">
                    Setor: {reason.sector || 'Todos'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button aria-label="Editar" onClick={() => startEditing(reason)} className="flex items-center justify-center w-8 h-8 text-slate-400 hover:text-brand-500 hover:bg-brand-50 dark:hover:bg-slate-200 rounded-lg transition-colors border border-transparent hover:border-brand-200">
                  <Pencil size={15} />
                </button>
                <button aria-label="Remover" onClick={() => setReasonToDelete(reason)} className="flex items-center justify-center w-8 h-8 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-slate-200 rounded-lg transition-colors border border-transparent hover:border-red-200">
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
          {reasons.length === 0 && (
            <li className="p-8 text-center text-slate-500 dark:text-slate-400 italic">Nenhum motivo de pausa cadastrado.</li>
          )}
        </ul>
      </div>

      <ConfirmModal
        isOpen={!!reasonToDelete}
        onCancel={() => setReasonToDelete(null)}
        onConfirm={handleDelete}
        title="Excluir Motivo de Pausa"
        message={`Tem certeza que deseja remover o motivo "${reasonToDelete?.name}"?`}
        confirmText="Excluir"
        cancelText="Cancelar"
      />
    </div>
  );
};
