import { useState, useEffect } from 'react';
import { CorteMachineSession, CorteFinishedRecord } from '../../../types';

const STORAGE_KEY_SESSIONS = '@artkamizetas:corte_sessions';
const STORAGE_KEY_HISTORY = '@artkamizetas:corte_history';
const STORAGE_KEY_EXECUTIONS = '@artkamizetas:corte_executions';

export function useCorteState() {
    const [executions, setExecutions] = useState<{ id: string, label: string }[]>(() => {
        const saved = localStorage.getItem(STORAGE_KEY_EXECUTIONS);
        return saved ? JSON.parse(saved) : [];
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

                session.operations = session.operations || [];
                session.activeOperationId = session.activeOperationId || null;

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

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
    }, [sessions]);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY_EXECUTIONS, JSON.stringify(executions));
    }, [executions]);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
    }, [history]);

    return {
        executions, setExecutions,
        sessions, setSessions,
        history, setHistory
    };
}
