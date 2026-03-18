import React, { useState, useEffect } from 'react';
import { Layers, ClipboardList, ChevronRight, Wifi, WifiOff, Scissors, Settings, Moon, Sun, Package, PackageCheck, ShieldCheck, Truck, LayoutDashboard } from 'lucide-react';
import { AcabamentoModule } from './modules/acabamento/AcabamentoModule';
import { SerigrafiaModule } from './modules/serigrafia/SerigrafiaModule';
import { CorteModule } from './modules/corte/CorteModule';
import { LotesModule } from './modules/lotes/LotesModule';
import { CosturaModule } from './modules/costura/CosturaModule';
import { QualidadeModule } from './modules/qualidade/QualidadeModule';
import { EmbalagemModule } from './modules/embalagem/EmbalagemModule';
import { TerceirizadosModule } from './modules/terceirizados/TerceirizadosModule';
import { GerencialModule } from './modules/gerencial/GerencialModule';

type Module = 'HOME' | 'ACABAMENTO' | 'SERIGRAFIA' | 'CORTE' | 'LOTES' | 'COSTURA' | 'QUALIDADE' | 'EMBALAGEM' | 'TERCEIRIZADOS' | 'GERENCIAL';

/**
 * Componente Principal (App)
 * Gerencia o roteamento entre módulos.
 * Tema fixado em DARK (Industrial).
 */
const App: React.FC = () => {
  const [currentModule, setCurrentModule] = useState<Module>('HOME');
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('theme') as 'light' | 'dark') || 'light';
  });

  // Aplica o tema
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Effect: Monitor de Conectividade (Online/Offline)
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Renderizador: Tela Inicial (Menu de Seleção de Módulo)
  const renderHome = () => (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 animate-in fade-in slide-in-from-bottom-4 duration-300 ease-out">

      <div className="absolute top-4 right-4 flex gap-2">
        <button
          onClick={toggleTheme}
          className="p-3 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
          title="Alternar Tema"
        >
          {theme === 'light' ? <Moon size={24} /> : <Sun size={24} />}
        </button>
      </div>

      <div className="max-w-6xl w-full space-y-8 relative z-10">
        <div className="text-center flex flex-col items-center">
          <div className="relative mb-8">
            <div className="absolute -inset-1 bg-brand-500 rounded-full opacity-20 blur-xl"></div>
            <div className="bg-slate-100 dark:bg-slate-900 p-8 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 relative transition-colors">
              <img
                src={theme === 'light' ? "https://i.imgur.com/zmXOY4Q.png" : "https://i.imgur.com/2txwv6a.png"}
                alt="Art Kamizetas"
                className="h-auto w-48 md:w-56 object-contain"
              />
            </div>
          </div>
          <p className="text-4xl md:text-5xl font-black font-montserrat text-slate-800 dark:text-white tracking-tight">Apontamento de Produção</p>
        </div>

        {/* Banner de Status de Conexão (Só aparece se offline) */}
        {!isOnline && (
          <div className="bg-red-900/30 border-l-4 border-red-500 text-red-200 p-4 rounded-r shadow-sm flex items-center gap-3 animate-pulse">
            <WifiOff className="h-5 w-5" />
            <div className="text-sm font-bold">
              <p>SISTEMA OFFLINE</p>
              <p className="text-xs font-normal opacity-80">Modo de contingência ativado. Dados locais.</p>
            </div>
          </div>
        )}

        {/* Menu de Módulos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          <button
            onClick={() => setCurrentModule('GERENCIAL')}
            className="group relative bg-slate-100 dark:bg-slate-900 p-5 rounded-3xl shadow-lg border border-brand-500/50 hover:shadow-brand-200/20 hover:shadow-2xl transition-all duration-300 text-left flex items-center justify-between overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-slate-200 dark:to-slate-800/50 dark:to-slate-800/50 opacity-100" />

            <div className="flex items-center gap-4 relative z-10 w-full">
              <div className="bg-brand-500 p-3 lg:p-4 rounded-2xl shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-transform duration-300 group-hover:scale-105 shrink-0">
                <LayoutDashboard className="h-6 w-6 lg:h-8 lg:w-8 text-slate-900 dark:text-white" />
              </div>
              <div className="flex-1 min-w-0 pr-2">
                <h3 className="text-xl lg:text-2xl font-black text-brand-500 uppercase tracking-tight truncate">Gerencial</h3>
                <p className="text-[10px] lg:text-xs text-slate-500 dark:text-slate-400 font-bold mt-1 uppercase tracking-wider leading-tight">PCP & Planejamento</p>
              </div>
            </div>
            <ChevronRight className="h-6 w-6 text-brand-500 transition-transform group-hover:translate-x-1 relative z-10 shrink-0 hidden sm:block" />
          </button>
          <button
            onClick={() => setCurrentModule('CORTE')}
            className="group relative bg-slate-100 dark:bg-slate-900 p-5 rounded-3xl shadow-lg border border-brand-500/50 hover:shadow-brand-200/20 hover:shadow-2xl transition-all duration-300 text-left flex items-center justify-between overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-slate-200 dark:to-slate-800/50 dark:to-slate-800/50 opacity-100" />

            <div className="flex items-center gap-4 relative z-10 w-full">
              <div className="bg-brand-500 p-3 lg:p-4 rounded-2xl shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-transform duration-300 group-hover:scale-105 shrink-0">
                <Scissors className="h-6 w-6 lg:h-8 lg:w-8 text-slate-900 dark:text-white" />
              </div>
              <div className="flex-1 min-w-0 pr-2">
                <h3 className="text-xl lg:text-2xl font-black text-brand-500 uppercase tracking-tight truncate">Corte</h3>
                <p className="text-[10px] lg:text-xs text-slate-500 dark:text-slate-400 font-bold mt-1 uppercase tracking-wider leading-tight">Risco, Enfesto, Corte</p>
              </div>
            </div>
            <ChevronRight className="h-6 w-6 text-brand-500 transition-transform group-hover:translate-x-1 relative z-10 shrink-0 hidden sm:block" />
          </button>

          <button
            onClick={() => setCurrentModule('SERIGRAFIA')}
            className="group relative bg-slate-100 dark:bg-slate-900 p-5 rounded-3xl shadow-lg border border-brand-500/50 hover:shadow-brand-200/20 hover:shadow-2xl transition-all duration-300 text-left flex items-center justify-between overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-slate-200 dark:to-slate-800/50 dark:to-slate-800/50 opacity-100" />

            <div className="flex items-center gap-4 relative z-10 w-full">
              <div className="bg-brand-500 p-3 lg:p-4 rounded-2xl shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-transform duration-300 group-hover:scale-105 shrink-0">
                <Layers className="h-6 w-6 lg:h-8 lg:w-8 text-slate-900 dark:text-white" />
              </div>
              <div className="flex-1 min-w-0 pr-2">
                <h3 className="text-xl lg:text-2xl font-black text-brand-500 uppercase tracking-tight truncate">Serigrafia</h3>
                <p className="text-[10px] lg:text-xs text-slate-500 dark:text-slate-400 font-bold mt-1 uppercase tracking-wider leading-tight">Mesas e Carrosséis</p>
              </div>
            </div>
            <ChevronRight className="h-6 w-6 text-brand-500 transition-transform group-hover:translate-x-1 relative z-10 shrink-0 hidden sm:block" />
          </button>

          <button
            onClick={() => setCurrentModule('ACABAMENTO')}
            className="group relative bg-slate-100 dark:bg-slate-900 p-5 rounded-3xl shadow-lg border border-brand-500/50 hover:shadow-brand-200/20 hover:shadow-2xl transition-all duration-300 text-left flex items-center justify-between overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-slate-200 dark:to-slate-800/50 dark:to-slate-800/50 opacity-100" />

            <div className="flex items-center gap-4 relative z-10 w-full">
              <div className="bg-brand-500 p-3 lg:p-4 rounded-2xl shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-transform duration-300 group-hover:scale-105 shrink-0">
                <ClipboardList className="h-6 w-6 lg:h-8 lg:w-8 text-slate-900 dark:text-white" />
              </div>
              <div className="flex-1 min-w-0 pr-2">
                <h3 className="text-xl lg:text-2xl font-black text-brand-500 uppercase tracking-tight truncate">Acabamento</h3>
                <p className="text-[10px] lg:text-xs text-slate-500 dark:text-slate-400 font-bold mt-1 uppercase tracking-wider leading-tight">Etiqueta, TAG, DTF</p>
              </div>
            </div>
            <ChevronRight className="h-6 w-6 text-brand-500 transition-transform group-hover:translate-x-1 relative z-10 shrink-0 hidden sm:block" />
          </button>
          
          <button
            onClick={() => setCurrentModule('LOTES')}
            className="group relative bg-slate-100 dark:bg-slate-900 p-5 rounded-3xl shadow-lg border border-brand-500/50 hover:shadow-brand-200/20 hover:shadow-2xl transition-all duration-300 text-left flex items-center justify-between overflow-hidden"
          >
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-slate-200 dark:to-slate-800/50 dark:to-slate-800/50 opacity-100" />
             <div className="flex items-center gap-4 relative z-10 w-full">
              <div className="bg-brand-500 p-3 lg:p-4 rounded-2xl shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-transform duration-300 group-hover:scale-105 shrink-0">
                <Package className="h-6 w-6 lg:h-8 lg:w-8 text-slate-900 dark:text-white" />
              </div>
              <div className="flex-1 min-w-0 pr-2">
                <h3 className="text-xl lg:text-2xl font-black text-brand-500 uppercase tracking-tight truncate">Lotes</h3>
                <p className="text-[10px] lg:text-xs text-slate-500 dark:text-slate-400 font-bold mt-1 uppercase tracking-wider leading-tight">Supermercado & Auditoria</p>
              </div>
            </div>
            <ChevronRight className="h-6 w-6 text-brand-500 transition-transform group-hover:translate-x-1 relative z-10 shrink-0 hidden sm:block" />
          </button>

          <button
            onClick={() => setCurrentModule('COSTURA')}
            className="group relative bg-slate-100 dark:bg-slate-900 p-5 rounded-3xl shadow-lg border border-brand-500/50 hover:shadow-brand-200/20 hover:shadow-2xl transition-all duration-300 text-left flex items-center justify-between overflow-hidden"
          >
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-slate-200 dark:to-slate-800/50 dark:to-slate-800/50 opacity-100" />
             <div className="flex items-center gap-4 relative z-10 w-full">
              <div className="bg-brand-500 p-3 lg:p-4 rounded-2xl shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-transform duration-300 group-hover:scale-105 shrink-0">
                <Scissors className="h-6 w-6 lg:h-8 lg:w-8 text-slate-900 dark:text-white" />
              </div>
              <div className="flex-1 min-w-0 pr-2">
                <h3 className="text-xl lg:text-2xl font-black text-brand-500 uppercase tracking-tight truncate">Costura</h3>
                <p className="text-[10px] lg:text-xs text-slate-500 dark:text-slate-400 font-bold mt-1 uppercase tracking-wider leading-tight">Montagem das Peças</p>
              </div>
            </div>
            <ChevronRight className="h-6 w-6 text-brand-500 transition-transform group-hover:translate-x-1 relative z-10 shrink-0 hidden sm:block" />
          </button>

          <button
            onClick={() => setCurrentModule('QUALIDADE')}
            className="group relative bg-slate-100 dark:bg-slate-900 p-5 rounded-3xl shadow-lg border border-brand-500/50 hover:shadow-brand-200/20 hover:shadow-2xl transition-all duration-300 text-left flex items-center justify-between overflow-hidden"
          >
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-slate-200 dark:to-slate-800/50 dark:to-slate-800/50 opacity-100" />
             <div className="flex items-center gap-4 relative z-10 w-full">
              <div className="bg-brand-500 p-3 lg:p-4 rounded-2xl shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-transform duration-300 group-hover:scale-105 shrink-0">
                <ShieldCheck className="h-6 w-6 lg:h-8 lg:w-8 text-slate-900 dark:text-white" />
              </div>
              <div className="flex-1 min-w-0 pr-2">
                <h3 className="text-xl lg:text-2xl font-black text-brand-500 uppercase tracking-tight truncate">Qualidade</h3>
                <p className="text-[10px] lg:text-xs text-slate-500 dark:text-slate-400 font-bold mt-1 uppercase tracking-wider leading-tight">Revisão & Limpeza</p>
              </div>
            </div>
            <ChevronRight className="h-6 w-6 text-brand-500 transition-transform group-hover:translate-x-1 relative z-10 shrink-0 hidden sm:block" />
          </button>

          <button
            onClick={() => setCurrentModule('EMBALAGEM')}
            className="group relative bg-slate-100 dark:bg-slate-900 p-5 rounded-3xl shadow-lg border border-brand-500/50 hover:shadow-brand-200/20 hover:shadow-2xl transition-all duration-300 text-left flex items-center justify-between overflow-hidden"
          >
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-slate-200 dark:to-slate-800/50 dark:to-slate-800/50 opacity-100" />
             <div className="flex items-center gap-4 relative z-10 w-full">
              <div className="bg-brand-500 p-3 lg:p-4 rounded-2xl shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-transform duration-300 group-hover:scale-105 shrink-0">
                <PackageCheck className="h-6 w-6 lg:h-8 lg:w-8 text-slate-900 dark:text-white" />
              </div>
              <div className="flex-1 min-w-0 pr-2">
                <h3 className="text-xl lg:text-2xl font-black text-brand-500 uppercase tracking-tight truncate">Embalagem</h3>
                <p className="text-[10px] lg:text-xs text-slate-500 dark:text-slate-400 font-bold mt-1 uppercase tracking-wider leading-tight">Dobra & Expedição</p>
              </div>
            </div>
            <ChevronRight className="h-6 w-6 text-brand-500 transition-transform group-hover:translate-x-1 relative z-10 shrink-0 hidden sm:block" />
          </button>

          <button
            onClick={() => setCurrentModule('TERCEIRIZADOS')}
            className="group relative bg-slate-100 dark:bg-slate-900 p-5 rounded-3xl shadow-lg border border-brand-500/50 hover:shadow-brand-200/20 hover:shadow-2xl transition-all duration-300 text-left flex items-center justify-between overflow-hidden"
          >
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-slate-200 dark:to-slate-800/50 dark:to-slate-800/50 opacity-100" />
             <div className="flex items-center gap-4 relative z-10 w-full">
              <div className="bg-brand-500 p-3 lg:p-4 rounded-2xl shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-transform duration-300 group-hover:scale-105 shrink-0">
                <Truck className="h-6 w-6 lg:h-8 lg:w-8 text-slate-900 dark:text-white" />
              </div>
              <div className="flex-1 min-w-0 pr-2">
                <h3 className="text-xl lg:text-2xl font-black text-brand-500 uppercase tracking-tight truncate">Terceiros</h3>
                <p className="text-[10px] lg:text-xs text-slate-500 dark:text-slate-400 font-bold mt-1 uppercase tracking-wider leading-tight">Facção & Controle</p>
              </div>
            </div>
            <ChevronRight className="h-6 w-6 text-brand-500 transition-transform group-hover:translate-x-1 relative z-10 shrink-0 hidden sm:block" />
          </button>
        </div>

        {/* Rodapé do Menu com Indicador de Status */}
        <div className="flex justify-center mt-12">
          <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase border ${isOnline ? 'bg-emerald-900/20 text-emerald-500 border-emerald-900' : 'bg-red-900/20 text-red-500 border-red-900'}`}>
            {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {isOnline ? "CONECTADO" : "DESCONECTADO"}
          </div>
        </div>

        <p className="text-center text-[10px] text-slate-700 dark:text-slate-300 mt-4 font-mono">Art Kamizetas v1.3.2 Ind.</p>
      </div>
    </div>
  );

  return (
    <>
      {currentModule === 'HOME' && renderHome()}
      {currentModule === 'ACABAMENTO' && <AcabamentoModule onBack={() => setCurrentModule('HOME')} />}
      {currentModule === 'SERIGRAFIA' && <SerigrafiaModule onBack={() => setCurrentModule('HOME')} />}
      {currentModule === 'CORTE' && <CorteModule onBack={() => setCurrentModule('HOME')} />}
      {currentModule === 'LOTES' && <LotesModule onBack={() => setCurrentModule('HOME')} user={{ name: 'Admin', role: 'admin' }} />}
      {currentModule === 'COSTURA' && <CosturaModule onBack={() => setCurrentModule('HOME')} />}
      {currentModule === 'QUALIDADE' && <QualidadeModule onBack={() => setCurrentModule('HOME')} />}
      {currentModule === 'EMBALAGEM' && <EmbalagemModule onBack={() => setCurrentModule('HOME')} />}
      {currentModule === 'TERCEIRIZADOS' && <TerceirizadosModule onBack={() => setCurrentModule('HOME')} />}
      {currentModule === 'GERENCIAL' && <GerencialModule onBack={() => setCurrentModule('HOME')} />}
    </>
  );
};

export default App;