import React, { useState } from 'react';
import {
  History, Trash2, Search, Calendar, FilterX,
  WifiOff, RefreshCw, Loader2, Cloud, CheckCircle2,
  AlertCircle, ChevronDown, ChevronUp, Clock, Eye, CheckSquare, Square, X
} from 'lucide-react';
import { CorteFinishedRecord } from '../../../types';
import { ConfirmModal } from '../../../components/ConfirmModal';
import { RecordDetailsModal } from '../../../components/RecordDetailsModal';

interface HistoryViewProps {
  history: CorteFinishedRecord[];
  groupedHistory: [string, CorteFinishedRecord[]][];
  filterText: string;
  setFilterText: (val: string) => void;
  filterDate: string;
  setFilterDate: (val: string) => void;
  pendingRecords: CorteFinishedRecord[];
  isSyncing: string | null;
  isBulkSyncing: boolean;
  isFetching: boolean;
  handleResend: (record: CorteFinishedRecord) => void;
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
  const [recordToView, setRecordToView] = useState<CorteFinishedRecord | null>(null);

  const formatDuration = (start: number, end: number) => {
    const seconds = Math.floor((end - start) / 1000);
    if (isNaN(seconds) || seconds < 0) return "00s";
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m ${s}s`;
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
            <Trash2 size={16} /> Limpar
          </button>
        </div>
      </div>

      <div className="mb-6 p-4 bg-slate-200 dark:bg-slate-800 rounded-2xl border border-slate-300 dark:border-slate-700 shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Buscar por OP, Operador ou Execução..."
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

      {groupedHistory.length === 0 ? (
        <div className="text-center py-16 bg-slate-800/50 rounded-3xl border border-slate-300 dark:border-slate-700/50">
          <History className="mx-auto h-12 w-12 text-slate-600 mb-4" />
          <p className="text-slate-400 font-medium">Nenhum registro encontrado.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedHistory.map(([date, records]) => (
            <div key={date}>
              <h4 className="text-sm font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Calendar size={16} />
                {new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}
              </h4>
              <div className="space-y-3">
                {records.map((record) => {
                  const isExpanded = expandedRowId === record.id;
                  const isPending = !record.isSynced;
                  const isCurrentlySyncing = isSyncing === record.id;
                  const isSelected = selectedIds.has(record.id);

                  return (
                    <div key={record.id} className={`bg-slate-200 dark:bg-slate-800 rounded-2xl border transition-all duration-200 ${isSelected ? 'border-brand-500 shadow-[0_0_15px_rgba(234,179,8,0.1)]' : isPending ? 'border-amber-700/50 shadow-[0_0_15px_rgba(217,119,6,0.1)]' : 'border-slate-300 dark:border-slate-700 hover:border-slate-600'}`}>
                      <div
                        className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer"
                        onClick={() => setExpandedRowId(isExpanded ? null : record.id)}
                      >
                        <div className="flex items-center gap-4">
                          <button
                            onClick={(e) => toggleSelection(record.id, e)}
                            className="p-2 -ml-2 text-slate-400 hover:text-white transition-colors"
                          >
                            {isSelected ? <CheckSquare className="w-6 h-6 text-brand-500" /> : <Square className="w-6 h-6" />}
                          </button>
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg ${isPending ? 'bg-amber-900/30 text-amber-500' : 'bg-brand-900/30 text-brand-500'}`}>
                            {record.machine.replace('MESA_', 'M').replace('EXECUCAO_', 'E')}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-black text-white text-lg">
                                <span className="text-sm font-bold text-slate-400 mr-2">#{record.id.substring(0, 4).toUpperCase()}</span>
                                {(record.opNumbers || []).join(', ')}
                              </span>
                              {isPending && <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-900/50 text-amber-400 border border-amber-800">Pendente</span>}
                            </div>
                            <div className="text-sm text-slate-400 font-medium flex items-center gap-2">
                              <span>{record.operatorName}{record.team && record.team.length > 0 ? ` (+ ${record.team.length})` : ''}</span>
                              <span className="w-1 h-1 rounded-full bg-slate-600"></span>
                              <span>{(record.products || []).join(', ')}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-6">
                          <div className="text-right hidden md:block">
                            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Peças</p>
                            <p className="font-black text-white">{record.corteConfirmedPieces}</p>
                          </div>
                          <div className="text-right hidden md:block">
                            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Camadas</p>
                            <p className="font-black text-white">{record.enfestoConfirmedLayers}</p>
                          </div>

                          <div className="flex items-center gap-3">
                            {isPending ? (
                              <button
                                onClick={(e) => { e.stopPropagation(); handleResend(record); }}
                                disabled={isCurrentlySyncing || isBulkSyncing}
                                className="p-2 bg-amber-900/30 text-amber-500 hover:bg-amber-900/50 rounded-lg transition-colors"
                                title="Tentar Novamente"
                              >
                                {isCurrentlySyncing ? <Loader2 size={20} className="animate-spin" /> : <RefreshCw size={20} />}
                              </button>
                            ) : (
                              <div className="p-2 text-emerald-500" title="Sincronizado">
                                <CheckCircle2 size={20} />
                              </div>
                            )}
                            <div className="p-2 text-slate-500 dark:text-slate-400">
                              {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                            </div>
                          </div>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="p-4 border-t border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900/30 rounded-b-2xl text-sm text-slate-300 space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-slate-200 dark:bg-slate-800 p-3 rounded-xl border border-slate-300 dark:border-slate-700">
                              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Risco</p>
                              <p className="font-medium">Tempo: {formatDuration(record.riscoStartTime, record.riscoEndTime)}</p>
                              {record.team && record.team.length > 0 && (
                                <p className="font-medium mt-2">Equipe: {record.team.join(', ')}</p>
                              )}
                            </div>
                            <div className="bg-slate-200 dark:bg-slate-800 p-3 rounded-xl border border-slate-300 dark:border-slate-700">
                              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Enfesto</p>
                              <p className="font-medium">Tempo: {formatDuration(record.enfestoStartTime, record.enfestoEndTime)}</p>
                              <p className="font-medium">Camadas: {record.enfestoConfirmedLayers}</p>
                            </div>
                            <div className="bg-slate-200 dark:bg-slate-800 p-3 rounded-xl border border-slate-300 dark:border-slate-700">
                              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Corte</p>
                              <p className="font-medium">Tempo: {formatDuration(record.corteStartTime, record.corteEndTime)}</p>
                              <p className="font-medium">Peças: {record.corteConfirmedPieces}</p>
                              <p className="font-medium">Cortadores: {record.corteCuttersCount}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-slate-200 dark:bg-slate-800 p-3 rounded-xl border border-slate-300 dark:border-slate-700">
                              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Encaixe & Planejamento</p>
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                <p><span className="text-slate-500 dark:text-slate-400">Tipo:</span> <span className="font-bold text-slate-300">{record.encaixe?.type || '-'}</span></p>
                                {record.encaixe?.type === 'CAD' && (
                                  <>
                                    <p><span className="text-slate-500 dark:text-slate-400">Eficiência:</span> <span className="font-bold text-slate-300">{record.encaixe?.efficiency || 0}%</span></p>
                                    <p><span className="text-slate-500 dark:text-slate-400">Margem:</span> <span className="font-bold text-slate-300">{record.encaixe?.margin || 0}cm</span></p>
                                  </>
                                )}
                                <p><span className="text-slate-500 dark:text-slate-400">Largura:</span> <span className="font-bold text-slate-300">{record.materiaPrima?.fabricWidth || 0}cm</span></p>
                                <p><span className="text-slate-500 dark:text-slate-400">Blocos:</span> <span className="font-bold text-slate-300">{record.blocks?.length || 0}</span></p>
                                <p><span className="text-slate-500 dark:text-slate-400">Planej. Camadas:</span> <span className="font-bold text-slate-300">{record.blocks?.reduce((acc, b) => acc + b.layers, 0) || 0}</span></p>
                                <p><span className="text-slate-500 dark:text-slate-400">Planej. Peças:</span> <span className="font-bold text-slate-300">{record.blocks?.reduce((acc, b) => {
                                  const blockItems = record.grid.filter(g => b.items.includes(g.id));
                                  const blockRatioSum = blockItems.reduce((sum, item) => sum + item.ratio, 0);
                                  const multiplier = record.materiaPrima?.fabricType === 'TUBULAR' ? 2 : 1;
                                  return acc + (blockRatioSum * b.layers * multiplier);
                                }, 0) || 0}</span></p>
                              </div>
                            </div>
                            <div className="bg-slate-200 dark:bg-slate-800 p-3 rounded-xl border border-slate-300 dark:border-slate-700">
                              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Grade</p>
                              <div className="flex flex-wrap gap-2">
                                {(record.grid || []).map((g, i) => (
                                  <span key={i} className="px-2 py-1 bg-slate-700 rounded text-xs font-bold">{g.size}: {g.ratio}</span>
                                ))}
                              </div>
                            </div>
                          </div>

                          {(record.enfestoPauses.length > 0 || record.cortePauses.length > 0) && (
                            <div className="bg-slate-200 dark:bg-slate-800 p-3 rounded-xl border border-slate-300 dark:border-slate-700">
                              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Pausas</p>
                              <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                                {record.enfestoPauses.map((p, i) => (
                                  <div key={`e-${i}`} className="flex justify-between text-xs border-b border-slate-300 dark:border-slate-700/50 pb-1">
                                    <span className="text-amber-500 font-bold">[Enfesto] {p.reason}</span>
                                    <span className="text-slate-400">{formatDuration(p.startTime, p.endTime || Date.now())}</span>
                                  </div>
                                ))}
                                {record.cortePauses.map((p, i) => (
                                  <div key={`c-${i}`} className="flex justify-between text-xs border-b border-slate-300 dark:border-slate-700/50 pb-1">
                                    <span className="text-blue-500 font-bold">[Corte] {p.reason}</span>
                                    <span className="text-slate-400">{formatDuration(p.startTime, p.endTime || Date.now())}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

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
        title="Detalhes do Corte"
      />
    </div>
  );
};
