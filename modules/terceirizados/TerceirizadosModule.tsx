import React from 'react';
import { LayoutShell } from '../../components/LayoutShell';
import { Truck } from 'lucide-react';

interface TerceirizadosModuleProps {
  onBack: () => void;
}

export const TerceirizadosModule: React.FC<TerceirizadosModuleProps> = ({ onBack }) => {
  return (
    <LayoutShell
      title="Terceirizados"
      onBackToHome={onBack}
      items={[{ id: 'terceirizados_dashboard', label: 'Terceirizados', isActive: true, onClick: () => {} }]}
      currentView="DASHBOARD"
      onNavigate={() => {}}
    >
      <div className="flex h-full items-center justify-center p-8 text-slate-500">
        Módulo de Terceirizados em construção...
      </div>
    </LayoutShell>
  );
};
