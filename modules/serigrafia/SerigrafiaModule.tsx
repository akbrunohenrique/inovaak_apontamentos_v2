import React, { useState, useEffect, useMemo } from 'react';
import {
  PauseCircle, CheckCircle2, AlertCircle
} from 'lucide-react';

// Imports Globais de UI
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { syncSerigrafiaToGoogleSheet, fetchSerigrafiaHistory } from '../../services/sheetService';
import { getConfig, getPrintLocations, Operator, PrintLocation, MachineInfo } from '../../services/configService';
import { LayoutShell, SidebarItem } from '../../components/LayoutShell';
import { AlertModal } from '../../components/AlertModal';
import { ConfirmModal } from '../../components/ConfirmModal';
import {
  SerigrafiaMachineSession,
  SerigrafiaFinishedRecord,
  SerigrafiaProductionData,
  SerigrafiaPauseRecord,
  SerigrafiaRoundRecord
} from '../../types';

// Componentes do Módulo
import { DashboardStep } from './components/DashboardStep';
import { SetupStep } from './components/SetupStep';
import { RunningStep } from './components/RunningStep';
import { PostInputStep } from './components/PostInputStep';
import { HistoryView } from './components/HistoryView';
import {
  INITIAL_DATA,
  INITIAL_EXECUTION
} from './constants';

type ViewType = 'DASHBOARD' | 'MACHINE' | 'HISTORY';

interface Props {
  onBack: () => void;
}

export const SerigrafiaModule: React.FC<Props> = ({ onBack }) => {
  // --- ESTADOS GLOBAIS DO MÓDULO ---
  const [currentView, setCurrentView] = useState<ViewType>('DASHBOARD');
  const [operators, setOperators] = useState<Operator[]>([]);
  const [pauseReasons, setPauseReasons] = useState<import('../../services/configService').PauseReasonConfig[]>([]);
  const [printLocations, setPrintLocations] = useState<PrintLocation[]>([]);
  const [machines, setMachines] = useState<MachineInfo[]>([]);
  const [activeExecutions, setActiveExecutions] = useState<{ value: string, label: string, type: string }[]>(() => {
    try {
      const saved = localStorage.getItem('serigrafia_executions_v3');
      const parsed = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed;
    } catch (e) {
      return [];
    }
  });

  const [sessions, setSessions] = useState<Record<string, SerigrafiaMachineSession>>(() => {
    try {
      const saved = localStorage.getItem('serigrafia_sessions_v3');
      const parsed = saved ? (JSON.parse(saved) || {}) : {};

      // Merge with INITIAL_DATA para garantir que novas propriedades existam
      Object.keys(parsed).forEach(key => {
        parsed[key].data = { ...INITIAL_DATA, ...parsed[key].data };
      });

      return parsed;
    } catch (e) {
      return {};
    }
  });

  const [history, setHistory] = useState<SerigrafiaFinishedRecord[]>(() => {
    try {
      const saved = localStorage.getItem('serigrafia_history_v3');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  });

  const [selectedMachine, setSelectedMachine] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<string | null>(null);
  const [isBulkSyncing, setIsBulkSyncing] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  // Estados de Filtro
  const [filterText, setFilterText] = useState('');
  const [filterDate, setFilterDate] = useState('');

  // Inputs Temporários
  const [layoutInput, setLayoutInput] = useState('');
  const [opInput, setOpInput] = useState('');
  const [qtyProducedInput, setQtyProducedInput] = useState('');

  // Modais
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [pauseObservation, setPauseObservation] = useState('');
  const [showFinishRoundModal, setShowFinishRoundModal] = useState(false);
  const [roundQtyInput, setRoundQtyInput] = useState('');
  const [frozenTime, setFrozenTime] = useState<number | null>(null);

  // Estado para Confirmação Genérica
  const [confirmationState, setConfirmationState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => { }
  });

  // Estado para Alerta (Feedback visual)
  const [alertState, setAlertState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
  }>({
    isOpen: false,
    title: '',
    message: ''
  });

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const config = await getConfig();
        setOperators(config.operators.filter(op => !op.sector || op.sector === 'SERIGRAFIA'));
        setPauseReasons(config.pauseReasons);
        setMachines(config.machines.filter(m => m.sector === 'SERIGRAFIA'));
        const locationsData = await getPrintLocations();
        setPrintLocations(locationsData);
      } catch (error) {
        console.error('Failed to load config', error);
      }
    };
    loadConfig();
  }, []);

  useEffect(() => {
    try { localStorage.setItem('serigrafia_executions_v3', JSON.stringify(activeExecutions)); } catch (e) { }
  }, [activeExecutions]);

  useEffect(() => {
    try { localStorage.setItem('serigrafia_sessions_v3', JSON.stringify(sessions)); } catch (e) { }
  }, [sessions]);

  useEffect(() => {
    try { localStorage.setItem('serigrafia_history_v3', JSON.stringify(history)); } catch (e) { }
  }, [history]);

  // --- HELPERS ---

  const requestConfirmation = (title: string, message: string, onConfirm: () => void) => {
    setConfirmationState({ isOpen: true, title, message, onConfirm });
  };

  const closeConfirmation = () => {
    setConfirmationState(prev => ({ ...prev, isOpen: false }));
  };

  const showAlert = (title: string, message: string) => {
    setAlertState({ isOpen: true, title, message });
  };

  const closeAlert = () => {
    setAlertState(prev => ({ ...prev, isOpen: false }));
  };

  const handleFetchRemoteHistory = async () => {
    setIsFetching(true);
    try {
      const remoteData = await fetchSerigrafiaHistory();
      if (remoteData && remoteData.length > 0) {
        // Mesclar com o histórico local, evitando duplicatas por ID
        setHistory(prev => {
          const localIds = new Set(prev.map(r => r.id));
          const newRecords = remoteData.filter(r => !localIds.has(r.id));
          return [...newRecords, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        });
        showAlert("Sucesso", `${remoteData.length} registros recuperados da planilha.`);
      } else {
        showAlert("Aviso", "Nenhum registro encontrado na planilha.");
      }
    } catch (error) {
      console.error("Erro ao buscar histórico:", error);
      showAlert("Erro", "Erro ao buscar histórico. Verifique a conexão e a URL do Script.");
    } finally {
      setIsFetching(false);
    }
  };

  const pendingRecords = useMemo(() => history.filter(r => !r.isSynced), [history]);

  // Computed: Histórico Filtrado
  const filteredHistory = useMemo(() => {
    return history.filter(rec => {
      const opString = Array.isArray(rec.opNumber) ? rec.opNumber.join(' ') : (rec.opNumber || '');
      const textMatch = !filterText ||
        opString.toLowerCase().includes(filterText.toLowerCase()) ||
        rec.operatorName.toLowerCase().includes(filterText.toLowerCase()) ||
        rec.machine.toLowerCase().includes(filterText.toLowerCase());

      let dateMatch = true;
      if (filterDate) {
        const recDateStr = rec.date ? rec.date.split('T')[0] : '';
        const fallbackDateStr = rec.startTime ? new Date(rec.startTime).toISOString().split('T')[0] : '';
        dateMatch = (recDateStr === filterDate) || (fallbackDateStr === filterDate);
      }

      return textMatch && dateMatch;
    });
  }, [history, filterText, filterDate]);

  // Computed: Histórico Agrupado por Dia
  const groupedHistory = useMemo(() => {
    const groups: Record<string, SerigrafiaFinishedRecord[]> = {};

    filteredHistory.forEach(rec => {
      const dateKey = rec.date
        ? rec.date.split('T')[0]
        : new Date(rec.startTime).toISOString().split('T')[0];

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(rec);
    });

    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredHistory]);

  const getCurrentSession = () => {
    if (!selectedMachine) return null;
    return sessions[selectedMachine] || {
      status: 'IDLE',
      data: { ...INITIAL_DATA },
      execution: { ...INITIAL_EXECUTION }
    };
  };

  const updateSession = (updates: Partial<SerigrafiaMachineSession>) => {
    if (!selectedMachine) return;
    setSessions(prev => ({
      ...prev,
      [selectedMachine]: {
        ...(prev[selectedMachine] || { status: 'IDLE', data: INITIAL_DATA, execution: INITIAL_EXECUTION }),
        ...updates
      }
    }));
  };

  const updateData = (updates: Partial<SerigrafiaProductionData>) => {
    const current = getCurrentSession();
    if (!current) return;
    updateSession({ data: { ...current.data, ...updates } });
  };

  // --- ACTIONS ---

  const handleMachineClick = (machineValue: string) => {
    setSelectedMachine(machineValue);
    setCurrentView('MACHINE');
    const session = sessions[machineValue];
    if (!session || session.status === 'IDLE') {
      setSessions(prev => ({
        ...prev,
        [machineValue]: {
          status: 'SETUP',
          data: { ...INITIAL_DATA },
          execution: { ...INITIAL_EXECUTION }
        }
      }));
    }
  };

  const handleBackToDashboard = () => {
    setSelectedMachine(null);
    setCurrentView('DASHBOARD');
    setQtyProducedInput('');
    setLayoutInput('');
  };

  const handleRemoveLocation = (loc: string) => {
    const session = getCurrentSession();
    if (!session) return;
    const currentLocations = Array.isArray(session.data.printLocations) ? session.data.printLocations : [];
    updateData({ printLocations: currentLocations.filter(l => l !== loc) });
  };

  const handleAddLayout = () => {
    const session = getCurrentSession();
    if (!session || !layoutInput.trim()) return;
    const currentLayouts = Array.isArray(session.data.layoutNumber) ? session.data.layoutNumber : [];
    if (currentLayouts.includes(layoutInput.trim())) return showAlert("Aviso", "Layout já adicionado.");
    updateData({ layoutNumber: [...currentLayouts, layoutInput.trim()] });
    setLayoutInput('');
  };

  const handleRemoveLayout = (layout: string) => {
    const session = getCurrentSession();
    if (!session) return;
    const currentLayouts = Array.isArray(session.data.layoutNumber) ? session.data.layoutNumber : [];
    updateData({ layoutNumber: currentLayouts.filter(l => l !== layout) });
  };

  const handleAddOP = () => {
    const session = getCurrentSession();
    if (!session || !opInput.trim()) return;
    const currentOPs = Array.isArray(session.data.opNumber) ? session.data.opNumber : [];
    if (currentOPs.includes(opInput.trim())) return showAlert("Aviso", "OP já adicionada.");
    updateData({ opNumber: [...currentOPs, opInput.trim()] });
    setOpInput('');
  };

  const handleRemoveOP = (op: string) => {
    const session = getCurrentSession();
    if (!session) return;
    const currentOPs = Array.isArray(session.data.opNumber) ? session.data.opNumber : [];
    updateData({ opNumber: currentOPs.filter(o => o !== op) });
  };

  const handleEditOP = () => {
    updateSession({ status: 'SETUP' });
  };

  const executeStartOP = () => {
    const session = getCurrentSession();
    if (!session) return;
    const { execution } = session;
    const isEditing = execution.startTime > 0;
    if (isEditing) {
      updateSession({ status: 'RUNNING' });
    } else {
      updateSession({
        status: 'RUNNING',
        execution: {
          startTime: Date.now(),
          isRoundActive: false,
          currentRoundStartTime: 0,
          isPaused: false,
          pauses: [],
          rounds: []
        }
      });
    }
  };

  const handleStartOP = () => {
    const session = getCurrentSession();
    if (!session) return;
    const { data } = session;

    if (!data.operatorName) return showAlert("Aviso", "Preencha o Operador");
    if (!data.opNumber || data.opNumber.length === 0) return showAlert("Aviso", "Preencha a OP");
    if (!data.palletCapacity || data.palletCapacity <= 0) return showAlert("Aviso", "Defina a capacidade de berços");
    if (!data.printLocations || data.printLocations.length === 0) return showAlert("Aviso", "Adicione locais da estampa");

    if (!data.layoutNumber || data.layoutNumber.length === 0) {
      requestConfirmation(
        "Sem Layout Definido",
        "Nenhum layout foi adicionado. Deseja iniciar a produção mesmo assim?",
        executeStartOP
      );
      return;
    }

    executeStartOP();
  };

  const handleStartRound = () => {
    const session = getCurrentSession();
    if (!session) return;
    updateSession({
      execution: {
        ...session.execution,
        isRoundActive: true,
        currentRoundStartTime: Date.now(),
        isPaused: false
      }
    });
  };

  const handlePause = (selectedReason: string) => {
    const session = getCurrentSession();
    if (!session) return;

    const reasonWithObservation = pauseObservation.trim()
      ? `${selectedReason}: ${pauseObservation.trim()}`
      : selectedReason;

    const currentPauses = Array.isArray(session.execution.pauses) ? session.execution.pauses : [];

    updateSession({
      execution: {
        ...session.execution,
        isPaused: true,
        pauses: [...currentPauses, { id: crypto.randomUUID(), reason: reasonWithObservation, startTime: Date.now() }]
      }
    });
    setPauseObservation('');
    setShowPauseModal(false);
  };

  const handleResume = () => {
    const session = getCurrentSession();
    if (!session) return;

    const currentPauses = Array.isArray(session.execution.pauses) ? session.execution.pauses : [];
    const updatedPauses = [...currentPauses];
    const lastPauseIndex = updatedPauses.length - 1;

    if (lastPauseIndex >= 0) {
      updatedPauses[lastPauseIndex] = {
        ...updatedPauses[lastPauseIndex],
        endTime: Date.now()
      };
    }

    updateSession({
      execution: {
        ...session.execution,
        isPaused: false,
        pauses: updatedPauses
      }
    });
  };

  const handleOpenFinishRoundModal = () => {
    const session = getCurrentSession();
    if (!session) return;
    setFrozenTime(Date.now());
    setRoundQtyInput(session.data.palletCapacity.toString());
    setShowFinishRoundModal(true);
  };

  const handleFinishRound = () => {
    const session = getCurrentSession();
    if (!session) return;

    const qty = parseInt(roundQtyInput) || 0;
    const isPartial = qty !== session.data.palletCapacity;
    const now = frozenTime || Date.now();
    const startTime = session.execution.currentRoundStartTime;
    const currentRounds = Array.isArray(session.execution.rounds) ? session.execution.rounds : [];
    const allPauses = Array.isArray(session.execution.pauses) ? session.execution.pauses : [];

    const relevantPauses = allPauses.filter(p => p.startTime >= startTime && p.startTime <= now);
    const roundPauseSeconds = relevantPauses.reduce((acc, p) => {
      const end = p.endTime ? p.endTime : now;
      return acc + Math.floor((end - p.startTime) / 1000);
    }, 0);
    const roundPauseReasons = [...new Set(relevantPauses.map(p => p.reason))].join(', ');

    const nextRoundNumber = currentRounds.length + 1;
    // ID da Rodada: ID_EXECUCAO.RRR (ex: SER.0326.0001.001)
    // Se o ID da máquina não seguir o padrão novo (legado), usa fallback seguro
    const roundId = selectedMachine
      ? `${selectedMachine}.${String(nextRoundNumber).padStart(3, '0')}`
      : crypto.randomUUID();

    const newRound: SerigrafiaRoundRecord = {
      id: roundId,
      number: nextRoundNumber,
      startTime: startTime,
      endTime: now,
      quantity: qty,
      isPartial,
      pauseDurationSeconds: roundPauseSeconds,
      pauseReasons: roundPauseReasons
    };

    updateSession({
      execution: {
        ...session.execution,
        rounds: [...currentRounds, newRound],
        isRoundActive: false,
        isPaused: false,
        currentRoundStartTime: 0
      }
    });
    setShowFinishRoundModal(false);
    setFrozenTime(null);
    setRoundQtyInput('');
  };

  const executeUndoRound = () => {
    const session = getCurrentSession();
    if (!session) return;
    const currentRounds = Array.isArray(session.execution.rounds) ? session.execution.rounds : [];
    const newRounds = [...currentRounds];
    newRounds.pop();
    updateSession({
      execution: { ...session.execution, rounds: newRounds }
    });
  };

  const handleUndoLastRound = () => {
    const session = getCurrentSession();
    if (!session) return;
    const currentRounds = Array.isArray(session.execution.rounds) ? session.execution.rounds : [];
    if (currentRounds.length === 0) return;

    requestConfirmation(
      "Desfazer Rodada",
      "Tem certeza que deseja apagar a última rodada registrada?",
      executeUndoRound
    );
  };

  const handleGoToFinishOP = () => {
    const session = getCurrentSession();
    if (!session) return;

    if (session.execution.isRoundActive) {
      showAlert(
        "Rodada em Andamento",
        "Finalize a rodada atual antes de encerrar a produção."
      );
      return;
    }

    const currentRounds = Array.isArray(session.execution.rounds) ? session.execution.rounds : [];

    if (currentRounds.length === 0) {
      showAlert(
        "Produção Vazia",
        "Não é possível finalizar uma produção sem nenhuma rodada registrada. Se você iniciou esta OP por engano, utilize o botão 'CANCELAR PRODUÇÃO' no topo da tela."
      );
      return;
    }

    const totalRoundsQty = currentRounds.reduce((acc, r) => acc + r.quantity, 0);
    setQtyProducedInput(totalRoundsQty > 0 ? totalRoundsQty.toString() : '');

    updateSession({ status: 'POST_INPUT' });
  };

  const handleSaveFinish = async (restartWithConfig = false) => {
    const session = getCurrentSession();
    if (!session || !selectedMachine) return;

    const endTime = Date.now();
    const qty = parseInt(qtyProducedInput) || 0;
    const totalDuration = Math.floor((endTime - session.execution.startTime) / 1000);

    const currentPauses = Array.isArray(session.execution.pauses) ? session.execution.pauses : [];
    const currentRounds = Array.isArray(session.execution.rounds) ? session.execution.rounds : [];

    const finalPauses = currentPauses.map(p => ({
      ...p,
      endTime: p.endTime || endTime
    }));

    const totalPauseMs = finalPauses.reduce((acc, p) => acc + ((p.endTime || endTime) - p.startTime), 0);
    const totalPauseSeconds = Math.floor(totalPauseMs / 1000);
    const netDurationSeconds = Math.max(0, totalDuration - totalPauseSeconds);

    const record: SerigrafiaFinishedRecord = {
      id: crypto.randomUUID(),
      machine: selectedMachine,
      ...session.data,
      peopleCount: 1 + (session.data.team ? session.data.team.length : 0), // Cálculo automático
      startTime: session.execution.startTime,
      endTime,
      qtyProduced: qty,
      durationSeconds: totalDuration,
      netDurationSeconds,
      totalPauseSeconds,
      pauses: finalPauses,
      rounds: currentRounds,
      date: new Date().toISOString(),
      isSynced: false
    };

    setHistory(prev => [record, ...prev]);

    if (restartWithConfig) {
      // Reinicia com as mesmas configurações
      updateSession({
        status: 'SETUP',
        execution: { ...INITIAL_EXECUTION }
        // data é mantido
      });
      setCurrentView('MACHINE'); // Garante que volta para a tela de setup
    } else {
      // Finaliza e volta para o dashboard
      setSessions(prev => {
        const next = { ...prev };
        delete next[selectedMachine];
        return next;
      });

      // Remove a execução da lista de execuções ativas
      const newExecs = activeExecutions.filter(m => m.value !== selectedMachine);
      setActiveExecutions(newExecs);
      try {
        localStorage.setItem('serigrafia_executions_v3', JSON.stringify(newExecs));
      } catch (e) { }

      setSelectedMachine(null);
      setCurrentView('DASHBOARD');
    }

    setQtyProducedInput('');

    setIsSyncing(record.id);
    const result = await syncSerigrafiaToGoogleSheet(record);
    setIsSyncing(null);

    if (result.success) {
      setHistory(prev => prev.map(r => r.id === record.id ? { ...r, isSynced: true } : r));
    } else {
      showAlert("Erro", "Salvo localmente. Erro ao enviar para planilha.");
    }
  };

  const executeCancelProduction = () => {
    if (!selectedMachine) return;
    updateSession({
      status: 'SETUP',
      execution: { ...INITIAL_EXECUTION }
    });
    setSelectedMachine(null);
    setCurrentView('DASHBOARD');
  };

  const handleCancelProduction = () => {
    if (!selectedMachine) return;
    requestConfirmation(
      "Cancelar Produção",
      "Deseja cancelar esta produção? A execução voltará para o planejamento e os dados de rodadas serão perdidos.",
      executeCancelProduction
    );
  };

  const executeDeleteMachine = (machineValue: string) => {
    const newExecs = activeExecutions.filter(m => m.value !== machineValue);
    setActiveExecutions(newExecs);
    try {
      localStorage.setItem('serigrafia_executions_v3', JSON.stringify(newExecs));
    } catch (e) { }

    setSessions(prev => {
      const next = { ...prev };
      delete next[machineValue];
      return next;
    });
  };

  const handleDeleteMachine = (machineValue: string) => {
    requestConfirmation(
      "Excluir Execução",
      "Tem certeza que deseja excluir esta execução? Esta ação não pode ser desfeita.",
      () => executeDeleteMachine(machineValue)
    );
  };

  const handleResend = async (record: SerigrafiaFinishedRecord) => {
    if (isSyncing) return;
    setIsSyncing(record.id);
    try {
      const result = await syncSerigrafiaToGoogleSheet(record);
      if (result.success) {
        setHistory(prev => prev.map(r => r.id === record.id ? { ...r, isSynced: true } : r));
      } else {
        showAlert("Erro", "Falha ao reenviar.");
      }
    } catch (e) {
      showAlert("Erro", "Erro ao tentar reenviar.");
    } finally {
      setIsSyncing(null);
    }
  };

  const handleSyncAllPending = async () => {
    if (pendingRecords.length === 0 || isBulkSyncing) return;
    setIsBulkSyncing(true);
    let successCount = 0;
    let failCount = 0;
    for (const record of pendingRecords) {
      setIsSyncing(record.id);
      try {
        const result = await syncSerigrafiaToGoogleSheet(record);
        if (result.success) {
          setHistory(prev => prev.map(r => r.id === record.id ? { ...r, isSynced: true } : r));
          successCount++;
        } else { failCount++; }
      } catch (e) { failCount++; }
    }
    setIsSyncing(null);
    setIsBulkSyncing(false);
    if (failCount > 0) showAlert("Sincronização", `${successCount} enviados. ${failCount} falharam.`);
    else showAlert("Sincronização", `Todos os ${successCount} registros sincronizados!`);
  };

  const handleForceSync = async (recordIds: string[]) => {
    const recordsToSync = history.filter(r => recordIds.includes(r.id));
    if (recordsToSync.length === 0) return;

    setIsBulkSyncing(true);
    let successCount = 0;

    for (const record of recordsToSync) {
      try {
        const res = await syncSerigrafiaToGoogleSheet(record);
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

  const handleAddMachine = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = String(now.getFullYear()).slice(-2);
    const prefix = `SER.${month}${year}`;

    // Regex para capturar SER.MMAA.SSSS
    const regex = new RegExp(`^SER\\.${month}${year}\\.(\\d{4})$`);

    let maxSeq = 0;

    activeExecutions.forEach(m => {
      const match = m.value.match(regex);
      if (match) {
        const seq = parseInt(match[1], 10);
        if (seq > maxSeq) maxSeq = seq;
      }
    });

    const nextSeq = String(maxSeq + 1).padStart(4, '0');
    const newId = `${prefix}.${nextSeq}`;

    const newExec = {
      value: newId,
      label: `Execução ${newId}`,
      type: 'mesa'
    };

    const newExecs = [...activeExecutions, newExec];
    setActiveExecutions(newExecs);
    try {
      localStorage.setItem('serigrafia_executions_v3', JSON.stringify(newExecs));
    } catch (e) { }
  };

  const sidebarItems: SidebarItem[] = activeExecutions.map(exec => {
    const session = sessions[exec.value];
    let status: SidebarItem['status'] = 'IDLE';

    if (session) {
      if (session.status === 'RUNNING' || session.status === 'POST_INPUT') {
        if (session.execution.isPaused) status = 'PAUSED';
        else status = 'RUNNING';
      } else if (session.status === 'SETUP') {
        status = 'SETUP';
      }
    }

    return {
      id: exec.value,
      label: exec.label,
      status,
      isActive: currentView === 'MACHINE' && selectedMachine === exec.value,
      onClick: () => {
        handleMachineClick(exec.value);
      }
    };
  });

  const activeSession = getCurrentSession();

  return (
    <LayoutShell
      title="Serigrafia"
      subtitle="Mesas e Carrosséis"
      currentView={currentView}
      onNavigate={(view) => {
        setCurrentView(view);
        if (view === 'DASHBOARD') setSelectedMachine(null);
      }}
      onBackToHome={onBack}
      items={sidebarItems}
    >
      <div className="min-h-full">
        {!selectedMachine && currentView === 'DASHBOARD' && (
          <DashboardStep
            sessions={sessions}
            machines={activeExecutions}
            history={history}
            onAddMachine={handleAddMachine}
            onMachineClick={handleMachineClick}
            onDeleteMachine={handleDeleteMachine}
          />
        )}

        {selectedMachine && currentView === 'MACHINE' && activeSession && (
          <div key={selectedMachine} className="animate-in fade-in slide-in-from-bottom-4 duration-300 ease-out h-full p-4 md:p-8">
            {activeSession.status === 'SETUP' && (
              <SetupStep
                data={activeSession.data}
                updateData={updateData}
                onStart={handleStartOP}
                onBack={handleBackToDashboard}
                layoutInput={layoutInput}
                setLayoutInput={setLayoutInput}
                handleAddLayout={handleAddLayout}
                handleRemoveLayout={handleRemoveLayout}
                handleRemoveLocation={handleRemoveLocation}
                opInput={opInput}
                setOpInput={setOpInput}
                handleAddOP={handleAddOP}
                handleRemoveOP={handleRemoveOP}
                operators={operators}
                printLocationsList={printLocations}
                machines={machines}
              />
            )}
            {activeSession.status === 'RUNNING' && (
              <RunningStep
                machine={selectedMachine}
                data={activeSession.data}
                execution={activeSession.execution}
                onStartRound={handleStartRound}
                onPause={() => setShowPauseModal(true)}
                onResume={handleResume}
                onFinishRound={handleOpenFinishRoundModal}
                onUndoLastRound={handleUndoLastRound}
                onFinishOP={handleGoToFinishOP}
                onEditOP={handleEditOP}
                onCancelProduction={handleCancelProduction}
                frozenTime={frozenTime}
              />
            )}
            {activeSession.status === 'POST_INPUT' && (
              <PostInputStep
                data={activeSession.data}
                rounds={activeSession.execution.rounds}
                qtyProducedInput={qtyProducedInput}
                setQtyProducedInput={setQtyProducedInput}
                onSave={handleSaveFinish}
                onBack={() => updateSession({ status: 'RUNNING' })}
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
          />
        )}
      </div>

      {/* Modais */}
      {showPauseModal && (
        <div className="fixed inset-0 bg-gray-900/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-[2rem] p-6 max-w-md w-full animate-in zoom-in duration-200 shadow-2xl border border-gray-200 dark:border-slate-700">
            <h3 className="text-2xl font-black text-gray-800 dark:text-white mb-6 flex items-center gap-2"><PauseCircle className="text-amber-500" /> Motivo da Pausa</h3>
            <div className="mb-4"><Input label="Observação (Opcional)" value={pauseObservation} onChange={e => setPauseObservation(e.target.value)} placeholder="Detalhes..." /></div>
            <div className="grid grid-cols-2 gap-3 mb-6">{pauseReasons.map(r => (<button key={r.id} onClick={() => handlePause(r.name)} className="p-3 border-2 border-slate-100 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all">{r.name}</button>))}</div>
            <Button onClick={() => setShowPauseModal(false)} variant="outline" fullWidth className="rounded-xl h-12">Cancelar</Button>
          </div>
        </div>
      )}

      {showFinishRoundModal && (
        <div className="fixed inset-0 bg-gray-900/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-[2rem] p-8 max-w-sm w-full animate-in zoom-in duration-200 shadow-2xl border-t-[8px] border-emerald-500">
            <h3 className="text-2xl font-black text-gray-800 dark:text-white mb-2 text-center">Rodada Concluída</h3>
            <p className="text-center text-gray-400 mb-6 text-sm">Quantas peças foram estampadas?</p>
            <input type="number" inputMode="numeric" autoFocus value={roundQtyInput} onChange={e => setRoundQtyInput(e.target.value)} className="w-full text-center text-7xl font-montserrat font-black border-2 border-gray-200 dark:border-slate-600 dark:bg-slate-100 dark:text-white rounded-2xl py-4 mb-6 focus:border-emerald-500 outline-none tabular-nums" />
            <div className="grid grid-cols-2 gap-3">
              <Button onClick={() => { setShowFinishRoundModal(false); setFrozenTime(null); }} variant="outline" className="h-14 rounded-xl font-bold">Cancelar</Button>
              <Button onClick={handleFinishRound} className="h-14 rounded-xl font-black bg-emerald-500 hover:bg-emerald-600 text-white">SALVAR</Button>
            </div>
          </div>
        </div>
      )}

      {/* Modais Globais */}
      <AlertModal
        isOpen={alertState.isOpen}
        title={alertState.title}
        message={alertState.message}
        onClose={closeAlert}
      />

      <ConfirmModal
        isOpen={confirmationState.isOpen}
        title={confirmationState.title}
        message={confirmationState.message}
        onConfirm={() => {
          confirmationState.onConfirm();
          closeConfirmation();
        }}
        onCancel={closeConfirmation}
      />
    </LayoutShell>
  );
};
