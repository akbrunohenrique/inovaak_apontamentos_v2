import { useState, useEffect } from 'react';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { Select } from '../../../components/Select';
import { getConfig, addMachine, updateMachine, deleteMachine, MachineInfo } from '../../../services/configService';
import { Trash2, Plus, Monitor, Pencil, X } from 'lucide-react';
import { ConfirmModal } from '../../../components/ConfirmModal';

const SECTORS = [
    { value: 'CORTE', label: 'Corte' },
    { value: 'SERIGRAFIA', label: 'Serigrafia' },
    { value: 'ACABAMENTO', label: 'Acabamento' },
    { value: 'OUTROS', label: 'Outros' }
];

export const MachinesTab = () => {
    const [machines, setMachines] = useState<MachineInfo[]>([]);
    const [newMachineName, setNewMachineName] = useState('');
    const [newMachineSector, setNewMachineSector] = useState('');
    const [machineToEdit, setMachineToEdit] = useState<MachineInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [machineToDelete, setMachineToDelete] = useState<MachineInfo | null>(null);

    useEffect(() => {
        fetchConfig();
    }, []);

    const fetchConfig = async () => {
        try {
            setLoading(true);
            const config = await getConfig();
            setMachines(config.machines || []);
        } catch (error) {
            console.error('Failed to fetch config', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async () => {
        if (!newMachineName.trim()) return;
        try {
            if (machineToEdit) {
                const updated = await updateMachine(machineToEdit.id, {
                    name: newMachineName.trim(),
                    sector: newMachineSector || undefined
                });
                setMachines(machines.map(m => m.id === machineToEdit.id ? updated : m));
                setMachineToEdit(null);
            } else {
                const newMachine = await addMachine(newMachineName.trim(), newMachineSector || undefined);
                setMachines([...machines, newMachine]);
            }
            setNewMachineName('');
            setNewMachineSector('');
        } catch (error) {
            console.error('Failed to save machine', error);
        }
    };

    const handleDelete = async () => {
        if (!machineToDelete) return;
        try {
            await deleteMachine(machineToDelete.id);
            setMachines(machines.filter(m => m.id !== machineToDelete.id));
            setMachineToDelete(null);
        } catch (error) {
            console.error('Failed to delete machine', error);
        }
    };

    const getSectorLabel = (value?: string) => {
        return SECTORS.find(s => s.value === value)?.label || '-';
    };

    if (loading) return <div>Carregando...</div>;

    return (
        <div className="p-6 space-y-6">
            <h2 className="text-2xl font-black text-slate-800 dark:text-white">Gerenciar Estações de Trabalho</h2>

            <div className="flex flex-col md:flex-row gap-2 items-end bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 dark:border-slate-700">
                <Input
                    label="Nome da Estação"
                    value={newMachineName}
                    onChange={(e) => setNewMachineName(e.target.value)}
                    placeholder="Ex: Carrossel 01"
                    className="flex-1 mb-0"
                />
                <div className="w-full md:w-48">
                    <Select
                        label="Setor"
                        value={newMachineSector}
                        onChange={(e) => setNewMachineSector(e.target.value)}
                        options={SECTORS}
                        placeholder="Selecione..."
                        className="mb-0"
                    />
                </div>
                <div className="flex items-center gap-2 w-full md:w-auto mt-2 md:mt-0">
                    <Button onClick={handleAdd} className={`flex items-center justify-center gap-2 h-[42px] w-full md:w-auto px-6 ${machineToEdit ? 'bg-orange-500 hover:bg-orange-600 text-white' : ''}`}>
                        {machineToEdit ? 'Salvar Edição' : <><Plus size={18} /> Adicionar</>}
                    </Button>
                    {machineToEdit && (
                        <Button variant="outline" onClick={() => { setMachineToEdit(null); setNewMachineName(''); setNewMachineSector(''); }} className="h-[42px] px-4">
                            <X size={20} />
                        </Button>
                    )}
                </div>
            </div>

            <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 overflow-hidden">
                <div className="grid grid-cols-12 gap-4 p-4 bg-slate-50 dark:bg-slate-950 dark:bg-slate-100/50 border-b border-slate-200 dark:border-slate-800 dark:border-slate-700 text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                    <div className="col-span-6 md:col-span-5">Nome</div>
                    <div className="col-span-4 md:col-span-5">Setor</div>
                    <div className="col-span-2 text-right">Ações</div>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                    {machines.map(machine => (
                        <div key={machine.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-slate-50 dark:hover:bg-slate-950 dark:hover:bg-slate-700/50 transition-colors">
                            <div className="col-span-6 md:col-span-5 font-medium text-slate-700 dark:text-slate-300 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-900 dark:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400">
                                    <Monitor size={14} />
                                </div>
                                {machine.name}
                            </div>
                            <div className="col-span-4 md:col-span-5">
                                {machine.sector ? (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20">
                                        {getSectorLabel(machine.sector)}
                                    </span>
                                ) : (
                                    <span className="text-slate-400 text-sm">-</span>
                                )}
                            </div>
                            <div className="col-span-2 text-right flex items-center justify-end gap-2">
                                <button aria-label="Editar" onClick={() => { setMachineToEdit(machine); setNewMachineName(machine.name); setNewMachineSector(machine.sector || ''); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex items-center justify-center w-8 h-8 text-slate-400 hover:text-brand-500 hover:bg-brand-50 dark:hover:bg-slate-200 rounded-lg transition-colors border border-transparent hover:border-brand-200">
                                    <Pencil size={15} />
                                </button>
                                <button aria-label="Remover" onClick={() => setMachineToDelete(machine)} className="flex items-center justify-center w-8 h-8 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-slate-200 rounded-lg transition-colors border border-transparent hover:border-red-200">
                                    <Trash2 size={15} />
                                </button>
                            </div>
                        </div>
                    ))}

                    {machines.length === 0 && (
                        <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                            Nenhuma estação cadastrada.
                        </div>
                    )}
                </div>
            </div>

            <ConfirmModal
                isOpen={!!machineToDelete}
                onCancel={() => setMachineToDelete(null)}
                onConfirm={handleDelete}
                title="Excluir Estação"
                message={`Tem certeza que deseja excluir a estação ${machineToDelete?.name}?`}
                confirmText="Excluir"
                cancelText="Cancelar"
            />
        </div>
    );
};
