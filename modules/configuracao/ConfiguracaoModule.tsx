import React, { useState } from 'react';
import { ArrowLeft, Users, Clock, Package, MapPin, Monitor, Ruler, Tags, Palette } from 'lucide-react';
import { Button } from '../../components/Button';
import { OperatorsTab } from './tabs/OperatorsTab';
import { PauseReasonsTab } from './tabs/PauseReasonsTab';
import { ProductsTab } from './tabs/ProductsTab';
import { PrintLocationsTab } from './tabs/PrintLocationsTab';
import { MachinesTab } from './tabs/MachinesTab';
import { SizesTab } from './tabs/SizesTab';
import { ApplicationsTab } from './tabs/ApplicationsTab';
import { ColorsTab } from './tabs/ColorsTab';

interface ConfiguracaoModuleProps {
  onBack: () => void;
}

type Tab = 'OPERATORS' | 'PAUSE_REASONS' | 'PRODUCTS' | 'PRINT_LOCATIONS' | 'MACHINES' | 'SIZES' | 'APPLICATIONS' | 'COLORS';

export const ConfiguracaoModule: React.FC<ConfiguracaoModuleProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<Tab>('OPERATORS');

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 dark:bg-slate-50 text-slate-900 dark:text-white dark:text-slate-100 font-sans">
      {/* Header */}
      <header className="bg-white dark:bg-slate-950 dark:bg-slate-100 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={onBack} className="p-2 border-none hover:bg-slate-100 dark:hover:bg-slate-900 dark:hover:bg-slate-200">
              <ArrowLeft className="h-6 w-6" />
            </Button>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Configurações</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar Navigation */}
          <nav className="w-full md:w-64 flex-shrink-0 space-y-2">
            <button
              onClick={() => setActiveTab('OPERATORS')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'OPERATORS'
                ? 'bg-brand-500 text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 dark:hover:bg-slate-200'
                }`}
            >
              <Users size={20} />
              Operadores
            </button>
            <button
              onClick={() => setActiveTab('PAUSE_REASONS')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'PAUSE_REASONS'
                ? 'bg-brand-500 text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 dark:hover:bg-slate-200'
                }`}
            >
              <Clock size={20} />
              Motivos de Pausa
            </button>
            <button
              onClick={() => setActiveTab('PRODUCTS')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'PRODUCTS'
                ? 'bg-brand-500 text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 dark:hover:bg-slate-200'
                }`}
            >
              <Package size={20} />
              Produtos
            </button>
            <button
              onClick={() => setActiveTab('PRINT_LOCATIONS')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'PRINT_LOCATIONS'
                ? 'bg-brand-500 text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 dark:hover:bg-slate-200'
                }`}
            >
              <MapPin size={20} />
              Locais de Estampa
            </button>
            <button
              onClick={() => setActiveTab('MACHINES')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'MACHINES'
                ? 'bg-brand-500 text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 dark:hover:bg-slate-200'
                }`}
            >
              <Monitor size={20} />
              Estações/Máquinas
            </button>
            <button
              onClick={() => setActiveTab('SIZES')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'SIZES'
                ? 'bg-brand-500 text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 dark:hover:bg-slate-200'
                }`}
            >
              <Ruler size={20} />
              Grades/Tamanhos
            </button>
            <button
              onClick={() => setActiveTab('APPLICATIONS')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'APPLICATIONS'
                ? 'bg-brand-500 text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 dark:hover:bg-slate-200'
                }`}
            >
              <Tags size={20} />
              Aplicações/Acabamentos
            </button>
            <button
              onClick={() => setActiveTab('COLORS')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'COLORS'
                ? 'bg-brand-500 text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 dark:hover:bg-slate-200'
                }`}
            >
              <Palette size={20} />
              Cores de Tecido
            </button>
          </nav>

          {/* Content Area */}
          <div className="flex-1 bg-white dark:bg-slate-950 dark:bg-slate-100 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm min-h-[500px]">
            {activeTab === 'OPERATORS' && <OperatorsTab />}
            {activeTab === 'PAUSE_REASONS' && <PauseReasonsTab />}
            {activeTab === 'PRODUCTS' && <ProductsTab />}
            {activeTab === 'PRINT_LOCATIONS' && <PrintLocationsTab />}
            {activeTab === 'MACHINES' && <MachinesTab />}
            {activeTab === 'SIZES' && <SizesTab />}
            {activeTab === 'APPLICATIONS' && <ApplicationsTab />}
            {activeTab === 'COLORS' && <ColorsTab />}
          </div>
        </div>
      </main>
    </div>
  );
};
