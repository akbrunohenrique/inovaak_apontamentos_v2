import React from 'react';
import { LayoutShell } from '../../components/LayoutShell';
import { PackageCheck } from 'lucide-react';

interface EmbalagemModuleProps {
  onBack: () => void;
}

export const EmbalagemModule: React.FC<EmbalagemModuleProps> = ({ onBack }) => {
  return (
    <LayoutShell
      title="Embalagem"
      onBackToHome={onBack}
      items={[{ id: 'embalagem_dashboard', label: 'Embalagem', isActive: true, onClick: () => {} }]}
      currentView="DASHBOARD"
      onNavigate={() => {}}
    >
      <div className="flex h-full items-center justify-center p-8 text-slate-500">
        Módulo de Embalagem em construção...
      </div>
    </LayoutShell>
  );
};
