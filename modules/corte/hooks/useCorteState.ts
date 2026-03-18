import { useState, useEffect } from 'react';
import { CorteMachineSession, CorteFinishedRecord, CorteReplenishmentRequest } from '../../../types';

const STORAGE_KEY_SESSIONS = '@artkamizetas:corte_sessions';
const STORAGE_KEY_HISTORY = '@artkamizetas:corte_history';
const STORAGE_KEY_PLANOS_CORTE = '@artkamizetas:corte_planos';
const STORAGE_KEY_REPLENISHMENT = '@artkamizetas:corte_reposicoes';

export function useCorteState() {
    const [planosCorte, setPlanosCorte] = useState<{ id: string, label: string }[]>(() => {
        const saved = localStorage.getItem(STORAGE_KEY_PLANOS_CORTE);
        // Fallback para os dados antigos caso a migração ainda não tenha ocorrido
        const legacySaved = localStorage.getItem('@artkamizetas:corte_executions');
        return saved ? JSON.parse(saved) : (legacySaved ? JSON.parse(legacySaved) : []);
    });

    const [sessions, setSessions] = useState<Record<string, CorteMachineSession>>(() => {
        const saved = localStorage.getItem(STORAGE_KEY_SESSIONS);
        const parsed = saved ? JSON.parse(saved) : {};

        // Sanitize data to ensure all fields exist (migration for legacy data)
        Object.keys(parsed).forEach(key => {
            const session = parsed[key];
            if (session) {
                session.data = session.data || {
                    operatorName: '',
                    team: [],
                    opNumbers: [],
                    products: [],
                    type: 'STANDARD',
                    grid: [],
                    encaixe: { type: '', efficiency: 0, margin: 0 },
                    blocks: []
                };

                session.data.team = session.data.team || [];
                session.data.opNumbers = session.data.opNumbers || [];
                session.data.products = session.data.products || [];
                session.data.grid = session.data.grid || [];
                session.data.encaixe = session.data.encaixe || { type: '', efficiency: 0, margin: 0 };
                session.data.blocks = session.data.blocks || [];
                session.data.type = session.data.type || 'STANDARD';

                session.execucoes = session.execucoes || (session as any).operations || [];
                session.activeExecucaoId = session.activeExecucaoId || (session as any).activeOperationId || null;
                // Deletar as antigas por clareza (no ts ignore)
                delete (session as any).operations;
                delete (session as any).activeOperationId;

                if (!session.status) session.status = 'IDLE';
            }
        });

        return parsed;
    });

    const [history, setHistory] = useState<CorteFinishedRecord[]>(() => {
        const saved = localStorage.getItem(STORAGE_KEY_HISTORY);
        const parsed = saved ? JSON.parse(saved) : [];

        return parsed.map((record: any) => ({
            ...record,
            team: record.team || [],
            opNumbers: record.opNumbers || [],
            products: record.products || [],
            grid: record.grid || [],
            encaixe: record.encaixe || { type: '', efficiency: 0, margin: 0 },
            blocks: record.blocks || []
        }));
    });

    const [replenishmentRequests, setReplenishmentRequests] = useState<CorteReplenishmentRequest[]>(() => {
        const saved = localStorage.getItem(STORAGE_KEY_REPLENISHMENT);
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
    }, [sessions]);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY_PLANOS_CORTE, JSON.stringify(planosCorte));
    }, [planosCorte]);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
    }, [history]);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY_REPLENISHMENT, JSON.stringify(replenishmentRequests));
    }, [replenishmentRequests]);

    return {
        planosCorte, setPlanosCorte,
        sessions, setSessions,
        history, setHistory,
        replenishmentRequests, setReplenishmentRequests
    };
}
