import React, { useState } from 'react';
import { LayoutDashboard, ShoppingBag, Activity, History, ArrowLeft, Settings } from 'lucide-react';
import { OrderManagementTab } from './tabs/OrderManagementTab';
import { ProductionTrackingTab } from './tabs/ProductionTrackingTab';
import { ConfiguracaoModule } from '../configuracao/ConfiguracaoModule';

interface GerencialModuleProps {
  onBack: () => void;
}

type Tab = 'ORDERS' | 'TRACKING' | 'HISTORY' | 'CONFIG';

export const GerencialModule: React.FC<GerencialModuleProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<Tab>('ORDERS');

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-montserrat transition-colors">
      {/* Header Interativo */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors group"
            >
              <ArrowLeft className="h-6 w-6 text-brand-500 group-hover:-translate-x-1 transition-transform" />
            </button>
            <div className="flex items-center gap-3">
              <div className="bg-brand-500 p-2 rounded-xl shadow-lg shadow-brand-500/20">
                <LayoutDashboard className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-xl font-black uppercase tracking-tight">Gestão Gerencial <span className="text-brand-500">PCP</span></h1>
            </div>
          </div>

          <nav className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl overflow-x-auto no-scrollbar max-w-[50%] sm:max-w-none">
            <button
              onClick={() => setActiveTab('ORDERS')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black transition-all shrink-0 ${
                activeTab === 'ORDERS' 
                  ? 'bg-white dark:bg-slate-700 text-brand-500 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <ShoppingBag size={14} />
              PEDIDOS
            </button>
            <button
              onClick={() => setActiveTab('TRACKING')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black transition-all shrink-0 ${
                activeTab === 'TRACKING' 
                  ? 'bg-white dark:bg-slate-700 text-brand-500 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Activity size={14} />
              ANDON
            </button>
            <button
              onClick={() => setActiveTab('HISTORY')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black transition-all shrink-0 ${
                activeTab === 'HISTORY' 
                  ? 'bg-white dark:bg-slate-700 text-brand-500 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <History size={14} />
              HISTÓRICO
            </button>
            <button
              onClick={() => setActiveTab('CONFIG')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black transition-all shrink-0 ${
                activeTab === 'CONFIG' 
                  ? 'bg-white dark:bg-slate-700 text-brand-500 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Settings size={14} />
              CONFIG
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
        {activeTab === 'ORDERS' && <OrderManagementTab />}
        {activeTab === 'TRACKING' && <ProductionTrackingTab />}
        {activeTab === 'CONFIG' && (
           <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-2 sm:p-6">
              <ConfiguracaoModule onBack={() => setActiveTab('ORDERS')} />
           </div>
        )}
        {activeTab === 'HISTORY' && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <History size={64} className="mb-4 opacity-20" />
            <p className="font-bold uppercase tracking-widest text-sm text-center">Histórico em desenvolvimento...</p>
          </div>
        )}
      </main>
    </div>
  );
};
