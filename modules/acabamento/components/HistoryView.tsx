import React, { useState } from 'react';
import { 
  History, CheckCircle2, AlertCircle, Loader2, Trash2, 
  Calendar, Search, FilterX, WifiOff, RefreshCw, ChevronDown, ChevronUp,
  Eye, CheckSquare, Square, X, Cloud
} from 'lucide-react';
import { ExecutionRecord } from '../../../types';
import { ConfirmModal } from '../../../components/ConfirmModal';
import { RecordDetailsModal } from '../../../components/RecordDetailsModal';

interface HistoryViewProps {
  history: ExecutionRecord[];
  groupedHistory: [string, ExecutionRecord[]][];
  filterText: string;
  setFilterText: (val: string) => void;
  filterDate: string;
  setFilterDate: (val: string) => void;
  pendingRecords: ExecutionRecord[];
  isSyncing: string | null;
  isBulkSyncing: boolean;
  isFetching: boolean;
  handleResend: (record: ExecutionRecord) => void;
  handleForceSync?: (recordIds: string[]) => Promise<{ successCount: number; total: number } | undefined>;
  handleSyncAllPending: () => void;
  handleFetchRemoteHistory: () => void;
  onClearHistory: () => void;
  expandedRowId: string | null;
  setExpandedRowId: (id: string | null) => void;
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
  onClearHistory,
  expandedRowId,
  setExpandedRowId
}) => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [recordToView, setRecordToView] = useState<ExecutionRecord | null>(null);

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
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
                <Trash2 size={16}/> Limpar
            </button>
          </div>
      </div>

      <div className="mb-6 p-4 bg-slate-200 dark:bg-slate-800 rounded-2xl border border-slate-300 dark:border-slate-700 shadow-sm flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 h-5 w-5" />
              <input 
                  type="text" 
                  placeholder="Buscar por OP, Operador ou Produto..." 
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
                      <th className="p-4 hidden sm:table-cell">Produto</th>
                      <th className="p-4 text-center">Tam</th>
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
                                      <span className="ml-auto bg-slate-700 px-2 py-0.5 rounded text-xs">Total: {records.reduce((a,b)=>a+b.quantity,0)}</span>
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
                                                <div className="font-black text-white text-lg">{rec.opNumber}</div>
                                                {!rec.isSynced && <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-900/50 text-amber-400 border border-amber-800">Pendente</span>}
                                              </div>
                                              <div className="text-xs text-slate-400 font-bold uppercase">{rec.operatorName}</div>
                                          </td>
                                          <td className="p-4 hidden sm:table-cell">
                                              <div className="text-slate-300 font-medium truncate max-w-[200px]">{rec.productName}</div>
                                              <div className="text-xs text-slate-500 dark:text-slate-400">{rec.applications.join(', ')}</div>
                                          </td>
                                          <td className="p-4 text-center">
                                              <span className="bg-slate-700 text-slate-200 px-2 py-1 rounded font-bold text-sm">
                                                  {rec.size === 'Único' && rec.sizeCustom ? rec.sizeCustom : rec.size}
                                              </span>
                                          </td>
                                          <td className="p-4 text-right font-black text-xl text-brand-400">{rec.quantity}</td>
                                          <td className="p-4 text-slate-500 dark:text-slate-400">
                                              {expandedRowId === rec.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                          </td>
                                      </tr>
                                      {expandedRowId === rec.id && (
                                          <tr className="bg-slate-100 dark:bg-slate-900/50">
                                              <td colSpan={6} className="p-6 border-l-4 border-brand-500">
                                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                                      <div>
                                                          <h4 className="font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest text-xs mb-2">Detalhes</h4>
                                                          <p><span className="text-slate-500 dark:text-slate-400">Máquina:</span> <span className="font-bold text-slate-200">{rec.machine}</span></p>
                                                          <p><span className="text-slate-500 dark:text-slate-400">Layouts:</span> <span className="font-bold text-slate-200">{Array.isArray(rec.layoutNumber) ? rec.layoutNumber.join(', ') : rec.layoutNumber}</span></p>
                                                          {rec.applicationCustom && <p><span className="text-slate-500 dark:text-slate-400">Custom:</span> <span className="font-bold text-slate-200">{rec.applicationCustom}</span></p>}
                                                      </div>
                                                      <div>
                                                          <h4 className="font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest text-xs mb-2">Tempo</h4>
                                                          <p><span className="text-slate-500 dark:text-slate-400">Duração Total:</span> <span className="font-mono text-slate-200">{formatDuration(rec.durationSeconds)}</span></p>
                                                          <p><span className="text-slate-500 dark:text-slate-400">Pausas:</span> <span className="font-mono text-slate-200">{formatDuration(rec.totalPauseSeconds)}</span></p>
                                                          <p><span className="text-slate-500 dark:text-slate-400">Líquido:</span> <span className="font-bold text-emerald-400">{formatDuration(rec.netDurationSeconds)}</span></p>
                                                      </div>
                                                  </div>
                                              </td>
                                          </tr>
                                      )}
                                  </React.Fragment>
                                  );
                              })}
                          </React.Fragment>
                      ))
                  ) : (
                      <tr><td colSpan={6} className="p-8 text-center text-slate-500 dark:text-slate-400">Nenhum registro encontrado.</td></tr>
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
        title="Detalhes do Acabamento"
      />
    </div>
  );
};
