import { useState, useEffect } from 'react';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { getConfig, addApplication, deleteApplication, ApplicationInfo } from '../../../services/configService';
import { Trash2, Plus, Tags } from 'lucide-react';
import { ConfirmModal } from '../../../components/ConfirmModal';

export const ApplicationsTab = () => {
    const [applications, setApplications] = useState<ApplicationInfo[]>([]);
    const [newAppName, setNewAppName] = useState('');
    const [loading, setLoading] = useState(true);
    const [appToDelete, setAppToDelete] = useState<ApplicationInfo | null>(null);

    useEffect(() => {
        fetchConfig();
    }, []);

    const fetchConfig = async () => {
        try {
            setLoading(true);
            const config = await getConfig();
            setApplications(config.applications || []);
        } catch (error) {
            console.error('Failed to fetch config', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async () => {
        if (!newAppName) return;
        try {
            const newApp = await addApplication(newAppName);
            setApplications([...applications, newApp]);
            setNewAppName('');
        } catch (error) {
            console.error('Failed to add application', error);
        }
    };

    const handleDelete = async () => {
        if (!appToDelete) return;
        try {
            await deleteApplication(appToDelete.id);
            setApplications(applications.filter(a => a.id !== appToDelete.id));
            setAppToDelete(null);
        } catch (error) {
            console.error('Failed to delete application', error);
        }
    };

    if (loading) return <div>Carregando...</div>;

    return (
        <div className="p-6 space-y-6">
            <h2 className="text-2xl font-black text-slate-800 dark:text-white">Gerenciar Tipos de Aplicação/Acabamento</h2>

            <div className="flex gap-2 items-end">
                <Input
                    label="Nome da Aplicação"
                    value={newAppName}
                    onChange={(e) => setNewAppName(e.target.value)}
                    placeholder="Ex: DTF, Etiqueta, Botão..."
                    className="flex-1 mb-0"
                />
                <Button onClick={handleAdd} className="flex items-center gap-2 h-[42px] px-6">
                    <Plus size={18} /> Adicionar
                </Button>
            </div>

            <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 overflow-hidden">
                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                    {applications.map(app => (
                        <div key={app.id} className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-950 dark:hover:bg-slate-700/50 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-900 dark:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400">
                                    <Tags size={14} />
                                </div>
                                <span className="font-medium text-slate-700 dark:text-slate-300">{app.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button aria-label="Remover" onClick={() => setAppToDelete(app)} className="flex items-center justify-center w-8 h-8 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-slate-200 rounded-lg transition-colors border border-transparent hover:border-red-200">
                                    <Trash2 size={15} />
                                </button>
                            </div>
                        </div>
                    ))}

                    {applications.length === 0 && (
                        <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                            Nenhuma aplicação cadastrada.
                        </div>
                    )}
                </div>
            </div>

            <ConfirmModal
                isOpen={!!appToDelete}
                onCancel={() => setAppToDelete(null)}
                onConfirm={handleDelete}
                title="Excluir Aplicação"
                message={`Tem certeza que deseja excluir a aplicação "${appToDelete?.name}"?`}
                confirmText="Excluir"
                cancelText="Cancelar"
            />
        </div>
    );
};
