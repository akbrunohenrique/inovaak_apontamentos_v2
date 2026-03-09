import React, { useState } from 'react';
import { Layers, Plus, CheckCircle, Clock, Calendar, Trash2, User, Users, MapPin, AlertCircle, LayoutGrid, Columns, Search } from 'lucide-react';
import { SerigrafiaMachineSession, SerigrafiaFinishedRecord } from '../../../types';
import { Button } from '../../../components/Button';

interface DashboardStepProps {
  sessions: Record<string, SerigrafiaMachineSession>;
  machines: { value: string; label: string; type: string }[];
  history: SerigrafiaFinishedRecord[];
  onAddMachine: () => void;
  onMachineClick: (machineValue: string) => void;
  onDeleteMachine: (machineValue: string) => void;
}

type TabType = 'PLANNED' | 'RUNNING' | 'FINISHED';
type ViewMode = 'LIST' | 'KANBAN';

export const DashboardStep: React.FC<DashboardStepProps> = ({ sessions, machines, history, onAddMachine, onMachineClick, onDeleteMachine }) => {
  const [activeTab, setActiveTab] = useState<TabType>('PLANNED');
  const [viewMode, setViewMode] = useState<ViewMode>('LIST');
  const [searchTerm, setSearchTerm] = useState('');

  // Função auxiliar de filtro
  const filterBySearch = (item: any, type: 'MACHINE' | 'HISTORY') => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    
    if (type === 'MACHINE') {
        const machine = item as { value: string, label: string };
        const session = sessions[machine.value];
        
        // Busca por ID Execução (Label ou Value)
        if (machine.label.toLowerCase().includes(term) || machine.value.toLowerCase().includes(term)) return true;
        
        if (session?.data) {
            // Busca por OP
            const op = Array.isArray(session.data.opNumber) ? session.data.opNumber.join(' ') : session.data.opNumber;
            if (op?.toLowerCase().includes(term)) return true;
            
            // Busca por Data (Start Time)
            if (session.execution?.startTime) {
                const date = new Date(session.execution.startTime).toLocaleDateString();
                if (date.includes(term)) return true;
            }
        }
        return false;
    } else {
        const record = item as SerigrafiaFinishedRecord;
        // Busca por ID Execução (Machine)
        if (record.machine.toLowerCase().includes(term)) return true;
        
        // Busca por OP
        const op = Array.isArray(record.opNumber) ? record.opNumber.join(' ') : record.opNumber;
        if (op?.toLowerCase().includes(term)) return true;
        
        // Busca por Data
        const date = new Date(record.date).toLocaleDateString();
        if (date.includes(term)) return true;
        
        return false;
    }
  };

  // Filtrar máquinas por status e busca
  const plannedMachines = machines.filter(m => {
    const session = sessions[m.value];
    if (!session) return true; // IDLE
    if (session.status === 'IDLE' || session.status === 'SETUP') return true;
    // Se está rodando mas não tem rodadas E não tem rodada ativa, ainda é planejada (Aguardando)
    if (session.status === 'RUNNING' && (!session.execution.rounds || session.execution.rounds.length === 0) && !session.execution.isRoundActive) return true;
    return false;
  }).filter(m => filterBySearch(m, 'MACHINE'));

  const runningMachines = machines.filter(m => {
    const session = sessions[m.value];
    if (!session) return false;
    // Se está rodando e (tem rodadas OU tem rodada ativa), ou está em input final
    if (session.status === 'POST_INPUT') return true;
    if (session.status === 'RUNNING' && ((session.execution.rounds && session.execution.rounds.length > 0) || session.execution.isRoundActive)) return true;
    return false;
  }).filter(m => filterBySearch(m, 'MACHINE'));

  const filteredHistory = history.filter(h => filterBySearch(h, 'HISTORY'));

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300 ease-out p-4 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl md:text-4xl font-black font-montserrat text-slate-800 dark:text-white tracking-tight">Serigrafia</h2>
          <p className="text-lg text-slate-500 dark:text-slate-400 font-medium mt-1">Monitoramento de Execuções</p>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-4 self-start md:self-auto w-full md:w-auto">
            {/* Campo de Busca */}
            <div className="relative w-full md:w-64">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search size={18} className="text-slate-400" />
                </div>
                <input
                    type="text"
                    placeholder="Buscar OP, Data, Execução..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 w-full rounded-lg border border-slate-200 dark:border-slate-800 dark:border-slate-700 bg-white dark:bg-slate-950 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all shadow-sm"
                />
            </div>

            <div className="flex bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-800 dark:border-slate-700">
                <button
                    onClick={() => setViewMode('LIST')}
                    className={`p-2 rounded-md transition-all ${viewMode === 'LIST' ? 'bg-white dark:bg-slate-950 dark:bg-slate-700 text-brand-600 shadow-sm' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
                    title="Visualização em Lista"
                >
                    <LayoutGrid size={20} />
                </button>
                <button
                    onClick={() => setViewMode('KANBAN')}
                    className={`p-2 rounded-md transition-all ${viewMode === 'KANBAN' ? 'bg-white dark:bg-slate-950 dark:bg-slate-700 text-brand-600 shadow-sm' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
                    title="Visualização em Kanban"
                >
                    <Columns size={20} />
                </button>
            </div>
            {(viewMode === 'KANBAN' || activeTab === 'PLANNED') && (
              <Button onClick={onAddMachine} className="flex items-center gap-2 whitespace-nowrap">
                <Plus size={18} /> Nova Execução
              </Button>
            )}
        </div>
      </div>

      {viewMode === 'LIST' ? (
        <>
            {/* Abas */}
            <div className="flex space-x-1 bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 p-1 rounded-xl w-full md:w-fit">
                <button
                onClick={() => setActiveTab('PLANNED')}
                className={`flex-1 md:flex-none px-6 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 ${
                    activeTab === 'PLANNED'
                    ? 'bg-white dark:bg-slate-950 dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
                >
                Planejadas ({plannedMachines.length})
                </button>
                <button
                onClick={() => setActiveTab('RUNNING')}
                className={`flex-1 md:flex-none px-6 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 ${
                    activeTab === 'RUNNING'
                    ? 'bg-white dark:bg-slate-950 dark:bg-slate-700 text-brand-600 dark:text-brand-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
                >
                Em Produção ({runningMachines.length})
                </button>
                <button
                onClick={() => setActiveTab('FINISHED')}
                className={`flex-1 md:flex-none px-6 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 ${
                    activeTab === 'FINISHED'
                    ? 'bg-white dark:bg-slate-950 dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
                >
                Finalizadas ({filteredHistory.length})
                </button>
            </div>

            {/* Conteúdo das Abas */}
            <div className="mt-6">
                {activeTab === 'PLANNED' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {plannedMachines.length === 0 ? (
                    <div className="col-span-full text-center py-12 text-slate-400">
                        {searchTerm ? 'Nenhuma execução encontrada para a busca.' : 'Nenhuma execução planejada. Clique em "Nova Execução" para começar.'}
                    </div>
                    ) : (
                    plannedMachines.map(m => (
                        <div key={m.value} className="relative group">
                            <MachineCard 
                            machine={m} 
                            session={sessions[m.value]} 
                            onClick={() => onMachineClick(m.value)} 
                            />
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteMachine(m.value);
                                }}
                                className="absolute top-4 right-4 p-2 bg-white dark:bg-slate-950 dark:bg-slate-800 text-slate-400 hover:text-red-500 rounded-full shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 opacity-0 group-hover:opacity-100 transition-all z-10"
                                title="Excluir Execução"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))
                    )}
                </div>
                )}

                {activeTab === 'RUNNING' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {runningMachines.length === 0 ? (
                    <div className="col-span-full text-center py-12 text-slate-400">
                        {searchTerm ? 'Nenhuma produção encontrada para a busca.' : 'Nenhuma execução em andamento no momento.'}
                    </div>
                    ) : (
                    runningMachines.map(m => (
                        <MachineCard 
                        key={m.value} 
                        machine={m} 
                        session={sessions[m.value]} 
                        onClick={() => onMachineClick(m.value)} 
                        />
                    ))
                    )}
                </div>
                )}

                {activeTab === 'FINISHED' && (
                <div className="space-y-4">
                    {filteredHistory.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                        {searchTerm ? 'Nenhum histórico encontrado para a busca.' : 'Nenhum histórico de execuções finalizadas.'}
                    </div>
                    ) : (
                    filteredHistory.map(record => (
                        <div key={record.id} className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 dark:border-slate-700 shadow-sm hover:shadow-md transition-all">
                        <div className="flex flex-col gap-4">
                            {/* Cabeçalho do Card */}
                            <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 border-b border-slate-100 dark:border-slate-700 pb-4">
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="px-2 py-1 rounded bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold uppercase">
                                        Finalizada
                                        </span>
                                        <span className="text-slate-400 text-sm flex items-center gap-1">
                                        <Calendar size={14} />
                                        {new Date(record.date).toLocaleDateString()}
                                        </span>
                                        <span className="text-slate-400 text-sm flex items-center gap-1">
                                        <Clock size={14} />
                                        {new Date(record.endTime).toLocaleTimeString()}
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-1">
                                        {record.machine || 'Máquina Desconhecida'}
                                    </h3>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-900 dark:bg-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300">
                                            <User size={12} /> {record.operatorName}
                                        </span>
                                        {record.team && record.team.length > 0 && (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-900 dark:bg-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300">
                                                <Users size={12} /> +{record.team.length} equipe
                                            </span>
                                        )}
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-6">
                                    <div className="text-right">
                                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">Produzido</p>
                                        <p className="text-2xl font-black text-slate-800 dark:text-white">{record.qtyProduced} <span className="text-sm font-normal text-slate-400">peças</span></p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">Duração</p>
                                        <p className="text-2xl font-black text-slate-800 dark:text-white">
                                        {Math.floor(record.durationSeconds / 60)} <span className="text-sm font-normal text-slate-400">min</span>
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Detalhes Expandidos */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                <div className="space-y-1">
                                    <p className="text-xs font-bold text-slate-400 uppercase">Ordem de Produção</p>
                                    <p className="font-medium text-slate-700 dark:text-slate-300">
                                        OP: {Array.isArray(record.opNumber) ? record.opNumber.join(', ') : record.opNumber}
                                    </p>
                                    <p className="font-medium text-slate-700 dark:text-slate-300">
                                        Layout: {Array.isArray(record.layoutNumber) ? record.layoutNumber.join(', ') : record.layoutNumber}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-bold text-slate-400 uppercase">Especificações</p>
                                    <p className="font-medium text-slate-700 dark:text-slate-300">
                                        Telas: {record.screensCount} | Passadas: {record.layersCount}
                                    </p>
                                    <p className="font-medium text-slate-700 dark:text-slate-300">
                                        Berços: {record.palletCapacity} ({Array.isArray(record.palletGroup) ? record.palletGroup.join(', ') : record.palletGroup})
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-bold text-slate-400 uppercase">Locais</p>
                                    <div className="flex flex-wrap gap-1">
                                        {Array.isArray(record.printLocations) && record.printLocations.map((loc, idx) => (
                                            <span key={idx} className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-900 dark:bg-slate-700 text-xs text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 dark:border-slate-600">
                                                {loc}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {record.observations && (
                                <div className="bg-amber-50 dark:bg-amber-900/10 p-3 rounded-lg border border-amber-100 dark:border-amber-800/30">
                                    <p className="text-xs font-bold text-amber-600 dark:text-amber-500 uppercase mb-1 flex items-center gap-1">
                                        <AlertCircle size={12} /> Observações
                                    </p>
                                    <p className="text-sm text-amber-800 dark:text-amber-200 italic">
                                        "{record.observations}"
                                    </p>
                                </div>
                            )}
                        </div>
                        </div>
                    ))
                    )}
                </div>
                )}
            </div>
        </>
      ) : (
        <div className="flex gap-6 overflow-x-auto pb-4 h-[calc(100vh-200px)] items-start">
            {/* Coluna Planejadas */}
            <div className="flex-1 min-w-[320px] max-w-[400px] bg-slate-100 dark:bg-slate-900 dark:bg-slate-800/50 rounded-3xl p-4 flex flex-col h-full border border-slate-200 dark:border-slate-800 dark:border-slate-700">
                <div className="flex items-center justify-between mb-4 px-2">
                    <h3 className="font-black text-slate-600 dark:text-slate-300 flex items-center gap-2 uppercase tracking-wide text-sm">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
                        Planejadas
                        <span className="bg-slate-200 dark:bg-slate-800 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full text-xs">{plannedMachines.length}</span>
                    </h3>
                </div>
                <div className="space-y-4 overflow-y-auto flex-1 pr-2 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600">
                    {plannedMachines.length === 0 ? (
                        <div className="text-center py-12 text-slate-400 text-sm bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                            {searchTerm ? 'Nenhuma execução encontrada.' : 'Nenhuma execução planejada.'}
                        </div>
                    ) : (
                        plannedMachines.map(m => (
                            <div key={m.value} className="relative group">
                                <MachineCard 
                                    machine={m} 
                                    session={sessions[m.value]} 
                                    onClick={() => onMachineClick(m.value)} 
                                />
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteMachine(m.value);
                                    }}
                                    className="absolute top-4 right-4 p-2 bg-white dark:bg-slate-950 dark:bg-slate-800 text-slate-400 hover:text-red-500 rounded-full shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 opacity-0 group-hover:opacity-100 transition-all z-10"
                                    title="Excluir Execução"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Coluna Em Produção */}
            <div className="flex-1 min-w-[320px] max-w-[400px] bg-brand-50/50 dark:bg-brand-900/10 rounded-3xl p-4 flex flex-col h-full border border-brand-100 dark:border-brand-900/20">
                <div className="flex items-center justify-between mb-4 px-2">
                    <h3 className="font-black text-brand-700 dark:text-brand-400 flex items-center gap-2 uppercase tracking-wide text-sm">
                        <span className="w-2.5 h-2.5 rounded-full bg-brand-500 animate-pulse"></span>
                        Em Produção
                        <span className="bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-400 px-2 py-0.5 rounded-full text-xs">{runningMachines.length}</span>
                    </h3>
                </div>
                <div className="space-y-4 overflow-y-auto flex-1 pr-2 scrollbar-thin scrollbar-thumb-brand-200 dark:scrollbar-thumb-brand-900">
                    {runningMachines.length === 0 ? (
                        <div className="text-center py-12 text-brand-400/60 text-sm bg-brand-50/30 dark:bg-brand-900/5 rounded-2xl border border-dashed border-brand-200 dark:border-brand-800/30">
                            {searchTerm ? 'Nenhuma produção encontrada.' : 'Nenhuma produção em andamento.'}
                        </div>
                    ) : (
                        runningMachines.map(m => (
                            <MachineCard 
                                key={m.value} 
                                machine={m} 
                                session={sessions[m.value]} 
                                onClick={() => onMachineClick(m.value)} 
                            />
                        ))
                    )}
                </div>
            </div>

            {/* Coluna Finalizadas */}
            <div className="flex-1 min-w-[320px] max-w-[400px] bg-emerald-50/50 dark:bg-emerald-900/10 rounded-3xl p-4 flex flex-col h-full border border-emerald-100 dark:border-emerald-900/20">
                <div className="flex items-center justify-between mb-4 px-2">
                    <h3 className="font-black text-emerald-700 dark:text-emerald-400 flex items-center gap-2 uppercase tracking-wide text-sm">
                        <CheckCircle size={16} className="text-emerald-500" />
                        Finalizadas
                        <span className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full text-xs">{filteredHistory.length}</span>
                    </h3>
                    <span className="text-[10px] font-bold text-emerald-600/60 uppercase">Últimas 10</span>
                </div>
                <div className="space-y-4 overflow-y-auto flex-1 pr-2 scrollbar-thin scrollbar-thumb-emerald-200 dark:scrollbar-thumb-emerald-900">
                    {filteredHistory.length === 0 ? (
                        <div className="text-center py-12 text-emerald-400/60 text-sm bg-emerald-50/30 dark:bg-emerald-900/5 rounded-2xl border border-dashed border-emerald-200 dark:border-emerald-800/30">
                            {searchTerm ? 'Nenhum histórico encontrado.' : 'Nenhum histórico recente.'}
                        </div>
                    ) : (
                        filteredHistory.slice(0, 10).map(record => (
                            <HistoryKanbanCard key={record.id} record={record} />
                        ))
                    )}
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

// Componente auxiliar para o Card da Máquina
const MachineCard: React.FC<{ 
  machine: { value: string; label: string; type: string }; 
  session?: SerigrafiaMachineSession; 
  onClick: () => void; 
}> = ({ machine, session, onClick }) => {
  const rounds = (session?.execution?.rounds && Array.isArray(session.execution.rounds)) ? session.execution.rounds : [];
  const isRunning = session?.status === 'RUNNING' || session?.status === 'POST_INPUT';
  const isRoundActive = session?.execution?.isRoundActive;
  const isPaused = session?.execution?.isPaused;
  const isSetup = session?.status === 'SETUP';
  const currentRounds = rounds.length;
  const currentQty = rounds.reduce((acc, r) => acc + r.quantity, 0);
  const layouts = (session?.data?.layoutNumber || []).join(', ');
  const opNumbers = (session?.data?.opNumber || []).join(', ');

  // Lógica de Status para Exibição
  // Se status é RUNNING mas rounds é 0 -> "Aguardando"
  const isWaiting = session?.status === 'RUNNING' && currentRounds === 0 && !isRoundActive;

  let statusBarColor = 'bg-slate-200 dark:bg-slate-800 dark:bg-slate-700';
  if (!session || session.status === 'IDLE' || session.status === 'SETUP') {
    statusBarColor = 'bg-slate-400'; // Cinza para setup/idle
  } else if (isWaiting) {
    statusBarColor = 'bg-blue-500'; // Azul para aguardando
  } else if (isRunning) {
    if (!isRoundActive) statusBarColor = 'bg-brand-500'; 
    else statusBarColor = isPaused ? 'bg-amber-500' : 'bg-brand-500';
  }

  return (
    <button 
      onClick={onClick}
      className={`relative w-full overflow-hidden rounded-[2.5rem] p-8 text-left transition-all duration-300 border-[3px] shadow-sm hover:shadow-xl hover:-translate-y-1 ${isRunning && !isWaiting ? (isRoundActive ? (isPaused ? 'bg-amber-100 border-amber-200 dark:bg-amber-900/30 dark:border-amber-800' : 'bg-brand-50 border-brand-300 dark:bg-brand-900/20 dark:border-brand-700') : 'bg-white dark:bg-slate-950 border-brand-500 ring-4 ring-brand-50 dark:bg-slate-800 dark:border-brand-500 dark:ring-brand-900/20') : (isSetup || isWaiting ? 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 dark:bg-slate-800 dark:border-slate-700' : 'bg-white dark:bg-slate-950 border-transparent hover:border-slate-200 dark:hover:border-slate-800 dark:bg-slate-800 dark:hover:border-slate-600')}`}
    >
      <div className={`absolute top-0 left-0 w-full h-3 ${statusBarColor}`} />
      <div className="flex justify-between items-start mb-6 mt-2">
        <div className={`p-4 rounded-3xl ${isRunning && isRoundActive && !isPaused ? 'bg-brand-500' : 'bg-slate-100 dark:bg-slate-900 dark:bg-slate-700'}`}>
          <Layers size={32} className={isRunning && isRoundActive && !isPaused ? 'text-slate-900 dark:text-white' : 'text-brand-500 dark:text-brand-500'} />
        </div>
        {isWaiting && (
            <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider">
                Aguardando
            </span>
        )}
        {isSetup && (
            <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-600 text-xs font-bold uppercase tracking-wider">
                Configurando
            </span>
        )}
      </div>

      <div>
        <h3 className="font-montserrat font-black text-3xl text-slate-800 dark:text-white">{machine.label}</h3>
        {isRunning ? (
          <div className="mt-4 space-y-3">
            {isWaiting ? (
                <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-500 dark:text-slate-400">Pronto para iniciar</p>
                    <p className="text-xs text-slate-400">OP: {opNumbers}</p>
                </div>
            ) : (
                <>
                    <div className="flex items-center gap-2">
                    <span className="text-4xl font-black text-slate-900 dark:text-white">{currentQty}</span>
                    <span className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Peças</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                    <span className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 dark:bg-slate-700 text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider border border-slate-200 dark:border-slate-800 dark:border-slate-600">
                        {currentRounds} Rodadas
                    </span>
                    {layouts && (
                        <span className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 dark:bg-slate-700 text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider border border-slate-200 dark:border-slate-800 dark:border-slate-600 truncate max-w-[120px]">
                        Layout: {layouts}
                        </span>
                    )}
                    </div>
                </>
            )}
          </div>
        ) : (
          <p className="text-lg text-slate-500 dark:text-slate-400 mt-2 font-medium">
            {isSetup ? 'Em configuração...' : 'Disponível para produção'}
          </p>
        )}
      </div>
    </button>
  );
};

const HistoryKanbanCard: React.FC<{ record: SerigrafiaFinishedRecord }> = ({ record }) => (
    <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 dark:border-slate-700 shadow-sm hover:shadow-md transition-all">
       <div className="flex justify-between items-start mb-3">
          <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
            <Clock size={12} />
            {new Date(record.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full uppercase tracking-wider">Finalizada</span>
       </div>
       <h4 className="font-bold text-lg text-slate-800 dark:text-white mb-1">{record.machine}</h4>
       <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-3">OP: {Array.isArray(record.opNumber) ? record.opNumber.join(', ') : record.opNumber}</p>
       
       <div className="flex justify-between items-end pt-3 border-t border-slate-100 dark:border-slate-700/50">
          <div>
             <p className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">Produzido</p>
             <p className="text-lg font-black text-slate-800 dark:text-white">{record.qtyProduced}</p>
          </div>
          <div className="text-right">
             <p className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">Operador</p>
             <p className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 dark:bg-slate-700 px-2 py-1 rounded-md inline-block mt-0.5">{record.operatorName}</p>
          </div>
       </div>
    </div>
  );
