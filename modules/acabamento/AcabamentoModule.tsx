import React, { useState, useEffect, useMemo } from 'react';
import {
  History, CheckCircle2, AlertCircle, Loader2, Trash2,
  Calendar, Search, FilterX, WifiOff, RefreshCw, X, ChevronDown, ChevronUp
} from 'lucide-react';
import { LayoutShell, SidebarItem } from '../../components/LayoutShell';
import { DashboardStep } from './components/DashboardStep';
import { SelectionStep } from './components/SelectionStep';
import { SetupStep } from './components/SetupStep';
import { RunningStep } from './components/RunningStep';
import { HistoryView } from './components/HistoryView';
import { EXECUTION_GROUPS } from './constants';
import { syncToGoogleSheet, fetchAcabamentoHistory } from '../../services/sheetService';
import { getConfig, getProducts, Operator, Product, MachineInfo, ApplicationInfo, SizeGrid } from '../../services/configService';
import {
  ProductionContext,
  TaskInput,
  PauseEvent,
  ExecutionRecord
} from '../../types';

export interface SessionData {
  step: 'SELECTION' | 'SETUP' | 'RUNNING';
  context: ProductionContext;
  task: TaskInput;
  executionState: {
    isRunning: boolean;
    isPaused: boolean;
    startTime: number | null;
    pauses: PauseEvent[];
  };
  bundleCount: number;
}

const INITIAL_CONTEXT: ProductionContext = {
  operatorName: '',
  opNumber: '',
  layoutNumber: [],
  productName: '',
  applications: [],
  applicationCustom: '',
  machine: null,
  observations: ''
};

const INITIAL_TASK: TaskInput = {
  size: '',
  quantity: 0
};

const INITIAL_EXECUTION = {
  isRunning: false,
  isPaused: false,
  startTime: null,
  pauses: []
};

interface AcabamentoModuleProps {
  onBack: () => void;
}

export const AcabamentoModule: React.FC<AcabamentoModuleProps> = ({ onBack }) => {
  const [currentView, setCurrentView] = useState<'DASHBOARD' | 'MACHINE' | 'HISTORY'>('DASHBOARD');
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [operators, setOperators] = useState<Operator[]>([]);
  const [pauseReasons, setPauseReasons] = useState<import('../../services/configService').PauseReasonConfig[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [applications, setApplications] = useState<ApplicationInfo[]>([]);
  const [machines, setMachines] = useState<MachineInfo[]>([]);
  const [sizes, setSizes] = useState<SizeGrid[]>([]);

  const [sessions, setSessions] = useState<Record<string, SessionData>>(() => {
    try {
      const saved = localStorage.getItem('acabamento_sessions_v2');
      return saved ? JSON.parse(saved) : {};
    } catch (e) { return {}; }
  });

  const [history, setHistory] = useState<ExecutionRecord[]>(() => {
    try {
      const saved = localStorage.getItem('acabamento_history_v2');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<string | null>(null);
  const [isBulkSyncing, setIsBulkSyncing] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [filterDate, setFilterDate] = useState('');

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const config = await getConfig();
        setOperators(config.operators.filter(op => !op.sector || op.sector === 'ACABAMENTO'));
        setPauseReasons(config.pauseReasons);
        setApplications(config.applications);
        setMachines(config.machines);
        setSizes(config.sizes);
        const productsData = await getProducts();
        setProducts(productsData);
      } catch (error) {
        console.error('Failed to load config', error);
      }
    };
    loadConfig();
  }, []);

  useEffect(() => {
    localStorage.setItem('acabamento_sessions_v2', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('acabamento_history_v2', JSON.stringify(history));
  }, [history]);

  const handleFetchRemoteHistory = async () => {
    setIsFetching(true);
    try {
      const remoteData = await fetchAcabamentoHistory();
      if (remoteData && remoteData.length > 0) {
        // Mesclar com o histórico local, evitando duplicatas por ID
        setHistory(prev => {
          const localIds = new Set(prev.map(r => r.id));
          const newRecords = remoteData.filter(r => !localIds.has(r.id));
          return [...newRecords, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        });
        alert(`${remoteData.length} registros recuperados da planilha.`);
      } else {
        alert("Nenhum registro encontrado na planilha.");
      }
    } catch (error) {
      console.error("Erro ao buscar histórico:", error);
      alert("Erro ao buscar histórico. Verifique a conexão e a URL do Script.");
    } finally {
      setIsFetching(false);
    }
  };

  const pendingRecords = useMemo(() => history.filter(r => !r.isSynced), [history]);

  const filteredHistory = useMemo(() => {
    return history.filter(rec => {
      const opStr = Array.isArray(rec.opNumber) ? rec.opNumber.join(' ') : (rec.opNumber || '');
      const textMatch = !filterText ||
        opStr.toLowerCase().includes(filterText.toLowerCase()) ||
        rec.operatorName.toLowerCase().includes(filterText.toLowerCase()) ||
        rec.productName.toLowerCase().includes(filterText.toLowerCase());

      const dateMatch = !filterDate || rec.date === filterDate;
      return textMatch && dateMatch;
    });
  }, [history, filterText, filterDate]);

  const groupedHistory = useMemo(() => {
    const groups: Record<string, ExecutionRecord[]> = {};
    filteredHistory.forEach(rec => {
      const dateKey = rec.date;
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(rec);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredHistory]);

  const activeSession = activeGroupId ? sessions[activeGroupId] : null;

  const handleGroupSelect = (groupId: string) => {
    setActiveGroupId(groupId);
    setCurrentView('MACHINE');

    if (!sessions[groupId]) {
      setSessions(prev => ({
        ...prev,
        [groupId]: {
          step: 'SELECTION',
          context: { ...INITIAL_CONTEXT },
          task: { ...INITIAL_TASK },
          executionState: { ...INITIAL_EXECUTION },
          bundleCount: 0
        }
      }));
    }
  };

  const updateSession = (groupId: string, updates: Partial<SessionData>) => {
    setSessions(prev => ({
      ...prev,
      [groupId]: { ...prev[groupId], ...updates }
    }));
  };

  const updateContext = (updates: Partial<ProductionContext>) => {
    if (!activeGroupId || !activeSession) return;
    updateSession(activeGroupId, {
      context: { ...activeSession.context, ...updates }
    });
  };

  const updateTask = (updates: Partial<TaskInput>) => {
    if (!activeGroupId || !activeSession) return;
    updateSession(activeGroupId, {
      task: { ...activeSession.task, ...updates }
    });
  };

  const handleSelectApplication = (type: string) => {
    if (!activeGroupId || !activeSession) return;
    updateSession(activeGroupId, {
      context: { ...activeSession.context, applications: [type] }
    });
  };

  const handleSelectMachine = (machine: string) => {
    if (!activeGroupId || !activeSession) return;
    updateSession(activeGroupId, {
      context: { ...activeSession.context, machine },
      step: 'SETUP'
    });
  };

  const handleStartProduction = () => {
    if (!activeGroupId || !activeSession) return;
    if (!activeSession.context.opNumber) return alert("Preencha a OP");
    if (!activeSession.context.operatorName) return alert("Selecione o Operador");
    if (!activeSession.task.quantity || activeSession.task.quantity <= 0) return alert("Quantidade inválida");

    updateSession(activeGroupId, {
      step: 'RUNNING',
      executionState: {
        isRunning: true,
        isPaused: false,
        startTime: Date.now(),
        pauses: []
      }
    });
  };

  const handlePauseProduction = (reason: string = 'Pausa', customStartTime?: number) => {
    if (!activeGroupId || !activeSession) return;
    const { executionState } = activeSession;
    const newPause: PauseEvent = {
      id: crypto.randomUUID(),
      startTime: customStartTime || Date.now(),
      reason: reason,
    };

    updateSession(activeGroupId, {
      executionState: {
        ...executionState,
        isPaused: true,
        pauses: [...executionState.pauses, newPause]
      }
    });
  };

  // Função para cancelar a produção (A confirmação visual agora é feita no RunningStep)
  const handleCancelRunning = () => {
    if (!activeGroupId || !activeSession) return;

    updateSession(activeGroupId, {
      step: 'SETUP',
      executionState: { ...INITIAL_EXECUTION }
    });
  };

  const handleUpdateExecution = (updates: any) => {
    if (!activeGroupId || !activeSession) return;
    updateSession(activeGroupId, {
      executionState: { ...activeSession.executionState, ...updates }
    });
  };

  const handleFinishProduction = async (finalQuantity?: number) => {
    if (!activeGroupId || !activeSession) return;
    const { executionState, context, task } = activeSession;

    const qtyToSave = finalQuantity !== undefined ? finalQuantity : task.quantity;

    const endTime = Date.now();
    const startTime = executionState.startTime || endTime;

    const pauses = executionState.pauses.map(p =>
      !p.endTime ? { ...p, endTime: endTime } : p
    );

    const durationSeconds = Math.floor((endTime - startTime) / 1000);
    const totalPauseSeconds = Math.floor(pauses.reduce((acc, p) => acc + ((p.endTime || endTime) - p.startTime), 0) / 1000);
    const netDurationSeconds = Math.max(0, durationSeconds - totalPauseSeconds);

    const record: ExecutionRecord = {
      id: crypto.randomUUID(),
      date: new Date(startTime).toISOString().split('T')[0],
      startTime,
      endTime,
      durationSeconds,
      netDurationSeconds,
      totalPauseSeconds,
      pauses,
      operatorName: context.operatorName,
      opNumber: context.opNumber,
      layoutNumber: context.layoutNumber,
      productName: context.productName,
      applications: context.applications,
      applicationCustom: context.applicationCustom,
      machine: context.machine,
      observations: context.observations,
      size: task.size,
      sizeCustom: task.sizeCustom,
      quantity: qtyToSave,
      isSynced: false
    };

    setHistory(prev => [record, ...prev]);

    updateSession(activeGroupId, {
      step: 'SETUP',
      task: { ...activeSession.task, quantity: 0 },
      executionState: { ...INITIAL_EXECUTION },
      bundleCount: activeSession.bundleCount + 1
    });

    setIsSyncing(record.id);
    const result = await syncToGoogleSheet(record);
    setIsSyncing(null);

    if (result.success) {
      setHistory(prev => prev.map(r => r.id === record.id ? { ...r, isSynced: true } : r));
    }
  };

  const handleClearSession = () => {
    if (!activeGroupId) return;
    if (confirm("Limpar todos os dados desta bancada?")) {
      updateSession(activeGroupId, {
        step: 'SELECTION',
        context: { ...INITIAL_CONTEXT },
        task: { ...INITIAL_TASK },
        executionState: { ...INITIAL_EXECUTION },
        bundleCount: 0
      });
    }
  };

  const handleResend = async (record: ExecutionRecord) => {
    if (isSyncing) return;
    setIsSyncing(record.id);
    try {
      const result = await syncToGoogleSheet(record);
      if (result.success) {
        setHistory(prev => prev.map(r => r.id === record.id ? { ...r, isSynced: true } : r));
      } else {
        alert("Falha ao reenviar.");
      }
    } catch (e) {
      alert("Erro ao tentar reenviar.");
    } finally {
      setIsSyncing(null);
    }
  };

  const handleSyncAllPending = async () => {
    if (pendingRecords.length === 0 || isBulkSyncing) return;
    setIsBulkSyncing(true);
    let successCount = 0;
    for (const record of pendingRecords) {
      setIsSyncing(record.id);
      const result = await syncToGoogleSheet(record);
      if (result.success) {
        setHistory(prev => prev.map(r => r.id === record.id ? { ...r, isSynced: true } : r));
        successCount++;
      }
    }
    setIsSyncing(null);
    setIsBulkSyncing(false);
    alert(`${successCount} registros sincronizados.`);
  };

  const handleForceSync = async (recordIds: string[]) => {
    const recordsToSync = history.filter(r => recordIds.includes(r.id));
    if (recordsToSync.length === 0) return;

    setIsBulkSyncing(true);
    let successCount = 0;

    for (const record of recordsToSync) {
      try {
        const res = await syncToGoogleSheet(record);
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

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  const sidebarItems: SidebarItem[] = EXECUTION_GROUPS.map(group => {
    const session = sessions[group.id];
    let status: SidebarItem['status'] = 'IDLE';
    if (session) {
      if (session.step === 'RUNNING') status = session.executionState.isPaused ? 'PAUSED' : 'RUNNING';
      else if (session.step === 'SETUP') status = 'SETUP';
    }

    return {
      id: group.id,
      label: group.label,
      status,
      isActive: activeGroupId === group.id && currentView === 'MACHINE',
      onClick: () => handleGroupSelect(group.id)
    };
  });

  return (
    <LayoutShell
      title="Acabamento"
      subtitle="Etiqueta, Tag, DTF..."
      currentView={currentView}
      onNavigate={(view) => {
        setCurrentView(view);
        if (view === 'DASHBOARD') setActiveGroupId(null);
      }}
      onBackToHome={onBack}
      items={sidebarItems}
    >
      {currentView === 'DASHBOARD' && (
        <div className="p-4 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-300 ease-out">
          <DashboardStep
            sessions={sessions}
            onSelectGroup={handleGroupSelect}
          />
        </div>
      )}

      {currentView === 'MACHINE' && activeSession && (
        <div key={activeGroupId} className="p-4 md:p-8 h-full animate-in fade-in slide-in-from-bottom-4 duration-300 ease-out">
          {activeSession.step === 'SELECTION' && (
            <SelectionStep
              activeGroupId={activeGroupId!}
              context={activeSession.context}
              applicationsData={applications}
              machinesData={machines}
              onSelectApplication={handleSelectApplication}
              onSelectMachine={handleSelectMachine}
            />
          )}
          {activeSession.step === 'SETUP' && (
            <SetupStep
              activeGroupId={activeGroupId!}
              context={activeSession.context}
              task={activeSession.task}
              bundleCount={activeSession.bundleCount}
              updateContext={updateContext}
              updateTask={updateTask}
              onStart={handleStartProduction}
              onBack={() => {
                if (activeSession.bundleCount === 0) {
                  updateSession(activeGroupId!, { step: 'SELECTION' });
                } else {
                  setActiveGroupId(null);
                  setCurrentView('DASHBOARD');
                }
              }}
              onEditSelection={() => updateSession(activeGroupId!, { step: 'SELECTION' })}
              onClear={handleClearSession}
              operators={operators}
              productsList={products}
              sizesData={sizes}
            />
          )}
          {activeSession.step === 'RUNNING' && (
            <RunningStep
              activeGroupId={activeGroupId!}
              context={activeSession.context}
              task={activeSession.task}
              executionState={activeSession.executionState}
              updateExecution={handleUpdateExecution}
              onPause={handlePauseProduction}
              onFinish={handleFinishProduction}
              onCancel={handleCancelRunning}
              pauseReasons={pauseReasons}
            />
          )}
        </div>
      )}

      {currentView === 'HISTORY' && (
        <HistoryView
          history={history}
          groupedHistory={groupedHistory}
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
          onClearHistory={() => setHistory([])}
          expandedRowId={expandedRowId}
          setExpandedRowId={setExpandedRowId}
        />
      )}
    </LayoutShell>
  );
};