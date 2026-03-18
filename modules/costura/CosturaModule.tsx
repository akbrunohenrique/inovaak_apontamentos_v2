import React from 'react';
import { LayoutShell } from '../../components/LayoutShell';
import { Scissors } from 'lucide-react';

interface CosturaModuleProps {
  onBack: () => void;
}

export const CosturaModule: React.FC<CosturaModuleProps> = ({ onBack }) => {
  return (
    <LayoutShell
      title="Costura"
      onBackToHome={onBack}
      items={[{ id: 'costura_dashboard', label: 'Costura', isActive: true, onClick: () => {} }]}
      currentView="DASHBOARD"
      onNavigate={() => {}}
    >
      <div className="flex h-full items-center justify-center p-8 text-slate-500">
        Módulo de Costura em construção...
      </div>
    </LayoutShell>
  );
};
