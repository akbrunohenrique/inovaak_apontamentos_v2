import React, { useState, useEffect } from 'react';
import { LayoutShell, SidebarItem } from '../../components/LayoutShell';
import { DashboardStep } from './components/DashboardStep';
import { RiscoStep } from './components/RiscoStep';
import { EnfestoStep } from './components/EnfestoStep';
import { CorteStep } from './components/CorteStep';
import { SimpleCutStep } from './components/SimpleCutStep';
import { DemandSetupStep } from './components/DemandSetupStep';
import { ExecutionHubStep } from './components/ExecutionHubStep';
import { HistoryView } from './components/HistoryView';
import { CorteMachineSession, CorteFinishedRecord, CorteProductionData, CorteOperation } from '../../types';
import { syncCorteToGoogleSheet, fetchCorteHistory } from '../../services/sheetService';
import { getConfig, getProducts, getSizes, Operator, Product, MachineInfo, SizeGrid } from '../../services/configService';
import { AlertModal } from '../../components/AlertModal';
import { ConfirmModal } from '../../components/ConfirmModal';

const STORAGE_KEY_SESSIONS = '@artkamizetas:corte_sessions';
const STORAGE_KEY_HISTORY = '@artkamizetas:corte_history';

export const CorteModule: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [currentView, setCurrentView] = useState<'DASHBOARD' | 'MACHINE' | 'HISTORY'>('DASHBOARD');
  const [activeMachineId, setActiveMachineId] = useState<string | null>(null);
  const [operators, setOperators] = useState<Operator[]>([]);
  const [pauseReasons, setPauseReasons] = useState<import('../../services/configService').PauseReasonConfig[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [machines, setMachines] = useState<MachineInfo[]>([]);
  const [sizesData, setSizesData] = useState<SizeGrid[]>([]);
  const [fabricColorCategories, setFabricColorCategories] = useState<import('../../services/configService').FabricColorCategory[]>([]);
  const [fabricColors, setFabricColors] = useState<import('../../services/configService').FabricColor[]>([]);
  const [fabricColorVariations, setFabricColorVariations] = useState<import('../../services/configService').FabricColorVariation[]>([]);

  const [executions, setExecutions] = useState<{ id: string, label: string }[]>(() => {
    const saved = localStorage.getItem('@artkamizetas:corte_executions');
    return saved ? JSON.parse(saved) : [];
  });

  const [sessions, setSessions] = useState<Record<string, CorteMachineSession>>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_SESSIONS);
    const parsed = saved ? JSON.parse(saved) : {};

    // Sanitize data to ensure all fields exist (migration for legacy data)
    Object.keys(parsed).forEach(key => {
      const session = parsed[key];
      if (session) {
        // Ensure data exists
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

        // Sanitize data fields
        session.data.team = session.data.team || [];
        session.data.opNumbers = session.data.opNumbers || [];
        session.data.products = session.data.products || [];
        session.data.grid = session.data.grid || [];
        session.data.encaixe = session.data.encaixe || { type: '', efficiency: 0, margin: 0 };
        session.data.blocks = session.data.blocks || [];
        session.data.type = session.data.type || 'STANDARD';

        // Sanitize execution objects
        session.operations = session.operations || [];
        session.activeOperationId = session.activeOperationId || null;

        // Ensure status exists
        if (!session.status) session.status = 'IDLE';
      }
    });

    return parsed;
  });

  const [history, setHistory] = useState<CorteFinishedRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_HISTORY);
    const parsed = saved ? JSON.parse(saved) : [];

    // Sanitize history records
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

  const [frozenTime, setFrozenTime] = useState<number | null>(null);
  const [filterText, setFilterText] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [isSyncing, setIsSyncing] = useState<string | null>(null);
  const [isBulkSyncing, setIsBulkSyncing] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  // Modal state
  const [alertModal, setAlertModal] = useState<{ title: string; message: string } | null>(null);
  const [confirmModal, setConfirmModal] = useState<{ title: string; message: string; onConfirm: () => void } | null>(null);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const config = await getConfig();
        setOperators(config.operators.filter(op => !op.sector || op.sector === 'CORTE'));
        setPauseReasons(config.pauseReasons);
        setMachines(config.machines.filter(m => m.sector === 'CORTE'));

        const productsData = await getProducts();
        setProducts(productsData);

        const sizesResponse = await getSizes();
        setSizesData(sizesResponse);
        setFabricColorCategories(config.fabricColorCategories || []);
        setFabricColors(config.fabricColors || []);
        setFabricColorVariations(config.fabricColorVariations || []);
      } catch (error) {
        console.error('Failed to load config', error);
      }
    };
    loadConfig();
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('@artkamizetas:corte_executions', JSON.stringify(executions));
  }, [executions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
  }, [history]);

  const handleFetchRemoteHistory = async () => {
    setIsFetching(true);
    try {
      const remoteHistory = await fetchCorteHistory();
      if (remoteHistory.length > 0) {
        setHistory(prev => {
          const localMap = new Map(prev.map(r => [r.id, r]));

          remoteHistory.forEach(remote => {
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

  const handleSelectMachine = (id: string) => {
    if (id === 'NEW_EXECUTION') {
      setActiveMachineId('NEW_EXECUTION');
      setCurrentView('MACHINE');
      return;
    }

    setActiveMachineId(id);
    setCurrentView('MACHINE');
  };

  const handleStartExecution = (executionData: {
    requesterName: string;
    opNumbers: string[];
    productNames: string[];
  }) => {
    const { requesterName, opNumbers, productNames } = executionData;

    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = String(now.getFullYear()).slice(-2);
    const prefix = `CRT.${month}${year}`;

    const regex = new RegExp(`^CRT\\.${month}${year}\\.(\\d{4})$`);
    let maxSeq = 0;
    executions.forEach(e => {
      const match = e.id.match(regex);
      if (match) {
        const seq = parseInt(match[1], 10);
        if (seq > maxSeq) maxSeq = seq;
      }
    });

    const nextSeq = String(maxSeq + 1).padStart(4, '0');
    const executionId = `${prefix}.${nextSeq}`;

    const newExecution = {
      id: executionId,
      label: `Execução ${executionId}`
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
      activeOperationId: null,
      operations: []
    };

    setExecutions(prev => [...prev, newExecution]);
    setSessions(prev => ({
      ...prev,
      [executionId]: newSession
    }));

    // Enter the execution hub directly
    setActiveMachineId(executionId);
    setCurrentView('MACHINE');
  };

  const updateSession = (machineId: string, updates: Partial<CorteMachineSession>) => {
    setSessions(prev => ({
      ...prev,
      [machineId]: { ...prev[machineId], ...updates }
    }));
  };

  const updateOperation = (machineId: string, operationId: string, updates: Partial<CorteOperation>) => {
    setSessions(prev => {
      const session = prev[machineId];
      if (!session) return prev;
      return {
        ...prev,
        [machineId]: {
          ...session,
          operations: session.operations.map(op => op.id === operationId ? { ...op, ...updates } : op)
        }
      };
    });
  };

  // Start a Standard cut operation from the Hub
  const handleHubStartStandard = () => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];

    // Create a new drafted operation
    const newOp: CorteOperation = {
      id: crypto.randomUUID(),
      type: 'STANDARD',
      status: 'RISCO',
      data: { ...session.data, type: 'STANDARD' },
      risco: { startTime: 0, endTime: undefined },
      enfesto: { startTime: 0, isPaused: false, pauses: [] },
      corte: { startTime: 0, isPaused: false, pauses: [], cuttersCount: 1 }
    };

    updateSession(activeMachineId, {
      status: 'RISCO',
      activeOperationId: newOp.id,
      operations: [...session.operations, newOp]
    });
  };

  // Start a Simple cut operation from the Hub
  const handleHubStartSimple = () => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];

    const newOp: CorteOperation = {
      id: crypto.randomUUID(),
      type: 'SIMPLE',
      status: 'SIMPLE_CUT',
      data: { ...session.data, type: 'SIMPLE' },
      simpleCut: { startTime: 0, isPaused: false, pauses: [], part: '', quantity: 0 }
    };

    updateSession(activeMachineId, {
      status: 'SIMPLE_CUT',
      activeOperationId: newOp.id,
      operations: [...session.operations, newOp]
    });
  };

  // --- SIMPLE CUT ---
  const handleStartSimpleCut = (part: string, quantity: number) => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const opId = session.activeOperationId;
    if (!opId) return;

    updateOperation(activeMachineId, opId, {
      status: 'SIMPLE_CUT',
      simpleCut: {
        startTime: Date.now(),
        isPaused: false,
        pauses: [],
        part,
        quantity
      }
    });

    // Move execution to EM_PRODUCAO if not already
    if (session.executionStatus !== 'EM_PRODUCAO' && session.executionStatus !== 'FINALIZADA') {
      updateSession(activeMachineId, { executionStatus: 'EM_PRODUCAO' });
    }
  };

  const handlePauseSimpleCut = (reason: string, customStartTime?: number) => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const op = session.operations.find(o => o.id === session.activeOperationId);
    if (!op || !op.simpleCut) return;

    const newPause = { id: crypto.randomUUID(), reason, startTime: customStartTime || Date.now() };
    updateOperation(activeMachineId, op.id, {
      simpleCut: { ...op.simpleCut, isPaused: true, pauses: [...op.simpleCut.pauses, newPause] }
    });
  };

  const handleResumeSimpleCut = () => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const op = session.operations.find(o => o.id === session.activeOperationId);
    if (!op || !op.simpleCut) return;

    const updatedPauses = [...op.simpleCut.pauses];
    if (updatedPauses.length > 0) {
      updatedPauses[updatedPauses.length - 1].endTime = Date.now();
    }
    updateOperation(activeMachineId, op.id, {
      simpleCut: { ...op.simpleCut, isPaused: false, pauses: updatedPauses }
    });
  };

  const handleFinishSimpleCut = async (confirmedPieces: number) => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const opId = session.activeOperationId;
    const op = session.operations.find(o => o.id === opId);
    if (!op || !op.simpleCut) return;

    const simple = op.simpleCut;

    const record: CorteFinishedRecord = {
      ...op.data,
      id: crypto.randomUUID(),
      executionId: activeMachineId,
      machine: activeMachineId,
      date: new Date().toISOString().split('T')[0],

      // Map simple cut to standard fields for history/sync
      riscoStartTime: simple.startTime,
      riscoEndTime: simple.startTime,

      enfestoStartTime: simple.startTime,
      enfestoEndTime: simple.startTime,
      enfestoPauses: [],
      enfestoConfirmedLayers: 1,

      corteStartTime: simple.startTime,
      corteEndTime: Date.now(),
      cortePauses: simple.pauses,
      corteCuttersCount: 1,
      corteConfirmedPieces: confirmedPieces,

      observations: `Corte Simples: ${simple.part}. ${op.data.observations || ''}`,
      isSynced: false
    };

    setHistory(prev => [record, ...prev]);

    // Return to Hub and mark operation as finished (we remove it from active list)
    updateSession(activeMachineId, {
      status: 'IDLE',
      activeOperationId: null,
      operations: session.operations.filter(o => o.id !== opId)
    });

    try {
      const res = await syncCorteToGoogleSheet(record);
      if (res.success) {
        setHistory(current => current.map(r => r.id === record.id ? { ...r, isSynced: true } : r));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleResumeOperation = (opId: string) => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const op = session.operations.find(o => o.id === opId);
    if (!op) return;

    // Map PLANNED status to the correct UI step
    let sessionStatus = op.status;
    if (sessionStatus === 'PLANNED') {
      sessionStatus = op.type === 'STANDARD' ? 'RISCO' : 'SIMPLE_CUT';
      // Also update the operation status so it matches
      updateOperation(activeMachineId, op.id, {
        status: sessionStatus
      });
    }

    updateSession(activeMachineId, {
      status: sessionStatus,
      activeOperationId: op.id
    });
  };

  // --- RISCO ---
  const handleStartRisco = (data: CorteProductionData) => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const op = session.operations.find(o => o.id === session.activeOperationId);
    if (!op) return;

    updateOperation(activeMachineId, op.id, {
      status: 'RISCO',
      data,
      risco: { ...op.risco, startTime: Date.now() }
    });

    // Move execution to EM_PRODUCAO if not already
    if (session.executionStatus !== 'EM_PRODUCAO' && session.executionStatus !== 'FINALIZADA') {
      updateSession(activeMachineId, { status: 'RISCO', executionStatus: 'EM_PRODUCAO' });
    } else {
      updateSession(activeMachineId, { status: 'RISCO' });
    }
  };

  const handleSaveRiscoConfig = (data: CorteProductionData) => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const opId = session.activeOperationId;
    if (!opId) return;

    updateOperation(activeMachineId, opId, { data, status: 'PLANNED' });
    updateSession(activeMachineId, { status: 'IDLE', activeOperationId: null });
  };

  const handleFinishRisco = (data: CorteProductionData) => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const op = session.operations.find(o => o.id === session.activeOperationId);
    if (!op) return;

    updateOperation(activeMachineId, op.id, {
      status: 'ENFESTO',
      data,
      risco: { ...op.risco, startTime: op.risco?.startTime || 0, endTime: Date.now() }
    });
    updateSession(activeMachineId, { status: 'ENFESTO' });
  };

  const handleEditRisco = () => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const op = session.operations.find(o => o.id === session.activeOperationId);
    if (!op) return;

    updateOperation(activeMachineId, op.id, {
      status: 'RISCO',
      risco: { ...op.risco, startTime: op.risco?.startTime || 0, endTime: undefined as number | undefined }
    });
    updateSession(activeMachineId, { status: 'RISCO' });
  };

  // --- ENFESTO ---
  const handleStartEnfesto = (operators: string[]) => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const op = session.operations.find(o => o.id === session.activeOperationId);
    if (!op || !op.enfesto) return;

    updateOperation(activeMachineId, op.id, {
      enfesto: { ...op.enfesto, startTime: Date.now(), operators }
    });
  };

  const handlePauseEnfesto = (reason: string, customStartTime?: number) => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const op = session.operations.find(o => o.id === session.activeOperationId);
    if (!op || !op.enfesto) return;

    const newPause = { id: crypto.randomUUID(), reason, startTime: customStartTime || Date.now() };
    updateOperation(activeMachineId, op.id, {
      enfesto: { ...op.enfesto, isPaused: true, pauses: [...op.enfesto.pauses, newPause] }
    });
  };

  const handleResumeEnfesto = () => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const op = session.operations.find(o => o.id === session.activeOperationId);
    if (!op || !op.enfesto) return;

    const updatedPauses = [...op.enfesto.pauses];
    if (updatedPauses.length > 0) {
      updatedPauses[updatedPauses.length - 1].endTime = Date.now();
    }
    updateOperation(activeMachineId, op.id, {
      enfesto: { ...op.enfesto, isPaused: false, pauses: updatedPauses }
    });
  };

  const handleFinishEnfesto = (confirmedLayers: number) => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const op = session.operations.find(o => o.id === session.activeOperationId);
    if (!op || !op.enfesto) return;

    updateOperation(activeMachineId, op.id, {
      status: 'CORTE',
      enfesto: { ...op.enfesto, endTime: Date.now(), confirmedLayers }
    });
    updateSession(activeMachineId, { status: 'CORTE' });
  };

  // --- CORTE ---
  const handleStartCorte = (cuttersCount: number) => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const op = session.operations.find(o => o.id === session.activeOperationId);
    if (!op || !op.corte) return;

    updateOperation(activeMachineId, op.id, {
      corte: { ...op.corte, startTime: Date.now(), cuttersCount }
    });
  };

  const handlePauseCorte = (reason: string, customStartTime?: number) => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const op = session.operations.find(o => o.id === session.activeOperationId);
    if (!op || !op.corte) return;

    const newPause = { id: crypto.randomUUID(), reason, startTime: customStartTime || Date.now() };
    updateOperation(activeMachineId, op.id, {
      corte: { ...op.corte, isPaused: true, pauses: [...op.corte.pauses, newPause] }
    });
  };

  const handleResumeCorte = () => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const op = session.operations.find(o => o.id === session.activeOperationId);
    if (!op || !op.corte) return;

    const updatedPauses = [...op.corte.pauses];
    if (updatedPauses.length > 0) {
      updatedPauses[updatedPauses.length - 1].endTime = Date.now();
    }
    updateOperation(activeMachineId, op.id, {
      corte: { ...op.corte, isPaused: false, pauses: updatedPauses }
    });
  };

  const handleFinishCorte = async (confirmedPieces: number, restartWithConfig?: boolean) => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const opId = session.activeOperationId;
    const op = session.operations.find(o => o.id === opId);
    if (!op || !op.risco || !op.enfesto || !op.corte) return;

    const record: CorteFinishedRecord = {
      ...op.data,
      id: crypto.randomUUID(),
      executionId: activeMachineId,
      machine: activeMachineId,
      date: new Date().toISOString().split('T')[0],

      riscoStartTime: op.risco.startTime,
      riscoEndTime: op.risco.endTime || Date.now(),

      enfestoStartTime: op.enfesto.startTime,
      enfestoEndTime: Date.now(),
      enfestoPauses: op.enfesto.pauses,
      enfestoConfirmedLayers: op.enfesto.confirmedLayers || 0,
      enfestoOperators: op.enfesto.operators,

      corteStartTime: op.corte.startTime,
      corteEndTime: Date.now(),
      cortePauses: op.corte.pauses,
      corteCuttersCount: op.corte.cuttersCount,
      corteConfirmedPieces: confirmedPieces,

      isSynced: false
    };

    const newHistory = [record, ...history];
    setHistory(newHistory);

    // Remove operation from planned array
    const remainingOps = session.operations.filter(o => o.id !== opId);

    if (restartWithConfig) {
      // Re-add a drafted op with the same config
      const nextOp: CorteOperation = {
        id: crypto.randomUUID(),
        type: 'STANDARD',
        status: 'RISCO',
        data: op.data,
        risco: { startTime: 0, endTime: undefined },
        enfesto: { startTime: 0, isPaused: false, pauses: [] },
        corte: { startTime: 0, isPaused: false, pauses: [], cuttersCount: 1 }
      };
      remainingOps.push(nextOp);

      updateSession(activeMachineId, {
        status: 'RISCO',
        activeOperationId: nextOp.id,
        operations: remainingOps
      });
    } else {
      // Always return to IDLE (Hub) so the user can start more operations
      updateSession(activeMachineId, {
        status: 'IDLE',
        activeOperationId: null,
        operations: remainingOps
      });
    }

    // Sync
    try {
      const res = await syncCorteToGoogleSheet(record);
      if (res.success) {
        setHistory(current => current.map(r => r.id === record.id ? { ...r, isSynced: true } : r));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCancelProduction = () => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const opId = session.activeOperationId;

    // Return to Hub (IDLE) and drop the drafted unstarted operation
    updateSession(activeMachineId, {
      status: 'IDLE',
      activeOperationId: null,
      operations: session.operations.filter(o => o.id !== opId)
    });
  };

  const handleFinishExecution = (id: string) => {
    updateSession(id, {
      status: 'IDLE',
      executionStatus: 'FINALIZADA',
      activeOperationId: null
    });
    // Return to dashboard
    setActiveMachineId(null);
    setCurrentView('DASHBOARD');
  };

  const handleReturnToHub = () => {
    if (!activeMachineId) return;
    // Just change the view back to IDLE so the Hub is rendered.
    // We intentionally keep the activeOperationId and dont change the operation status.
    updateSession(activeMachineId, {
      status: 'IDLE'
    });
  };

  const handleCancelEnfesto = () => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const opId = session.activeOperationId;
    const op = session.operations.find(o => o.id === opId);
    if (!op || !op.enfesto) return;

    if (op.enfesto.startTime) {
      updateOperation(activeMachineId, op.id, {
        status: 'ENFESTO',
        enfesto: { ...op.enfesto, startTime: 0, isPaused: false, pauses: [] }
      });
      updateSession(activeMachineId, { status: 'ENFESTO' });
    } else {
      updateOperation(activeMachineId, op.id, {
        status: 'RISCO',
        enfesto: { ...op.enfesto, startTime: 0, isPaused: false, pauses: [] }
      });
      updateSession(activeMachineId, { status: 'RISCO' });
    }
  };

  const handleCancelCorte = () => {
    if (!activeMachineId) return;
    const session = sessions[activeMachineId];
    const opId = session.activeOperationId;
    const op = session.operations.find(o => o.id === opId);
    if (!op || !op.corte) return;

    if (op.corte.startTime) {
      updateOperation(activeMachineId, op.id, {
        status: 'CORTE',
        corte: { ...op.corte, startTime: 0, isPaused: false, pauses: [], cuttersCount: 1 }
      });
      updateSession(activeMachineId, { status: 'CORTE' });
    } else {
      updateOperation(activeMachineId, op.id, {
        status: 'ENFESTO',
        corte: { ...op.corte, startTime: 0, isPaused: false, pauses: [], cuttersCount: 1 }
      });
      updateSession(activeMachineId, { status: 'ENFESTO' });
    }
  };

  // --- SYNC ---
  const handleResend = async (record: CorteFinishedRecord) => {
    setIsSyncing(record.id);
    try {
      const res = await syncCorteToGoogleSheet(record);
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
        const res = await syncCorteToGoogleSheet(record);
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
        const res = await syncCorteToGoogleSheet(record);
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

  const handleDeleteExecution = (id: string) => {
    setConfirmModal({
      title: 'Excluir Execução',
      message: 'Deseja excluir esta execução?',
      onConfirm: () => {
        setConfirmModal(null);
        setExecutions(prev => prev.filter(e => e.id !== id));
        setSessions(prev => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }
    });
  };

  // --- RENDER ---
  const sidebarItems: SidebarItem[] = executions.map(m => {
    const session = sessions[m.id];
    let status: SidebarItem['status'] = 'IDLE';
    if (session) {
      const activeOp = session.operations?.find(o => o.id === session.activeOperationId);
      if (session.status === 'RISCO') status = 'SETUP';
      else if (session.status === 'ENFESTO') status = activeOp?.enfesto?.isPaused ? 'PAUSED' : 'RUNNING';
      else if (session.status === 'CORTE') status = activeOp?.corte?.isPaused ? 'PAUSED' : 'RUNNING';
      else if (session.status === 'SIMPLE_CUT') status = activeOp?.simpleCut?.isPaused ? 'PAUSED' : 'RUNNING';
    }
    return {
      id: m.id,
      label: m.label,
      status,
      isActive: activeMachineId === m.id,
      onClick: () => handleSelectMachine(m.id)
    };
  });

  const activeSession = activeMachineId ? sessions[activeMachineId] : null;
  const activeOp = activeSession?.operations.find(o => o.id === activeSession.activeOperationId);

  const filteredHistory = history.filter(r => {
    const matchText = filterText === '' ||
      (r.opNumbers || []).join(' ').toLowerCase().includes(filterText.toLowerCase()) ||
      r.operatorName.toLowerCase().includes(filterText.toLowerCase()) ||
      r.machine.toLowerCase().includes(filterText.toLowerCase());
    const matchDate = filterDate === '' || r.date === filterDate;
    return matchText && matchDate;
  });

  const groupedHistory = filteredHistory.reduce((acc, record) => {
    if (!acc[record.date]) acc[record.date] = [];
    acc[record.date].push(record);
    return acc;
  }, {} as Record<string, CorteFinishedRecord[]>);

  const pendingRecords = history.filter(r => !r.isSynced);

  return (
    <LayoutShell
      title="Corte"
      subtitle="Módulo de Corte"
      currentView={currentView}
      onNavigate={setCurrentView}
      onBackToHome={onBack}
      items={sidebarItems}
    >
      <div className="p-4 md:p-8 h-full overflow-y-auto">
        {currentView === 'DASHBOARD' && (
          <DashboardStep
            sessions={sessions}
            executions={executions}
            onSelectGroup={handleSelectMachine}
            onDeleteExecution={handleDeleteExecution}
          />
        )}

        {currentView === 'HISTORY' && (
          <HistoryView
            history={history}
            groupedHistory={Object.entries(groupedHistory).sort((a, b) => b[0].localeCompare(a[0]))}
            filterText={filterText}
            setFilterText={setFilterText}
            filterDate={filterDate}
            setFilterDate={setFilterDate}
            pendingRecords={pendingRecords}
            isSyncing={isSyncing}
            isBulkSyncing={isBulkSyncing}
            isFetching={isFetching}
            handleResend={handleResend}
            handleForceSync={handleForceSync}
            handleSyncAllPending={handleSyncAllPending}
            handleFetchRemoteHistory={handleFetchRemoteHistory}
            onClearHistory={handleClearHistory}
          />
        )}

        {currentView === 'MACHINE' && activeMachineId === 'NEW_EXECUTION' && (
          <DemandSetupStep
            operators={operators}
            products={products}
            onStart={handleStartExecution}
            onCancel={() => {
              setActiveMachineId(null);
              setCurrentView('DASHBOARD');
            }}
          />
        )}

        {currentView === 'MACHINE' && activeMachineId !== 'NEW_EXECUTION' && activeSession && (
          <>
            {activeSession.status === 'IDLE' && (
              <ExecutionHubStep
                executionId={activeMachineId!}
                sessionData={activeSession.data}
                executionStatus={activeSession.executionStatus}
                operations={activeSession.operations}
                history={history}
                onStartStandard={handleHubStartStandard}
                onStartSimple={handleHubStartSimple}
                onResumeOperation={handleResumeOperation}
                onFinishExecution={() => handleFinishExecution(activeMachineId!)}
                onBack={() => {
                  setActiveMachineId(null);
                  setCurrentView('DASHBOARD');
                }}
              />
            )}
            {activeSession.status === 'SIMPLE_CUT' && activeOp?.simpleCut && (
              <SimpleCutStep
                machineId={activeMachineId!}
                sessionData={activeOp.data}
                execution={activeOp.simpleCut}
                onStart={handleStartSimpleCut}
                onPause={handlePauseSimpleCut}
                onResume={handleResumeSimpleCut}
                onFinish={handleFinishSimpleCut}
                onCancel={handleCancelProduction}
                onReturnToHub={handleReturnToHub}
                frozenTime={frozenTime}
                setFrozenTime={setFrozenTime}
                pauseReasons={pauseReasons}
                productsList={products}
              />
            )}
            {activeSession.status === 'RISCO' && activeOp && (
              <RiscoStep
                machineId={activeMachineId!}
                sessionData={activeOp.data}
                isStarted={(activeOp.risco?.startTime || 0) > 0}
                onStart={handleStartRisco}
                onFinish={handleFinishRisco}
                onSave={handleSaveRiscoConfig}
                onCancel={handleCancelProduction}
                operators={operators}
                productsList={products}
                sizesData={sizesData}
                fabricColorCategories={fabricColorCategories}
                fabricColors={fabricColors}
                fabricColorVariations={fabricColorVariations}
              />
            )}
            {activeSession.status === 'ENFESTO' && activeOp?.enfesto && (
              <EnfestoStep
                machineId={activeMachineId!}
                sessionData={activeOp.data}
                execution={activeOp.enfesto}
                onStart={handleStartEnfesto}
                onPause={handlePauseEnfesto}
                onResume={handleResumeEnfesto}
                onFinish={handleFinishEnfesto}
                onCancel={handleCancelEnfesto}
                onReturnToHub={handleReturnToHub}
                onEditRisco={handleEditRisco}
                frozenTime={frozenTime}
                setFrozenTime={setFrozenTime}
                operators={operators}
                pauseReasons={pauseReasons}
              />
            )}
            {activeSession.status === 'CORTE' && activeOp?.corte && activeOp?.enfesto && (
              <CorteStep
                machineId={activeMachineId!}
                sessionData={activeOp.data}
                execution={activeOp.corte}
                enfestoExecution={activeOp.enfesto}
                onStart={handleStartCorte}
                onPause={handlePauseCorte}
                onResume={handleResumeCorte}
                onFinish={handleFinishCorte}
                onCancel={handleCancelCorte}
                onReturnToHub={handleReturnToHub}
                frozenTime={frozenTime}
                setFrozenTime={setFrozenTime}
                pauseReasons={pauseReasons}
              />
            )}
          </>
        )}
      </div>

      {/* Global Modals */}
      <AlertModal
        isOpen={!!alertModal}
        title={alertModal?.title || ''}
        message={alertModal?.message || ''}
        onClose={() => setAlertModal(null)}
      />
      <ConfirmModal
        isOpen={!!confirmModal}
        title={confirmModal?.title || ''}
        message={confirmModal?.message || ''}
        onConfirm={() => confirmModal?.onConfirm()}
        onCancel={() => setConfirmModal(null)}
      />
    </LayoutShell>
  );
};
