import React, { useState, useEffect } from "react";
import { LayoutShell, SidebarItem } from "../../components/LayoutShell";
import { DashboardStep } from "./components/DashboardStep";
import { RiscoStep } from "./components/RiscoStep";
import { EnfestoStep } from "./components/EnfestoStep";
import { CorteStep } from "./components/CorteStep";
import { SimpleCutStep } from "./components/SimpleCutStep";
import { DemandSetupStep } from "./components/DemandSetupStep";
import { ExecutionHubStep } from "./components/ExecutionHubStep";
import { HistoryView } from "./components/HistoryView";
import { CorteFinishedRecord } from "../../types";
import {
  getConfig,
  getProducts,
  getSizes,
  Operator,
  Product,
  MachineInfo,
  SizeGrid,
} from "../../services/configService";
import { AlertModal } from "../../components/AlertModal";
import { ConfirmModal } from "../../components/ConfirmModal";
import { useCorteState } from "./hooks/useCorteState";
import { useCorteStateMachine } from "./hooks/useCorteStateMachine";
import { useCorteHistory } from "./hooks/useCorteHistory";

export const CorteModule: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [currentView, setCurrentView] = useState<
    "DASHBOARD" | "MACHINE" | "HISTORY"
  >("DASHBOARD");
  const [activePlanoCorteId, setActivePlanoCorteId] = useState<string | null>(
    null,
  );
  const [operators, setOperators] = useState<Operator[]>([]);
  const [pauseReasons, setPauseReasons] = useState<
    import("../../services/configService").PauseReasonConfig[]
  >([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [machines, setMachines] = useState<MachineInfo[]>([]);
  const [sizesData, setSizesData] = useState<SizeGrid[]>([]);
  const [fabricColorCategories, setFabricColorCategories] = useState<
    import("../../services/configService").FabricColorCategory[]
  >([]);
  const [fabricColors, setFabricColors] = useState<
    import("../../services/configService").FabricColor[]
  >([]);
  const [fabricColorVariations, setFabricColorVariations] = useState<
    import("../../services/configService").FabricColorVariation[]
  >([]);

  const {
    planosCorte,
    setPlanosCorte,
    sessions,
    setSessions,
    history,
    setHistory,
    replenishmentRequests,
    setReplenishmentRequests,
  } = useCorteState();

  const [activeExecucaoStatus, setActiveExecucaoStatus] =
    useState<string>("IDLE");
  const [frozenTime, setFrozenTime] = useState<number | null>(null);
  const [filterText, setFilterText] = useState("");
  const [filterDate, setFilterDate] = useState("");

  // Modal state
  const [alertModal, setAlertModal] = useState<{
    title: string;
    message: string;
  } | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  // New Custom Hooks for logic separation
  const stateMachine = useCorteStateMachine(
    planosCorte,
    setPlanosCorte,
    sessions,
    setSessions,
    history,
    setHistory,
    replenishmentRequests,
    setReplenishmentRequests,
  );
  const historyManager = useCorteHistory(history, setHistory, setAlertModal);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const config = await getConfig();
        setOperators(
          config.operators.filter((op) => !op.sector || op.sector === "CORTE"),
        );
        setPauseReasons(config.pauseReasons);
        setMachines(config.machines.filter((m) => m.sector === "CORTE"));

        const productsData = await getProducts();
        setProducts(productsData);

        const sizesResponse = await getSizes();
        setSizesData(sizesResponse);
        setFabricColorCategories(config.fabricColorCategories || []);
        setFabricColors(config.fabricColors || []);
        setFabricColorVariations(config.fabricColorVariations || []);
      } catch (error) {
        console.error("Failed to load config", error);
      }
    };
    loadConfig();
  }, []);

  const handleSelectMachine = (id: string) => {
    if (id === "NEW_EXECUTION") {
      setActivePlanoCorteId("NEW_EXECUTION");
      setCurrentView("MACHINE");
      return;
    }

    setActivePlanoCorteId(id);
    setCurrentView("MACHINE");
  };

  const activeSession = activePlanoCorteId
    ? sessions[activePlanoCorteId]
    : null;
  const activeExecucao = activeSession?.execucoes.find(
    (o) => o.id === activeSession.activeExecucaoId,
  );

  // --- RENDER ---
  const sidebarItems: SidebarItem[] = planosCorte.map((m) => {
    const session = sessions[m.id];
    let status: SidebarItem["status"] = "IDLE";
    if (session) {
      const exec = session.execucoes?.find(
        (o) => o.id === session.activeExecucaoId,
      );
      if (session.status === "RISCO") status = "SETUP";
      else if (session.status === "ENFESTO")
        status = exec?.enfesto?.isPaused ? "PAUSED" : "RUNNING";
      else if (session.status === "CORTE")
        status = exec?.corte?.isPaused ? "PAUSED" : "RUNNING";
      else if (session.status === "SIMPLE_CUT")
        status = exec?.simpleCut?.isPaused ? "PAUSED" : "RUNNING";
    }
    return {
      id: m.id,
      label: m.label,
      status,
      isActive: activePlanoCorteId === m.id,
      onClick: () => handleSelectMachine(m.id),
    };
  });

  const filteredHistory = history.filter((r) => {
    const matchText =
      filterText === "" ||
      (r.opNumbers || [])
        .join(" ")
        .toLowerCase()
        .includes(filterText.toLowerCase()) ||
      r.operatorName.toLowerCase().includes(filterText.toLowerCase()) ||
      r.machine.toLowerCase().includes(filterText.toLowerCase());
    const matchDate = filterDate === "" || r.date === filterDate;
    return matchText && matchDate;
  });

  const groupedHistoryObj = filteredHistory.reduce(
    (acc, record) => {
      if (!acc[record.date]) acc[record.date] = [];
      acc[record.date].push(record);
      return acc;
    },
    {} as Record<string, CorteFinishedRecord[]>,
  );

  const groupedHistory = Object.entries(groupedHistoryObj).sort((a, b) =>
    b[0].localeCompare(a[0]),
  );

  const pendingRecords = history.filter((r) => !r.isSynced);

  return (
    <LayoutShell
      title="Corte"
      subtitle="Módulo de Corte"
      currentView={currentView}
      onNavigate={setCurrentView}
      onBackToHome={onBack}
      items={sidebarItems}
    >
      <div className="flex flex-col h-full relative">
        <div className="flex-1 overflow-y-auto w-full absolute inset-0 py-6 px-4 md:px-8 custom-scrollbar">
          {currentView === "DASHBOARD" && (
            <DashboardStep
              sessions={sessions}
              planosCorte={planosCorte}
              replenishmentRequests={replenishmentRequests}
              onSelectGroup={handleSelectMachine}
              onDeletePlanoCorte={(id) =>
                stateMachine.handleDeletePlanoCorte(id)
              }
              onStartReplenishment={(req) => {
                const id = stateMachine.handleStartReplenishment(req);
                setActivePlanoCorteId(id);
                setCurrentView("MACHINE");
              }}
            />
          )}

          {currentView === "HISTORY" && (
            <HistoryView
              groupedHistory={groupedHistory}
              filterText={filterText}
              filterDate={filterDate}
              setFilterText={setFilterText}
              setFilterDate={setFilterDate}
              isSyncing={historyManager.isSyncing}
              isBulkSyncing={historyManager.isBulkSyncing}
              isFetching={historyManager.isFetching}
              pendingRecords={pendingRecords}
              history={history}
              handleResend={historyManager.handleResend}
              handleSyncAllPending={historyManager.handleSyncAllPending}
              handleFetchRemoteHistory={historyManager.handleFetchRemoteHistory}
              handleForceSync={historyManager.handleForceSync}
              onClearHistory={historyManager.handleClearHistory}
            />
          )}

          {currentView === "MACHINE" && activePlanoCorteId && (
            <>
              {activePlanoCorteId === "NEW_EXECUTION" && (
                <DemandSetupStep
                  operators={operators}
                  products={products}
                  onStart={(data) => {
                    const id = stateMachine.handleStartPlanoCorte(data);
                    setActivePlanoCorteId(id);
                  }}
                  onCancel={() => {
                    setActivePlanoCorteId(null);
                    setCurrentView("DASHBOARD");
                  }}
                />
              )}

              {activeSession?.status === "IDLE" &&
                activePlanoCorteId !== "NEW_EXECUTION" && (
                  <ExecutionHubStep
                    planoCorteId={activePlanoCorteId}
                    sessionData={activeSession.data}
                    executionStatus={activeSession.executionStatus}
                    execucoes={activeSession.execucoes}
                    history={history}
                    onStartStandard={() =>
                      stateMachine.handleHubStartStandard(activePlanoCorteId)
                    }
                    onStartSimple={() =>
                      stateMachine.handleHubStartSimple(activePlanoCorteId)
                    }
                    onResumeExecucao={(execId) =>
                      stateMachine.handleResumeExecucao(
                        activePlanoCorteId,
                        execId,
                      )
                    }
                    onCloneExecucao={(execId) =>
                      stateMachine.handleClonePlannedExecucao(
                        activePlanoCorteId,
                        execId,
                      )
                    }
                    onFinishPlanoCorte={() =>
                      stateMachine.handleFinishPlanoCorte(activePlanoCorteId)
                    }
                    onBack={() => {
                      setActivePlanoCorteId(null);
                      setCurrentView("DASHBOARD");
                    }}
                  />
                )}

              {activeSession?.status === "SIMPLE_CUT" &&
                activeExecucao?.simpleCut && (
                  <SimpleCutStep
                    machineId={activePlanoCorteId}
                    sessionData={activeExecucao.data}
                    execution={activeExecucao.simpleCut}
                    productsList={products}
                    pauseReasons={pauseReasons}
                    onStart={(part, qty) =>
                      stateMachine.handleStartSimpleCut(
                        activePlanoCorteId,
                        part,
                        qty,
                      )
                    }
                    onPause={(r, s) =>
                      stateMachine.handlePauseSimpleCut(
                        activePlanoCorteId,
                        r,
                        s,
                      )
                    }
                    onResume={() =>
                      stateMachine.handleResumeSimpleCut(activePlanoCorteId)
                    }
                    onCancel={() =>
                      stateMachine.handleCancelProduction(activePlanoCorteId)
                    }
                    onFinish={(qty) =>
                      stateMachine.handleFinishSimpleCut(
                        activePlanoCorteId,
                        qty,
                        activeExecucao.replenishmentId
                      )
                    }
                    frozenTime={frozenTime}
                    setFrozenTime={setFrozenTime}
                  />
                )}

              {activeSession?.status === "RISCO" &&
                activePlanoCorteId !== "NEW_EXECUTION" && (
                  <RiscoStep
                    machineId={activePlanoCorteId}
                    sessionData={activeExecucao?.data || activeSession.data}
                    isStarted={
                      activeExecucao?.status === "RISCO" ||
                      activeExecucao?.status === "ENFESTO" ||
                      activeExecucao?.status === "CORTE"
                    }
                    operators={operators}
                    productsList={products}
                    sizesData={sizesData}
                    fabricColors={fabricColors}
                    fabricColorCategories={fabricColorCategories}
                    fabricColorVariations={fabricColorVariations}
                    onStart={(d) =>
                      stateMachine.handleStartRisco(activePlanoCorteId, d)
                    }
                    onFinish={(d) =>
                      stateMachine.handleFinishRisco(activePlanoCorteId, d)
                    }
                    onSave={(d) =>
                      stateMachine.handleSaveRiscoConfig(activePlanoCorteId, d)
                    }
                    onCancel={() =>
                      stateMachine.handleCancelProduction(activePlanoCorteId)
                    }
                  />
                )}

              {activeSession?.status === "ENFESTO" &&
                activeExecucao?.enfesto && (
                  <EnfestoStep
                    machineId={activePlanoCorteId}
                    sessionData={activeExecucao.data}
                    execution={activeExecucao.enfesto}
                    operators={operators}
                    pauseReasons={pauseReasons}
                    onStart={(ops) =>
                      stateMachine.handleStartEnfesto(activePlanoCorteId, ops)
                    }
                    onPause={(r, s) =>
                      stateMachine.handlePauseEnfesto(activePlanoCorteId, r, s)
                    }
                    onResume={() =>
                      stateMachine.handleResumeEnfesto(activePlanoCorteId)
                    }
                    onCancel={() =>
                      stateMachine.handleCancelEnfesto(activePlanoCorteId)
                    }
                    onReturnToHub={() =>
                      stateMachine.handleReturnToHub(activePlanoCorteId)
                    }
                    onEditRisco={() =>
                      stateMachine.handleEditRisco(activePlanoCorteId)
                    }
                    frozenTime={frozenTime}
                    setFrozenTime={setFrozenTime}
                    onFinish={(layers) =>
                      stateMachine.handleFinishEnfesto(
                        activePlanoCorteId,
                        layers,
                      )
                    }
                  />
                )}

              {activeSession?.status === "CORTE" &&
                activeExecucao?.corte &&
                activeExecucao?.enfesto && (
                  <CorteStep
                    machineId={activePlanoCorteId}
                    sessionData={activeExecucao.data}
                    execution={activeExecucao.corte}
                    enfestoExecution={activeExecucao.enfesto}
                    operators={operators}
                    pauseReasons={pauseReasons}
                    onStart={(ops) =>
                      stateMachine.handleStartCorte(activePlanoCorteId, ops)
                    }
                    onPause={(r, s) =>
                      stateMachine.handlePauseCorte(activePlanoCorteId, r, s)
                    }
                    onResume={() =>
                      stateMachine.handleResumeCorte(activePlanoCorteId)
                    }
                    onCancel={() =>
                      stateMachine.handleCancelCorte(activePlanoCorteId)
                    }
                    onReturnToHub={() =>
                      stateMachine.handleReturnToHub(activePlanoCorteId)
                    }
                    frozenTime={frozenTime}
                    setFrozenTime={setFrozenTime}
                    onFinish={(pcd, restart) =>
                      stateMachine.handleFinishCorte(
                        activePlanoCorteId,
                        pcd,
                        restart,
                      )
                    }
                  />
                )}
            </>
          )}

          <ConfirmModal
            isOpen={!!confirmModal}
            title={confirmModal?.title || ""}
            message={confirmModal?.message || ""}
            onConfirm={confirmModal?.onConfirm || (() => {})}
            onCancel={() => setConfirmModal(null)}
          />

          <AlertModal
            isOpen={!!alertModal}
            title={alertModal?.title || ""}
            message={alertModal?.message || ""}
            onClose={() => setAlertModal(null)}
          />
        </div>
      </div>
    </LayoutShell>
  );
};
