import React from 'react';
import { LayoutShell } from '../../components/LayoutShell';
import { ShieldCheck } from 'lucide-react';

interface QualidadeModuleProps {
  onBack: () => void;
}

export const QualidadeModule: React.FC<QualidadeModuleProps> = ({ onBack }) => {
  return (
    <LayoutShell
      title="Qualidade"
      onBackToHome={onBack}
      items={[{ id: 'qualidade_dashboard', label: 'Qualidade', isActive: true, onClick: () => {} }]}
      currentView="DASHBOARD"
      onNavigate={() => {}}
    >
      <div className="flex h-full items-center justify-center p-8 text-slate-500">
        Módulo de Qualidade em construção...
      </div>
    </LayoutShell>
  );
};
