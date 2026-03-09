import React, { useState } from 'react';
import { 
  History, Trash2, Search, Calendar, FilterX, 
  WifiOff, RefreshCw, Loader2, CheckCircle2, 
  AlertCircle, ChevronDown, ChevronUp, Clock, Eye, CheckSquare, Square, X, Cloud
} from 'lucide-react';
import { SerigrafiaFinishedRecord } from '../../../types';
import { ConfirmModal } from '../../../components/ConfirmModal';
import { RecordDetailsModal } from '../../../components/RecordDetailsModal';

interface HistoryViewProps {
  history: SerigrafiaFinishedRecord[];
  groupedHistory: [string, SerigrafiaFinishedRecord[]][];
  filterText: string;
  setFilterText: (val: string) => void;
  filterDate: string;
  setFilterDate: (val: string) => void;
  pendingRecords: SerigrafiaFinishedRecord[];
  isSyncing: string | null;
  isBulkSyncing: boolean;
  isFetching: boolean;
  handleResend: (record: SerigrafiaFinishedRecord) => void;
  handleForceSync?: (recordIds: string[]) => Promise<{ successCount: number; total: number } | undefined>;
  handleSyncAllPending: () => void;
  handleFetchRemoteHistory: () => void;
  onClearHistory: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  groupedHistory,
  filterText,
  setFilterText,
  filterDate,
  setFilterDate,
  pendingRecords,
  isSyncing,
  isBulkSyncing,
  isFetching,
  handleResend,
  handleForceSync,
  handleSyncAllPending,
  handleFetchRemoteHistory,
  onClearHistory
}) => {
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [recordToView, setRecordToView] = useState<SerigrafiaFinishedRecord | null>(null);

  const formatDuration = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return "00s";
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m ${s}s`;
  };

  const formatTime = (timestamp: number) => {
    if (!timestamp) return '-';
    return new Date(timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const toggleSelection = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === history.length || (groupedHistory.length > 0 && selectedIds.size > 0)) {
      setSelectedIds(new Set());
    } else {
      const allIds = groupedHistory.flatMap(([_, records]) => records.map(r => r.id));
      setSelectedIds(new Set(allIds));
    }
  };

  const handleViewRecord = () => {
    if (selectedIds.size === 1) {
      const id = Array.from(selectedIds)[0];
      const record = history.find(r => r.id === id);
      if (record) {
        setRecordToView(record);
        setIsDetailsModalOpen(true);
      }
    }
  };

  const confirmResync = async () => {
    if (handleForceSync) {
      await handleForceSync(Array.from(selectedIds));
      setSelectedIds(new Set());
      setIsConfirmModalOpen(false);
    }
  };

  const allFilteredIds = groupedHistory.flatMap(([_, records]) => records.map(r => r.id));
  const isAllSelected = allFilteredIds.length > 0 && selectedIds.size === allFilteredIds.length;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-300 ease-out pb-32">
      <div className="flex items-center justify-between mb-4 pl-16 md:pl-0">
        <h3 className="flex items-center gap-2 font-bold text-slate-200 text-lg">
          <History size={24} className="text-slate-400" /> Histórico
        </h3>
        <div className="flex items-center gap-4">
          <button 
            onClick={handleFetchRemoteHistory} 
            disabled={isFetching}
            className="text-sm font-bold text-brand-400 hover:text-brand-300 uppercase flex items-center gap-1 disabled:opacity-50"
          >
            <Cloud size={16} className={isFetching ? "animate-pulse" : ""} /> 
            {isFetching ? "Atualizando..." : "Atualizar"}
          </button>
          <button onClick={() => setIsClearModalOpen(true)} className="text-sm font-bold text-red-400 hover:text-red-500 uppercase flex items-center gap-1">
            <Trash2 size={16}/> Limpar
          </button>
        </div>
      </div>

      <div className="mb-6 p-4 bg-slate-200 dark:bg-slate-800 rounded-2xl border border-slate-300 dark:border-slate-700 shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 h-5 w-5" />
          <input 
            type="text" 
            placeholder="Buscar por OP, Operador ou Máquina..." 
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none transition-all text-sm font-medium text-white placeholder-slate-400 dark:placeholder-slate-600 dark:placeholder-slate-500 focus:border-brand-500"
          />
        </div>
        <div className="relative w-full md:w-auto">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 h-5 w-5" />
          <input 
            type="date" 
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none transition-all text-sm font-medium text-slate-300"
          />
        </div>
        {(filterText || filterDate) && (
          <button 
            onClick={() => { setFilterText(''); setFilterDate(''); }}
            className="p-3 bg-red-900/20 text-red-500 rounded-xl hover:bg-red-900/40 transition-colors flex items-center gap-2 text-sm font-bold"
          >
            <FilterX size={18} />
          </button>
        )}
      </div>

      {pendingRecords.length > 0 && (
        <div className="mb-6 bg-amber-900/30 border border-amber-800 p-4 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <WifiOff className="h-5 w-5 text-amber-500" />
            <div>
              <p className="font-bold text-amber-400 text-sm">{pendingRecords.length} Pendentes</p>
              <p className="text-xs text-amber-500/80">Verifique a conexão.</p>
            </div>
          </div>
          <button onClick={handleSyncAllPending} disabled={isBulkSyncing} className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-md flex items-center gap-2 disabled:opacity-50">
            <RefreshCw className={`h-4 w-4 ${isBulkSyncing ? 'animate-spin' : ''}`} /> Sincronizar
          </button>
        </div>
      )}

      {groupedHistory.length > 0 && (
        <div className="mb-4 flex items-center gap-2 px-2">
          <button 
            onClick={toggleSelectAll}
            className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors"
          >
            {isAllSelected ? <CheckSquare className="w-5 h-5 text-brand-500" /> : <Square className="w-5 h-5" />}
            Selecionar Todos
          </button>
        </div>
      )}

      <div className="bg-slate-200 dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-300 dark:border-slate-700 overflow-hidden">
        <table className="w-full text-base text-left">
          <thead className="bg-slate-100 dark:bg-slate-900/50 text-slate-400 font-bold uppercase text-sm">
            <tr>
              <th className="p-4 w-10"></th>
              <th className="p-4">OP / Operador</th>
              <th className="p-4 hidden sm:table-cell">Máquina</th>
              <th className="p-4 text-center">Rodadas</th>
              <th className="p-4 text-right">Qtd</th>
              <th className="p-4 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {groupedHistory.length > 0 ? (
              groupedHistory.map(([date, records]) => (
                <React.Fragment key={date}>
                  <tr className="bg-slate-100 dark:bg-slate-900/30 border-y border-slate-300 dark:border-slate-700">
                    <td colSpan={6} className="px-4 py-2 font-bold text-slate-300 text-sm flex items-center gap-2">
                      <Calendar size={14} /> {date.split('-').reverse().join('/')}
                      <span className="ml-auto bg-slate-700 px-2 py-0.5 rounded text-xs">Total: {records.reduce((a,b)=>a+b.qtyProduced,0)}</span>
                    </td>
                  </tr>
                  {records.map(rec => {
                    const isSelected = selectedIds.has(rec.id);
                    return (
                      <React.Fragment key={rec.id}>
                        <tr 
                          onClick={() => setExpandedRowId(expandedRowId === rec.id ? null : rec.id)} 
                          className={`hover:bg-slate-700/50 transition-colors cursor-pointer ${expandedRowId === rec.id ? 'bg-slate-700/50' : ''} ${isSelected ? 'bg-brand-900/20' : ''}`}
                        >
                          <td className="p-4 text-slate-500 dark:text-slate-400">
                            <button 
                              onClick={(e) => toggleSelection(rec.id, e)}
                              className="p-2 -ml-2 text-slate-400 hover:text-white transition-colors"
                            >
                              {isSelected ? <CheckSquare className="w-6 h-6 text-brand-500" /> : <Square className="w-6 h-6" />}
                            </button>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <div className="font-black text-white text-lg">{Array.isArray(rec.opNumber) ? rec.opNumber.join(', ') : rec.opNumber}</div>
                              {!rec.isSynced && <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-900/50 text-amber-400 border border-amber-800">Pendente</span>}
                            </div>
                            <div className="text-xs text-slate-400 font-bold uppercase">{rec.operatorName}</div>
                          </td>
                          <td className="p-4 hidden sm:table-cell">
                            <div className="text-slate-300 font-medium">{rec.machine}</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">{rec.printType} • {rec.printLocations.join(', ')}</div>
                          </td>
                          <td className="p-4 text-center">
                            <span className="bg-slate-700 text-slate-200 px-2 py-1 rounded font-bold text-sm">
                              {rec.rounds.length}
                            </span>
                          </td>
                          <td className="p-4 text-right font-black text-xl text-brand-400">{rec.qtyProduced}</td>
                          <td className="p-4 text-slate-500 dark:text-slate-400">
                            {expandedRowId === rec.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                          </td>
                        </tr>
                        {expandedRowId === rec.id && (
                          <tr className="bg-slate-100 dark:bg-slate-900/50">
                            <td colSpan={6} className="p-6 border-l-4 border-brand-500">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                <div>
                                  <h4 className="font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest text-xs mb-2">Detalhes Técnicos</h4>
                                  <p><span className="text-slate-500 dark:text-slate-400">Layouts:</span> <span className="font-bold text-slate-200">{rec.layoutNumber.join(', ')}</span></p>
                                  <p><span className="text-slate-500 dark:text-slate-400">Telas/Passadas:</span> <span className="font-bold text-slate-200">{rec.screensCount} / {rec.layersCount}</span></p>
                                  <p><span className="text-slate-500 dark:text-slate-400">Equipe/Berços:</span> <span className="font-bold text-slate-200">{rec.peopleCount} / {rec.palletCapacity}</span></p>
                                  {rec.observations && <p className="mt-2 text-slate-400 italic">"{rec.observations}"</p>}
                                </div>
                                <div>
                                  <h4 className="font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest text-xs mb-2">Tempos e Eficiência</h4>
                                  <p><span className="text-slate-500 dark:text-slate-400">Início/Fim:</span> <span className="font-mono text-slate-200">{formatTime(rec.startTime)} - {formatTime(rec.endTime)}</span></p>
                                  <p><span className="text-slate-500 dark:text-slate-400">Duração Total:</span> <span className="font-mono text-slate-200">{formatDuration(rec.durationSeconds)}</span></p>
                                  <p><span className="text-slate-500 dark:text-slate-400">Total Pausas:</span> <span className="font-mono text-slate-200">{formatDuration(rec.totalPauseSeconds)}</span></p>
                                  <p><span className="text-slate-500 dark:text-slate-400">Tempo Líquido:</span> <span className="font-bold text-emerald-400">{formatDuration(rec.netDurationSeconds)}</span></p>
                                  <div className="mt-2 pt-2 border-t border-slate-300 dark:border-slate-700">
                                     <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase">Média por Rodada</p>
                                     <p className="text-lg font-black text-white">{formatDuration(Math.floor(rec.netDurationSeconds / (rec.rounds.length || 1)))}</p>
                                  </div>
                                </div>
                              </div>
  
                              {rec.pauses.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-slate-300 dark:border-slate-700">
                                  <h4 className="font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest text-xs mb-2">Pausas</h4>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {rec.pauses.map((p, i) => (
                                      <div key={i} className="bg-slate-200 dark:bg-slate-800 p-2 rounded border border-slate-300 dark:border-slate-700 flex justify-between items-center text-xs">
                                        <span className="text-amber-400 font-bold">{p.reason}</span>
                                        <span className="text-slate-400">{formatTime(p.startTime)} - {formatTime(p.endTime || 0)}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
  
                              {rec.rounds.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-slate-300 dark:border-slate-700">
                                  <h4 className="font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest text-xs mb-2">Rodadas</h4>
                                  <div className="overflow-x-auto">
                                    <table className="w-full text-xs text-left">
                                      <thead className="text-slate-500 dark:text-slate-400 bg-slate-200 dark:bg-slate-800 uppercase">
                                        <tr>
                                          <th className="p-2">#</th>
                                          <th className="p-2">Início</th>
                                          <th className="p-2">Fim</th>
                                          <th className="p-2 text-right">Qtd</th>
                                          <th className="p-2 text-center">Parcial?</th>
                                          <th className="p-2 text-right">Pausas</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-700">
                                        {rec.rounds.map((r) => (
                                          <tr key={r.id} className="hover:bg-slate-200 dark:hover:bg-slate-800/50">
                                            <td className="p-2 font-bold text-slate-300">{r.number}</td>
                                            <td className="p-2 text-slate-400">{formatTime(r.startTime)}</td>
                                            <td className="p-2 text-slate-400">{formatTime(r.endTime)}</td>
                                            <td className="p-2 text-right font-bold text-brand-400">{r.quantity}</td>
                                            <td className="p-2 text-center">
                                              {r.isPartial ? <span className="text-amber-500 font-bold">SIM</span> : <span className="text-slate-600">-</span>}
                                            </td>
                                            <td className="p-2 text-right text-slate-400">
                                              {r.pauseDurationSeconds > 0 ? (
                                                <span className="text-amber-500" title={r.pauseReasons}>{formatDuration(r.pauseDurationSeconds)}</span>
                                              ) : '-'}
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              )}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </React.Fragment>
              ))
            ) : (
              <tr><td colSpan={6} className="p-8 text-center text-slate-500 dark:text-slate-400">Nenhum registro encontrado no histórico.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Floating Action Bar */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-10 duration-300">
          <div className="bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 shadow-2xl rounded-2xl p-2 flex items-center gap-2">
            <div className="px-4 py-2 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-300 dark:border-slate-700">
              <span className="text-brand-500 font-black">{selectedIds.size}</span>
              <span className="text-slate-400 text-sm ml-2 font-bold">selecionados</span>
            </div>
            
            {selectedIds.size === 1 && (
              <button 
                onClick={handleViewRecord}
                className="px-4 py-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl text-white font-bold transition-colors flex items-center gap-2"
              >
                <Eye className="w-4 h-4" /> Verificar
              </button>
            )}
            
            <button 
              onClick={() => setIsConfirmModalOpen(true)}
              className="px-4 py-2 bg-brand-600 hover:bg-brand-500 rounded-xl text-white font-bold transition-colors flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Reenviar
            </button>
            
            <button 
              onClick={() => setSelectedIds(new Set())}
              className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl text-slate-400 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <ConfirmModal 
        isOpen={isClearModalOpen}
        title="Limpar Histórico"
        message="Tem certeza que deseja apagar todo o histórico local? Esta ação não pode ser desfeita e os registros não sincronizados serão perdidos."
        confirmText="Limpar"
        onConfirm={() => {
          onClearHistory();
          setIsClearModalOpen(false);
        }}
        onCancel={() => setIsClearModalOpen(false)}
      />

      <ConfirmModal 
        isOpen={isConfirmModalOpen}
        title="Forçar Reenvio"
        message={`Você está prestes a reenviar ${selectedIds.size} registro(s) para a planilha. Isso irá atualizar os dados remotos caso o ID já exista, ou criar uma nova linha. Deseja continuar?`}
        confirmText="Reenviar"
        isLoading={isBulkSyncing}
        onConfirm={confirmResync}
        onCancel={() => setIsConfirmModalOpen(false)}
      />

      <RecordDetailsModal 
        isOpen={isDetailsModalOpen}
        record={recordToView}
        onClose={() => setIsDetailsModalOpen(false)}
        title="Detalhes da Serigrafia"
      />
    </div>
  );
};
