import React from 'react';
import { X, FileText, Calendar, Clock, User, CheckCircle2, AlertCircle } from 'lucide-react';

interface RecordDetailsModalProps {
  isOpen: boolean;
  record: any | null;
  onClose: () => void;
  title?: string;
}

export const RecordDetailsModal: React.FC<RecordDetailsModalProps> = ({
  isOpen,
  record,
  onClose,
  title = "Detalhes do Registro"
}) => {
  if (!isOpen || !record) return null;

  const renderValue = (value: any): React.ReactNode => {
    if (value === null || value === undefined) return <span className="text-slate-500 dark:text-slate-400 italic">N/A</span>;
    if (typeof value === 'boolean') return value ? 'Sim' : 'Não';
    if (Array.isArray(value)) {
      if (value.length === 0) return <span className="text-slate-500 dark:text-slate-400 italic">Vazio</span>;
      if (typeof value[0] === 'object') {
        return (
          <div className="space-y-2 mt-2">
            {value.map((item, idx) => (
              <div key={idx} className="bg-slate-800/50 p-2 rounded-lg text-xs border border-slate-300 dark:border-slate-700/50">
                {Object.entries(item).map(([k, v]) => (
                  <div key={k} className="flex justify-between py-0.5">
                    <span className="text-slate-400 capitalize">{k}:</span>
                    <span className="font-mono text-slate-200">{String(v)}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        );
      }
      return <span className="font-mono">{value.join(', ')}</span>;
    }
    if (typeof value === 'object') {
      return (
        <div className="bg-slate-800/50 p-2 rounded-lg text-xs border border-slate-300 dark:border-slate-700/50 mt-1">
          {Object.entries(value).map(([k, v]) => (
            <div key={k} className="flex justify-between py-0.5">
              <span className="text-slate-400 capitalize">{k}:</span>
              <span className="font-mono text-slate-200">{renderValue(v)}</span>
            </div>
          ))}
        </div>
      );
    }
    return <span className="font-mono">{String(value)}</span>;
  };

  const formatKey = (key: string) => {
    const map: Record<string, string> = {
      id: 'ID do Registro',
      machineId: 'Máquina',
      date: 'Data',
      startTime: 'Início',
      endTime: 'Fim',
      totalTime: 'Tempo Total (min)',
      netTime: 'Tempo Líquido (min)',
      pausedTime: 'Tempo Pausado (min)',
      efficiency: 'Eficiência (%)',
      team: 'Equipe',
      opNumbers: 'Ordens de Produção',
      opNumber: 'Ordens de Produção',
      products: 'Produtos',
      grid: 'Grade',
      encaixe: 'Encaixe',
      blocks: 'Blocos',
      isSynced: 'Sincronizado',
      type: 'Tipo',
      colors: 'Cores',
      screens: 'Telas',
      pieces: 'Peças'
    };
    return map[key] || key.charAt(0).toUpperCase() + key.slice(1);
  };

  // Filter out internal or redundant fields
  const displayEntries = Object.entries(record).filter(([k]) => !['id', 'isSynced'].includes(k));

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50 dark:bg-slate-950/50 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="bg-brand-500/20 p-2 rounded-xl text-brand-500">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white">{title}</h3>
              <div className="flex items-center gap-2 text-xs font-mono mt-1">
                <span className="text-slate-500 dark:text-slate-400">ID:</span>
                <span className="text-slate-400">{record.id}</span>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Bar */}
        <div className="px-6 py-3 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center gap-6 shrink-0 text-sm">
          <div className="flex items-center gap-2">
            {record.isSynced ? (
              <><CheckCircle2 className="w-4 h-4 text-emerald-500" /> <span className="text-emerald-500 font-bold">Sincronizado</span></>
            ) : (
              <><AlertCircle className="w-4 h-4 text-amber-500" /> <span className="text-amber-500 font-bold">Pendente</span></>
            )}
          </div>
          {record.date && (
            <div className="flex items-center gap-2 text-slate-400">
              <Calendar className="w-4 h-4" /> <span>{record.date}</span>
            </div>
          )}
          {record.durationSeconds !== undefined && (
            <div className="flex items-center gap-2 text-slate-400">
              <Clock className="w-4 h-4" /> <span>{Math.floor(record.durationSeconds / 60)} min</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayEntries.map(([key, value]) => (
              <div key={key} className="bg-slate-50 dark:bg-slate-950/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800/50">
                <span className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1">
                  {formatKey(key)}
                </span>
                <div className="text-sm text-slate-200">
                  {renderValue(value)}
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 shrink-0 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-xl font-bold bg-slate-200 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 text-white transition-colors"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
