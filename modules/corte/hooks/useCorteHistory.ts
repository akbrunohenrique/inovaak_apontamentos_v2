import { useState } from 'react';
import { CorteFinishedRecord } from '../../../types';
import { API } from '../../../services/repositories/api';

export const useCorteHistory = (
    history: CorteFinishedRecord[],
    setHistory: React.Dispatch<React.SetStateAction<CorteFinishedRecord[]>>,
    setAlertModal: React.Dispatch<React.SetStateAction<{ title: string; message: string; } | null>>
) => {
    const [isSyncing, setIsSyncing] = useState<string | null>(null);
    const [isBulkSyncing, setIsBulkSyncing] = useState(false);
    const [isFetching, setIsFetching] = useState(false);

    const handleFetchRemoteHistory = async () => {
        setIsFetching(true);
        try {
            const remoteHistory = await API.corte.getHistory();
            if (remoteHistory.length > 0) {
                setHistory(prev => {
                    const localMap = new Map(prev.map(r => [r.id, r]));

                    remoteHistory.forEach((remote: CorteFinishedRecord) => {
                        if (!localMap.has(remote.id)) {
                            localMap.set(remote.id, remote);
                        } else {
                            const local = localMap.get(remote.id)!;
                            if (!local.isSynced) {
                                localMap.set(remote.id, { ...local, isSynced: true });
                            }
                        }
                    });

                    return Array.from(localMap.values()).sort((a, b) => b.date.localeCompare(a.date));
                });
                setAlertModal({ title: 'Sucesso', message: 'Histórico atualizado com sucesso!' });
            } else {
                setAlertModal({ title: 'Aviso', message: 'Nenhum registro novo encontrado.' });
            }
        } catch (e: any) {
            console.error(e);
            if (e.message && (e.message.includes('Failed to fetch') || e.message.includes('NetworkError'))) {
                setAlertModal({ title: 'Erro de conexão', message: 'Erro de conexão (CORS) ou URL inválida. Verifique se o Script Google está implantado como "Web App" e acessível para "Anyone" (Qualquer pessoa).' });
            } else {
                setAlertModal({ title: 'Erro', message: `Erro ao buscar histórico: ${e.message || 'Erro desconhecido'}` });
            }
        } finally {
            setIsFetching(false);
        }
    };

    const handleResend = async (record: CorteFinishedRecord) => {
        setIsSyncing(record.id);
        try {
            const res = await API.corte.save(record);
            if (res.success) {
                setHistory(prev => prev.map(r => r.id === record.id ? { ...r, isSynced: true } : r));
            } else {
                setAlertModal({ title: 'Erro', message: 'Erro ao sincronizar. Tente novamente.' });
            }
        } catch (e) {
            setAlertModal({ title: 'Erro', message: 'Erro de conexão.' });
        } finally {
            setIsSyncing(null);
        }
    };

    const handleSyncAllPending = async () => {
        const pending = history.filter(r => !r.isSynced);
        if (pending.length === 0) return;

        setIsBulkSyncing(true);
        let successCount = 0;

        for (const record of pending) {
            try {
                const res = await API.corte.save(record);
                if (res.success) {
                    setHistory(prev => prev.map(r => r.id === record.id ? { ...r, isSynced: true } : r));
                    successCount++;
                }
            } catch (e) {
                console.error(e);
            }
        }

        setIsBulkSyncing(false);
        if (successCount > 0) {
            setAlertModal({ title: 'Sucesso', message: `${successCount} registros sincronizados com sucesso!` });
        } else {
            setAlertModal({ title: 'Erro', message: 'Falha ao sincronizar. Verifique sua conexão.' });
        }
    };

    const handleForceSync = async (recordIds: string[]) => {
        const recordsToSync = history.filter(r => recordIds.includes(r.id));
        if (recordsToSync.length === 0) return;

        setIsBulkSyncing(true);
        let successCount = 0;

        for (const record of recordsToSync) {
            try {
                const res = await API.corte.save(record);
                if (res.success) {
                    setHistory(prev => prev.map(r => r.id === record.id ? { ...r, isSynced: true } : r));
                    successCount++;
                }
            } catch (e) {
                console.error(e);
            }
        }

        setIsBulkSyncing(false);
        return { successCount, total: recordsToSync.length };
    };

    const handleClearHistory = () => {
        setHistory([]);
    };

    return {
        isSyncing,
        isBulkSyncing,
        isFetching,
        handleFetchRemoteHistory,
        handleResend,
        handleSyncAllPending,
        handleForceSync,
        handleClearHistory
    };
};
