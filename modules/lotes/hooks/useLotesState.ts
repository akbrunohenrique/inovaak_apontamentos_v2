import { useState, useEffect, useCallback } from 'react';
import { ProductionLote, LoteStatus, Atado, CorteFinishedRecord, CorteMachineSession, CorteReplenishmentRequest } from '../../../types';
import { API } from '../../../services/repositories/api';

const STORAGE_KEY_PLANOS_CORTE = '@artkamizetas:corte_planos';
const STORAGE_KEY_SESSIONS = '@artkamizetas:corte_sessions';
const STORAGE_KEY_REPLENISHMENT = '@artkamizetas:corte_reposicoes';

export interface CortePlanoInfo {
    id: string;
    label: string;
}

export const useLotesState = () => {
    const [lotes, setLotes] = useState<ProductionLote[]>([]);
    const [pendingOPs, setPendingOPs] = useState<CorteFinishedRecord[]>([]);
    const [cortePlanos, setCortePlanos] = useState<CortePlanoInfo[]>([]);
    const [corteSessions, setCorteSessions] = useState<Record<string, CorteMachineSession>>({});
    const [replenishmentRequests, setReplenishmentRequests] = useState<CorteReplenishmentRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refreshCorteData = useCallback(() => {
        try {
            const planosRaw = localStorage.getItem(STORAGE_KEY_PLANOS_CORTE);
            const sessionsRaw = localStorage.getItem(STORAGE_KEY_SESSIONS);
            const replenishmentRaw = localStorage.getItem(STORAGE_KEY_REPLENISHMENT);
            
            const planos: CortePlanoInfo[] = planosRaw ? JSON.parse(planosRaw) : [];
            const sessions: Record<string, CorteMachineSession> = sessionsRaw ? JSON.parse(sessionsRaw) : {};
            const replenishments: CorteReplenishmentRequest[] = replenishmentRaw ? JSON.parse(replenishmentRaw) : [];

            setCortePlanos(planos);
            setCorteSessions(sessions);
            setReplenishmentRequests(replenishments);
        } catch (e) {
            console.error('[Lotes] Erro ao ler dados do Corte do localStorage', e);
        }
    }, []);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const apiHistory = await API.corte.getHistory();
            
            // Also read local corte history from localStorage (records may not be synced yet)
            const STORAGE_KEY_CORTE_HISTORY = '@artkamizetas:corte_history';
            const localRaw = localStorage.getItem(STORAGE_KEY_CORTE_HISTORY);
            const localHistory: CorteFinishedRecord[] = localRaw ? JSON.parse(localRaw) : [];
            
            // Merge with dedup by id, preferring local (has latest isSynced state)
            const mergedMap = new Map<string, CorteFinishedRecord>();
            apiHistory.forEach((r: CorteFinishedRecord) => mergedMap.set(r.id, r));
            localHistory.forEach((r: CorteFinishedRecord) => mergedMap.set(r.id, r));
            const corteHistory = Array.from(mergedMap.values());
            
            const allLotes = await API.lotes.getHistory();
            
            const processedRecordIds = new Set(allLotes.map(l => l.corteRecordId));
            const pending = corteHistory.filter(record => {
                return !processedRecordIds.has(record.id);
            });

            setPendingOPs(pending);
            setLotes(allLotes);

            // Also refresh the live Corte plans from localStorage
            refreshCorteData();
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Erro ao carregar dados de Lotes';
            setError(message);
        } finally {
            setIsLoading(false);
        }
    }, [refreshCorteData]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const createLote = async (opNumbers: string[], atados: Atado[], createdBy: string, corteRecordId: string) => {
        try {
            // Gerar Barcode para o Lote: LOT-AA-MM-0001
            const now = new Date();
            const year = now.getFullYear().toString().slice(-2);
            const month = (now.getMonth() + 1).toString().padStart(2, '0');
            
            // Simulação de Sequencial (Num mundo real viria do backend DB)
            const sequencial = String(lotes.length + 1).padStart(4, '0');
            const loteBarcode = `LOT-${year}${month}-${sequencial}`;

            // Garantir Barcodes para os atados se não existirem
            const completedAtados = atados.map((a, index) => {
                if (a.barcode) return a;
                const opPrefix = a.opNumber ? `-${a.opNumber}` : '';
                return {
                    ...a,
                    barcode: `ATD${opPrefix}-${loteBarcode.slice(-4)}-${String(index + 1).padStart(3, '0')}`
                }
            });

            const newLote: ProductionLote = {
                id: crypto.randomUUID(),
                barcode: loteBarcode,
                corteRecordId,
                opNumbers,
                status: LoteStatus.PREPARANDO,
                atados: completedAtados,
                createdBy,
                createdAt: Date.now()
            };
            
            const result = await API.lotes.save(newLote);
            if (result.success) {
                await loadData();
                return newLote;
            } else {
                throw new Error(result.message || 'Erro ao criar lote');
            }
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Erro ao criar lote';
            setError(message);
            throw err;
        }
    };

    const updateLoteStatus = async (loteId: string, newStatus: LoteStatus) => {
        try {
            const lote = lotes.find(l => l.id === loteId);
            if (!lote) throw new Error('Lote não encontrado');

            const updatedLote = { ...lote, status: newStatus };
            const result = await API.lotes.save(updatedLote);
            
            if (result.success) {
                setLotes(prev => prev.map(l => l.id === loteId ? updatedLote : l));
            } else {
                throw new Error(result.message || 'Erro ao atualizar status do lote');
            }
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Erro ao atualizar status do lote';
            setError(message);
            throw err;
        }
    };

    const createReplenishmentRequest = async (request: Omit<CorteReplenishmentRequest, 'id' | 'createdAt' | 'status'>) => {
        try {
            const newRequest: CorteReplenishmentRequest = {
                ...request,
                id: crypto.randomUUID(),
                status: 'PENDING',
                createdAt: Date.now()
            };

            const existing = replenishmentRequests;
            const updated = [newRequest, ...existing];
            localStorage.setItem(STORAGE_KEY_REPLENISHMENT, JSON.stringify(updated));
            setReplenishmentRequests(updated);
            return newRequest;
        } catch (err) {
            console.error('[Lotes] Erro ao criar solicitação de reposição', err);
            throw err;
        }
    };

    return {
        lotes,
        pendingOPs,
        cortePlanos,
        corteSessions,
        replenishmentRequests,
        isLoading,
        error,
        createLote,
        updateLoteStatus,
        createReplenishmentRequest,
        refreshData: loadData
    };
};
