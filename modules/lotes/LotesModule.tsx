import React, { useState } from 'react';
import { LayoutShell } from '../../components/LayoutShell';
import { useLotesState } from './hooks/useLotesState';
import { CorteFinishedRecord } from '../../types';
import { LotesDashboard } from './components/LotesDashboard';
import { LotePreparationStep } from './components/LotePreparationStep';
import { Package, Home } from 'lucide-react';

interface LotesModuleProps {
  onBack: () => void;
  user: { name: string; role: string };
}

type ViewState = 'DASHBOARD' | 'PREPARATION';

export const LotesModule: React.FC<LotesModuleProps> = ({ onBack, user }) => {
  const { lotes, pendingOPs, cortePlanos, corteSessions, replenishmentRequests, isLoading, error, createLote, updateLoteStatus, createReplenishmentRequest, refreshData } = useLotesState();
  
  const [currentView, setCurrentView] = useState<ViewState>('DASHBOARD');
  const [selectedOP, setSelectedOP] = useState<CorteFinishedRecord | null>(null);

  const handleStartPreparation = (opRecord: CorteFinishedRecord) => {
    setSelectedOP(opRecord);
    setCurrentView('PREPARATION');
  };

  const handleReturnToDashboard = () => {
    setSelectedOP(null);
    setCurrentView('DASHBOARD');
    refreshData();
  };

  const sidebarItems = [
    {
      id: 'hub_lotes',
      icon: Package,
      label: 'Hub de Lotes',
      isActive: true,
      onClick: handleReturnToDashboard
    }
  ];

  if (isLoading && currentView === 'DASHBOARD') {
     return (
        <LayoutShell 
            title="Lotes" 
            onBackToHome={onBack}
            items={sidebarItems}
            currentView="DASHBOARD"
            onNavigate={(id) => {}}
        >
            <div className="flex h-full items-center justify-center p-8 text-slate-500">
                Carregando dados...
            </div>
        </LayoutShell>
     );
  }

  if (error) {
      return (
          <LayoutShell 
            title="Lotes (Erro)" 
            onBackToHome={onBack}
            items={sidebarItems}
            currentView="DASHBOARD"
            onNavigate={(id) => {}}
        >
            <div className="flex h-full items-center justify-center p-8 text-red-500 font-bold bg-red-50">
                {error}
            </div>
        </LayoutShell>
      )
  }

  return (
    <LayoutShell
      title="Lotes"
      onBackToHome={onBack}
      items={sidebarItems}
      currentView="DASHBOARD"
      onNavigate={(id) => {}}
    >
      <div className="p-4 md:p-8 h-full overflow-y-auto w-full bg-slate-50/50 dark:bg-slate-900/50">
        {currentView === 'DASHBOARD' && (
          <LotesDashboard 
            pendingOPs={pendingOPs}
            lotes={lotes}
            cortePlanos={cortePlanos}
            corteSessions={corteSessions}
            onSelectOP={handleStartPreparation}
            onRefresh={refreshData}
          />
        )}

        {currentView === 'PREPARATION' && selectedOP && (
          <LotePreparationStep 
            opRecord={selectedOP}
            operatorName={user.name}
            onSave={async (opNumbers: string[], atados: Array<any>) => {
                await createLote(opNumbers, atados, user.name, selectedOP.id);
                handleReturnToDashboard();
            }}
            onCreateReplenishment={createReplenishmentRequest}
            onCancel={handleReturnToDashboard}
          />
        )}
      </div>
    </LayoutShell>
  );
};
