import { CorteExecucao, CorteProductionData, CorteMachineSession, CorteFinishedRecord, CorteReplenishmentRequest } from '../../../types';

export const useCorteStateMachine = (
    planosCorte: { id: string, label: string }[],
    setPlanosCorte: React.Dispatch<React.SetStateAction<{ id: string, label: string }[]>>,
    sessions: Record<string, CorteMachineSession>,
    setSessions: React.Dispatch<React.SetStateAction<Record<string, CorteMachineSession>>>,
    history: CorteFinishedRecord[],
    setHistory: React.Dispatch<React.SetStateAction<CorteFinishedRecord[]>>,
    replenishmentRequests: CorteReplenishmentRequest[],
    setReplenishmentRequests: React.Dispatch<React.SetStateAction<CorteReplenishmentRequest[]>>
) => {

    const updateSession = (machineId: string, updates: Partial<CorteMachineSession>) => {
        setSessions(prev => ({
            ...prev,
            [machineId]: { ...prev[machineId], ...updates }
        }));
    };

    const updateExecucao = (machineId: string, execucaoIdLocal: string, updates: Partial<CorteExecucao>) => {
        setSessions(prev => {
            const session = prev[machineId];
            if (!session) return prev;
            return {
                ...prev,
                [machineId]: {
                    ...session,
                    execucoes: session.execucoes.map(op => op.id === execucaoIdLocal ? { ...op, ...updates } : op)
                }
            };
        });
    };

    const handleStartPlanoCorte = (executionData: {
        requesterName: string;
        opNumbers: string[];
        productNames: string[];
    }): string => {
        const { requesterName, opNumbers, productNames } = executionData;

        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const year = String(now.getFullYear()).slice(-2);
        const prefix = `CRT.${month}${year}`;

        const regex = new RegExp(`^CRT\\.${month}${year}\\.(\\d{4})$`);
        let maxSeq = 0;
        planosCorte.forEach(e => {
            const match = e.id.match(regex);
            if (match) {
                const seq = parseInt(match[1], 10);
                if (seq > maxSeq) maxSeq = seq;
            }
        });

        const nextSeq = String(maxSeq + 1).padStart(4, '0');
        const planoCorteId = `${prefix}.${nextSeq}`;

        const newPlanoCorte = {
            id: planoCorteId,
            label: `Plano de Corte ${planoCorteId}`
        };

        const newSession: CorteMachineSession = {
            status: 'IDLE',
            executionStatus: 'PLANEJAMENTO',
            data: {
                operatorName: requesterName,
                requesterName,
                team: [],
                opNumbers,
                products: productNames,
                selectedParts: [],
                grid: [],
                encaixe: { type: '', efficiency: 0, margin: 0 },
                blocks: []
            },
            activeExecucaoId: null,
            execucoes: []
        };

        setPlanosCorte(prev => [...prev, newPlanoCorte]);
        setSessions(prev => ({
            ...prev,
            [planoCorteId]: newSession
        }));

        return planoCorteId;
    };

    const handleHubStartStandard = (activePlanoCorteId: string) => {
        const session = sessions[activePlanoCorteId];
        const newExecucao: CorteExecucao = {
            id: crypto.randomUUID(),
            type: 'STANDARD',
            status: 'RISCO',
            data: { ...session.data, type: 'STANDARD' },
            risco: { startTime: 0, endTime: undefined },
            enfesto: { startTime: 0, isPaused: false, pauses: [] },
            corte: { startTime: 0, isPaused: false, pauses: [], cuttersCount: 1 }
        };

        updateSession(activePlanoCorteId, {
            status: 'RISCO',
            activeExecucaoId: newExecucao.id,
            execucoes: [...session.execucoes, newExecucao]
        });
    };

    const handleHubStartSimple = (activePlanoCorteId: string) => {
        const session = sessions[activePlanoCorteId];
        const newExecucao: CorteExecucao = {
            id: crypto.randomUUID(),
            type: 'SIMPLE',
            status: 'SIMPLE_CUT',
            data: { ...session.data, type: 'SIMPLE' },
            simpleCut: { startTime: 0, isPaused: false, pauses: [], part: '', quantity: 0 }
        };

        updateSession(activePlanoCorteId, {
            status: 'SIMPLE_CUT',
            activeExecucaoId: newExecucao.id,
            execucoes: [...session.execucoes, newExecucao]
        });
    };

    const handleStartReplenishment = (request: CorteReplenishmentRequest): string => {
        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const year = String(now.getFullYear()).slice(-2);
        const prefix = `REP.${month}${year}`;

        const regex = new RegExp(`^REP\\.${month}${year}\\.(\\d{4})$`);
        let maxSeq = 0;
        planosCorte.forEach(e => {
            const match = e.id.match(regex);
            if (match) {
                const seq = parseInt(match[1], 10);
                if (seq > maxSeq) maxSeq = seq;
            }
        });

        const nextSeq = String(maxSeq + 1).padStart(4, '0');
        const planoCorteId = `${prefix}.${nextSeq}`;

        const newPlanoCorte = {
            id: planoCorteId,
            label: `Reposição ${planoCorteId}`
        };

        const gridItemId = crypto.randomUUID();
        
        const newExecucao: CorteExecucao = {
            id: crypto.randomUUID(),
            type: 'SIMPLE',
            status: 'SIMPLE_CUT',
            replenishmentId: request.id,
            data: {
                operatorName: '', // Will be set on start
                requesterName: request.requestedBy,
                team: [],
                opNumbers: [request.opNumber],
                products: request.productNames,
                selectedParts: request.part === 'COMPLETA' ? [] : [request.part],
                type: 'SIMPLE',
                materiaPrima: {
                    fabricWidth: 0,
                    fabricType: '',
                    selectedColors: request.color ? [request.color] : []
                },
                grid: [
                    { id: gridItemId, product: request.productNames[0] || 'Desconhecido', size: request.size, ratio: 1 }
                ],
                encaixe: { type: 'Manual', efficiency: 0, margin: 0 },
                blocks: [
                    {
                        id: crypto.randomUUID(),
                        name: 'Reposição',
                        items: [gridItemId],
                        length: 0,
                        layers: request.quantity,
                        colorAllocations: request.color ? [{ color: request.color, layers: request.quantity }] : undefined
                    }
                ]
            },
            simpleCut: {
                startTime: Date.now(),
                isPaused: false,
                pauses: [],
                part: request.part === 'COMPLETA' ? 'Peça Completa' : request.part,
                quantity: request.quantity
            }
        };

        const newSession: CorteMachineSession = {
            status: 'SIMPLE_CUT',
            executionStatus: 'EM_PRODUCAO',
            data: newExecucao.data,
            activeExecucaoId: newExecucao.id,
            execucoes: [newExecucao]
        };

        setPlanosCorte(prev => [...prev, newPlanoCorte]);
        setSessions(prev => ({
            ...prev,
            [planoCorteId]: newSession
        }));

        setReplenishmentRequests(prev => prev.map(r => r.id === request.id ? { ...r, status: 'IN_PROGRESS' } : r));

        return planoCorteId;
    };

    // --- SIMPLE CUT ---
    const handleStartSimpleCut = (activePlanoCorteId: string, part: string, quantity: number) => {
        const session = sessions[activePlanoCorteId];
        const execId = session.activeExecucaoId;
        if (!execId) return;

        updateExecucao(activePlanoCorteId, execId, {
            status: 'SIMPLE_CUT',
            simpleCut: {
                startTime: Date.now(),
                isPaused: false,
                pauses: [],
                part,
                quantity
            }
        });

        if (session.executionStatus !== 'EM_PRODUCAO' && session.executionStatus !== 'FINALIZADA') {
            updateSession(activePlanoCorteId, { executionStatus: 'EM_PRODUCAO' });
        }
    };

    const handlePauseSimpleCut = (activePlanoCorteId: string, reason: string, customStartTime?: number) => {
        const session = sessions[activePlanoCorteId];
        const op = session.execucoes.find(o => o.id === session.activeExecucaoId);
        if (!op || !op.simpleCut) return;

        const newPause = { id: crypto.randomUUID(), reason, startTime: customStartTime || Date.now() };
        updateExecucao(activePlanoCorteId, op.id, {
            simpleCut: { ...op.simpleCut, isPaused: true, pauses: [...op.simpleCut.pauses, newPause] }
        });
    };

    const handleResumeSimpleCut = (activePlanoCorteId: string) => {
        const session = sessions[activePlanoCorteId];
        const op = session.execucoes.find(o => o.id === session.activeExecucaoId);
        if (!op || !op.simpleCut) return;

        const updatedPauses = [...op.simpleCut.pauses];
        if (updatedPauses.length > 0) {
            updatedPauses[updatedPauses.length - 1].endTime = Date.now();
        }
        updateExecucao(activePlanoCorteId, op.id, {
            simpleCut: { ...op.simpleCut, isPaused: false, pauses: updatedPauses }
        });
    };

    const handleFinishSimpleCut = (activePlanoCorteId: string, confirmedPieces: number, replenishmentId?: string): CorteFinishedRecord | null => {
        const session = sessions[activePlanoCorteId];
        const execId = session.activeExecucaoId;
        const op = session.execucoes.find(o => o.id === execId);
        if (!op || !op.simpleCut) return null;

        const simple = op.simpleCut;

        const record: CorteFinishedRecord = {
            ...op.data,
            id: crypto.randomUUID(),
            planoCorteId: activePlanoCorteId,
            machine: activePlanoCorteId,
            date: new Date().toISOString().split('T')[0],

            riscoStartTime: simple.startTime,
            riscoEndTime: simple.startTime,

            enfestoStartTime: simple.startTime,
            enfestoEndTime: simple.startTime,
            enfestoPauses: [],
            enfestoConfirmedLayers: 1,
            enfestoOperators: [],

            corteStartTime: simple.startTime,
            corteEndTime: Date.now(),
            cortePauses: simple.pauses,
            corteCuttersCount: 1,
            corteConfirmedPieces: confirmedPieces,
            corteOperators: [],

            observations: `Corte Simples: ${simple.part}. ${op.data.observations || ''}`,
            isSynced: false
        };

        setHistory(prev => [record, ...prev]);

        updateSession(activePlanoCorteId, {
            status: 'IDLE',
            activeExecucaoId: null,
            execucoes: session.execucoes.filter(o => o.id !== execId)
        });

        if (replenishmentId) {
            setReplenishmentRequests(prev => prev.map(r => r.id === replenishmentId ? { ...r, status: 'COMPLETED' } : r));
        }

        return record;
    };

    // --- STANDARD PIPELINE ---
    const handleStartRisco = (activePlanoCorteId: string, data: CorteProductionData) => {
        const session = sessions[activePlanoCorteId];
        const op = session.execucoes.find(o => o.id === session.activeExecucaoId);
        if (!op) return;

        updateExecucao(activePlanoCorteId, op.id, {
            status: 'RISCO',
            data,
            risco: { ...op.risco, startTime: Date.now() }
        });

        if (session.executionStatus !== 'EM_PRODUCAO' && session.executionStatus !== 'FINALIZADA') {
            updateSession(activePlanoCorteId, { status: 'RISCO', executionStatus: 'EM_PRODUCAO' });
        } else {
            updateSession(activePlanoCorteId, { status: 'RISCO' });
        }
    };

    const handleSaveRiscoConfig = (activePlanoCorteId: string, data: CorteProductionData) => {
        const session = sessions[activePlanoCorteId];
        const execId = session.activeExecucaoId;
        if (!execId) return;

        updateExecucao(activePlanoCorteId, execId, { data, status: 'PLANNED' });
        updateSession(activePlanoCorteId, { status: 'IDLE', activeExecucaoId: null });
    };

    const handleFinishRisco = (activePlanoCorteId: string, data: CorteProductionData) => {
        const session = sessions[activePlanoCorteId];
        const op = session.execucoes.find(o => o.id === session.activeExecucaoId);
        if (!op) return;

        updateExecucao(activePlanoCorteId, op.id, {
            status: 'ENFESTO',
            data,
            risco: { ...op.risco, startTime: op.risco?.startTime || 0, endTime: Date.now() }
        });
        updateSession(activePlanoCorteId, { status: 'ENFESTO' });
    };

    const handleEditRisco = (activePlanoCorteId: string) => {
        const session = sessions[activePlanoCorteId];
        const op = session.execucoes.find(o => o.id === session.activeExecucaoId);
        if (!op) return;

        updateExecucao(activePlanoCorteId, op.id, {
            status: 'RISCO',
            risco: { ...op.risco, startTime: op.risco?.startTime || 0, endTime: undefined as number | undefined }
        });
        updateSession(activePlanoCorteId, { status: 'RISCO' });
    };

    const handleStartEnfesto = (activePlanoCorteId: string, operators: string[]) => {
        const session = sessions[activePlanoCorteId];
        const op = session.execucoes.find(o => o.id === session.activeExecucaoId);
        if (!op || !op.enfesto) return;

        updateExecucao(activePlanoCorteId, op.id, {
            enfesto: { ...op.enfesto, startTime: Date.now(), operators }
        });
    };

    const handlePauseEnfesto = (activePlanoCorteId: string, reason: string, customStartTime?: number) => {
        const session = sessions[activePlanoCorteId];
        const op = session.execucoes.find(o => o.id === session.activeExecucaoId);
        if (!op || !op.enfesto) return;

        const newPause = { id: crypto.randomUUID(), reason, startTime: customStartTime || Date.now() };
        updateExecucao(activePlanoCorteId, op.id, {
            enfesto: { ...op.enfesto, isPaused: true, pauses: [...op.enfesto.pauses, newPause] }
        });
    };

    const handleResumeEnfesto = (activePlanoCorteId: string) => {
        const session = sessions[activePlanoCorteId];
        const op = session.execucoes.find(o => o.id === session.activeExecucaoId);
        if (!op || !op.enfesto) return;

        const updatedPauses = [...op.enfesto.pauses];
        if (updatedPauses.length > 0) {
            updatedPauses[updatedPauses.length - 1].endTime = Date.now();
        }
        updateExecucao(activePlanoCorteId, op.id, {
            enfesto: { ...op.enfesto, isPaused: false, pauses: updatedPauses }
        });
    };

    const handleCancelEnfesto = (activePlanoCorteId: string) => {
        const session = sessions[activePlanoCorteId];
        const execId = session.activeExecucaoId;
        const op = session.execucoes.find(o => o.id === execId);
        if (!op || !op.enfesto) return;

        if (op.enfesto.startTime) {
            updateExecucao(activePlanoCorteId, op.id, {
                status: 'ENFESTO',
                enfesto: { ...op.enfesto, startTime: 0, isPaused: false, pauses: [], operators: [] }
            });
            updateSession(activePlanoCorteId, { status: 'ENFESTO' });
        } else {
            updateExecucao(activePlanoCorteId, op.id, {
                status: 'RISCO',
                enfesto: { ...op.enfesto, startTime: 0, isPaused: false, pauses: [], operators: [] }
            });
            updateSession(activePlanoCorteId, { status: 'RISCO' });
        }
    };

    const handleFinishEnfesto = (activePlanoCorteId: string, confirmedLayers: number) => {
        const session = sessions[activePlanoCorteId];
        const op = session.execucoes.find(o => o.id === session.activeExecucaoId);
        if (!op || !op.enfesto) return;

        updateExecucao(activePlanoCorteId, op.id, {
            status: 'CORTE',
            enfesto: { ...op.enfesto, endTime: Date.now(), confirmedLayers }
        });
        updateSession(activePlanoCorteId, { status: 'CORTE' });
    };

    const handleStartCorte = (activePlanoCorteId: string, operators: string[]) => {
        const session = sessions[activePlanoCorteId];
        const execId = session.activeExecucaoId;
        if (!execId) return;
        const op = session.execucoes.find(o => o.id === execId);
        if (!op || !op.corte) return;

        updateExecucao(activePlanoCorteId, execId, {
            status: 'CORTE',
            corte: {
                ...op.corte,
                startTime: Date.now(),
                isPaused: false,
                pauses: [],
                cuttersCount: operators.length,
                operators: operators
            }
        });
    };

    const handlePauseCorte = (activePlanoCorteId: string, reason: string, customStartTime?: number) => {
        const session = sessions[activePlanoCorteId];
        const op = session.execucoes.find(o => o.id === session.activeExecucaoId);
        if (!op || !op.corte) return;

        const newPause = { id: crypto.randomUUID(), reason, startTime: customStartTime || Date.now() };
        updateExecucao(activePlanoCorteId, op.id, {
            corte: { ...op.corte, isPaused: true, pauses: [...op.corte.pauses, newPause] }
        });
    };

    const handleResumeCorte = (activePlanoCorteId: string) => {
        const session = sessions[activePlanoCorteId];
        const op = session.execucoes.find(o => o.id === session.activeExecucaoId);
        if (!op || !op.corte) return;

        const updatedPauses = [...op.corte.pauses];
        if (updatedPauses.length > 0) {
            updatedPauses[updatedPauses.length - 1].endTime = Date.now();
        }
        updateExecucao(activePlanoCorteId, op.id, {
            corte: { ...op.corte, isPaused: false, pauses: updatedPauses }
        });
    };

    const handleCancelCorte = (activePlanoCorteId: string) => {
        const session = sessions[activePlanoCorteId];
        const execId = session.activeExecucaoId;
        const op = session.execucoes.find(o => o.id === execId);
        if (!op || !op.corte) return;

        if (op.corte.startTime) {
            updateExecucao(activePlanoCorteId, op.id, {
                status: 'CORTE',
                corte: { ...op.corte, startTime: 0, isPaused: false, pauses: [], cuttersCount: 1, operators: [] }
            });
            updateSession(activePlanoCorteId, { status: 'CORTE' });
        } else {
            updateExecucao(activePlanoCorteId, op.id, {
                status: 'ENFESTO',
                corte: { ...op.corte, startTime: 0, isPaused: false, pauses: [], cuttersCount: 1, operators: [] }
            });
            updateSession(activePlanoCorteId, { status: 'ENFESTO' });
        }
    };

    const handleFinishCorte = (activePlanoCorteId: string, confirmedPieces: number, restartWithConfig?: boolean): CorteFinishedRecord | null => {
        const session = sessions[activePlanoCorteId];
        const execId = session.activeExecucaoId;
        const exec = session.execucoes.find(o => o.id === execId);
        if (!exec || !exec.risco || !exec.enfesto || !exec.corte) return null;

        const record: CorteFinishedRecord = {
            ...exec.data,
            id: crypto.randomUUID(),
            planoCorteId: activePlanoCorteId,
            machine: activePlanoCorteId,
            date: new Date().toISOString().split('T')[0],

            riscoStartTime: exec.risco.startTime,
            riscoEndTime: exec.risco.endTime || Date.now(),

            enfestoStartTime: exec.enfesto.startTime,
            enfestoEndTime: Date.now(),
            enfestoPauses: exec.enfesto.pauses,
            enfestoConfirmedLayers: exec.enfesto.confirmedLayers || 0,
            enfestoOperators: exec.enfesto.operators,

            corteStartTime: exec.corte.startTime,
            corteEndTime: Date.now(),
            cortePauses: exec.corte.pauses,
            corteCuttersCount: exec.corte.cuttersCount,
            corteConfirmedPieces: confirmedPieces,
            corteOperators: exec.corte.operators,
            isSynced: false
        };

        const newHistory = [record, ...history];
        setHistory(newHistory);

        const remainingExecucoes = session.execucoes.filter(o => o.id !== execId);

        if (restartWithConfig) {
            const nextExecucao: CorteExecucao = {
                id: crypto.randomUUID(),
                type: 'STANDARD',
                status: 'RISCO',
                data: exec.data,
                risco: { startTime: 0, endTime: undefined },
                enfesto: { startTime: 0, isPaused: false, pauses: [], operators: [] },
                corte: { startTime: 0, isPaused: false, pauses: [], cuttersCount: 1, operators: [] }
            };
            remainingExecucoes.push(nextExecucao);

            updateSession(activePlanoCorteId, {
                status: 'RISCO',
                activeExecucaoId: nextExecucao.id,
                execucoes: remainingExecucoes
            });
        } else {
            updateSession(activePlanoCorteId, {
                status: 'IDLE',
                activeExecucaoId: null,
                execucoes: remainingExecucoes
            });
        }

        return record;
    };

    // --- GENERAL HUB & TRANSITIONS ---
    const handleCancelProduction = (activePlanoCorteId: string) => {
        const session = sessions[activePlanoCorteId];
        const execId = session.activeExecucaoId;
        const op = session.execucoes.find(o => o.id === execId);

        if (op?.replenishmentId) {
            setReplenishmentRequests(prev => prev.map(r => r.id === op.replenishmentId ? { ...r, status: 'PENDING' } : r));
        }

        updateSession(activePlanoCorteId, {
            status: 'IDLE',
            activeExecucaoId: null,
            execucoes: session.execucoes.filter(o => o.id !== execId)
        });
    };

    const handleFinishPlanoCorte = (activePlanoCorteId: string) => {
        updateSession(activePlanoCorteId, {
            status: 'IDLE',
            executionStatus: 'FINALIZADA',
            activeExecucaoId: null
        });
    };

    const handleReturnToHub = (activePlanoCorteId: string) => {
        updateSession(activePlanoCorteId, {
            status: 'IDLE'
        });
    };

    const handleResumeExecucao = (activePlanoCorteId: string, execId: string) => {
        const session = sessions[activePlanoCorteId];
        const op = session.execucoes.find(o => o.id === execId);
        if (!op) return;

        let sessionStatus = op.status;
        if (sessionStatus === 'PLANNED') {
            sessionStatus = op.type === 'STANDARD' ? 'RISCO' : 'SIMPLE_CUT';
            updateExecucao(activePlanoCorteId, op.id, {
                status: sessionStatus
            });
        }

        updateSession(activePlanoCorteId, {
            status: sessionStatus,
            activeExecucaoId: op.id
        });
    };

    const handleClonePlannedExecucao = (activePlanoCorteId: string, execId: string) => {
        const session = sessions[activePlanoCorteId];
        if (!session) return;
        const sourceExec = session.execucoes.find(o => o.id === execId);
        if (!sourceExec) return;

        const clonedExec: CorteExecucao = {
            id: crypto.randomUUID(),
            type: sourceExec.type,
            status: 'PLANNED',
            data: { ...sourceExec.data },
            risco: { startTime: 0, endTime: undefined },
            enfesto: { startTime: 0, isPaused: false, pauses: [] },
            corte: { startTime: 0, isPaused: false, pauses: [], cuttersCount: 1 },
            ...(sourceExec.type === 'SIMPLE' ? { simpleCut: { startTime: 0, isPaused: false, pauses: [], part: sourceExec.simpleCut?.part || '', quantity: sourceExec.simpleCut?.quantity || 0 } } : {})
        };

        updateSession(activePlanoCorteId, {
            execucoes: [...session.execucoes, clonedExec]
        });
    };

    const handleDeletePlanoCorte = (activePlanoCorteId: string) => {
        const session = sessions[activePlanoCorteId];
        if (session) {
            session.execucoes.forEach(exec => {
                if (exec.replenishmentId) {
                    setReplenishmentRequests(prev => prev.map(r => r.id === exec.replenishmentId ? { ...r, status: 'PENDING' } : r));
                }
            });
        }

        setPlanosCorte(prev => prev.filter(e => e.id !== activePlanoCorteId));
        setSessions(prev => {
            const next = { ...prev };
            delete next[activePlanoCorteId];
            return next;
        });
    };

    return {
        handleStartPlanoCorte,
        handleHubStartStandard,
        handleHubStartSimple,
        handleStartReplenishment,
        
        handleStartSimpleCut,
        handlePauseSimpleCut,
        handleResumeSimpleCut,
        handleFinishSimpleCut,

        handleStartRisco,
        handleSaveRiscoConfig,
        handleFinishRisco,
        handleEditRisco,

        handleStartEnfesto,
        handlePauseEnfesto,
        handleResumeEnfesto,
        handleCancelEnfesto,
        handleFinishEnfesto,

        handleStartCorte,
        handlePauseCorte,
        handleResumeCorte,
        handleCancelCorte,
        handleFinishCorte,

        handleCancelProduction,
        handleFinishPlanoCorte,
        handleReturnToHub,
        handleResumeExecucao,
        handleClonePlannedExecucao,
        handleDeletePlanoCorte
    };
};
