import React from 'react';
import {
  X, FileText, Calendar, User, CheckCircle2, AlertCircle,
  Scissors, Layers, Users, Ruler, Target, Grid3X3
} from 'lucide-react';
import { CorteFinishedRecord, CorteGridItem, CorteBlock } from '../../../types';

interface CorteExecutionDetailsModalProps {
  isOpen: boolean;
  record: CorteFinishedRecord | null;
  onClose: () => void;
}

export const CorteExecutionDetailsModal: React.FC<CorteExecutionDetailsModalProps> = ({
  isOpen,
  record,
  onClose,
}) => {
  if (!isOpen || !record) return null;

  const formatDuration = (start: number, end: number) => {
    const seconds = Math.floor((end - start) / 1000);
    if (isNaN(seconds) || seconds < 0) return '—';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m ${s}s`;
  };

  // --- Pivot table logic ---
  const grid: CorteGridItem[] = record.grid || [];
  const blocks: CorteBlock[] = record.blocks || [];
  const selectedColors = record.materiaPrima?.selectedColors || [];
  const hasColors = selectedColors.length > 0;
  const multiplier = record.materiaPrima?.fabricType === 'TUBULAR' ? 2 : 1;

  const allSizes = Array.from(new Set(grid.map(g => g.size)));
  const allProducts = Array.from(new Set(grid.map(g => g.product)));

  // Build color-aware matrix: product > color > size > qty
  const colorMatrix: Record<string, Record<string, Record<string, number>>> = {};
  allProducts.forEach(p => {
    colorMatrix[p] = {};
    const colors = hasColors ? selectedColors : [''];
    colors.forEach(c => {
      colorMatrix[p][c] = {};
      allSizes.forEach(s => (colorMatrix[p][c][s] = 0));
    });
  });

  blocks.forEach(block => {
    block.items.forEach(itemId => {
      const item = grid.find(g => g.id === itemId);
      if (!item) return;
      const matchedProduct = allProducts.find(p => p === item.product) || allProducts[0];
      if (!matchedProduct) return;

      if (hasColors) {
        const allocations = block.colorAllocations || [];
        selectedColors.forEach(color => {
          const alloc = allocations.find(a => a.color === color);
          const colorLayers = alloc?.layers || 0;
          if (!colorMatrix[matchedProduct][color]) {
            colorMatrix[matchedProduct][color] = {};
            allSizes.forEach(s => (colorMatrix[matchedProduct][color][s] = 0));
          }
          colorMatrix[matchedProduct][color][item.size] =
            (colorMatrix[matchedProduct][color][item.size] || 0) +
            item.ratio * colorLayers * multiplier;
        });
      } else {
        colorMatrix[matchedProduct][''][item.size] =
          (colorMatrix[matchedProduct][''][item.size] || 0) +
          item.ratio * (block.layers || 0) * multiplier;
      }
    });
  });

  const grandTotalPlanned = (() => {
    const allColors = hasColors ? selectedColors : [''];
    return allProducts.reduce(
      (sum, p) =>
        sum +
        allColors.reduce(
          (cSum, c) =>
            cSum + allSizes.reduce((sSum, s) => sSum + (colorMatrix[p]?.[c]?.[s] || 0), 0),
          0
        ),
      0
    );
  })();

  const confirmedPieces = record.corteConfirmedPieces || 0;
  const efficiency = record.encaixe?.efficiency ?? 0;
  const margin = record.encaixe?.margin ?? 0;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col animate-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50 dark:bg-slate-950/50 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="bg-brand-500/20 p-2.5 rounded-xl text-brand-500">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800 dark:text-white">Detalhes da Execução</h3>
              <div className="flex items-center gap-3 text-xs font-mono mt-0.5">
                <span className="text-slate-400">
                  #{record.id.substring(0, 8).toUpperCase()}
                </span>
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {record.date}
                </span>
                {record.isSynced ? (
                  <span className="text-emerald-500 flex items-center gap-1 font-bold">
                    <CheckCircle2 className="w-3 h-3" /> Sincronizado
                  </span>
                ) : (
                  <span className="text-amber-500 flex items-center gap-1 font-bold">
                    <AlertCircle className="w-3 h-3" /> Pendente
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto flex-1 custom-scrollbar space-y-5">

          {/* Row 1: Creator + Operators */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Creator */}
            <div className="bg-slate-50 dark:bg-slate-950/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800/50">
              <div className="flex items-center gap-2 mb-2">
                <User className="w-4 h-4 text-brand-500" />
                <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                  Responsável
                </span>
              </div>
              <p className="font-bold text-slate-800 dark:text-white text-sm">
                {record.requesterName || record.operatorName || '—'}
              </p>
            </div>

            {/* Enfesto Operators */}
            <div className="bg-slate-50 dark:bg-slate-950/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800/50">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-blue-500" />
                <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                  Enfestadores
                </span>
              </div>
              <p className="font-bold text-slate-800 dark:text-white text-sm">
                {(record.enfestoOperators && record.enfestoOperators.length > 0)
                  ? record.enfestoOperators.join(', ')
                  : record.team && record.team.length > 0
                    ? record.team.join(', ')
                    : '—'}
              </p>
            </div>

            {/* Corte Operators */}
            <div className="bg-slate-50 dark:bg-slate-950/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800/50">
              <div className="flex items-center gap-2 mb-2">
                <Scissors className="w-4 h-4 text-rose-500" />
                <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                  Cortadores
                </span>
              </div>
              <p className="font-bold text-slate-800 dark:text-white text-sm">
                {record.corteCuttersCount || 0} cortador{(record.corteCuttersCount || 0) !== 1 ? 'es' : ''}
              </p>
            </div>
          </div>

          {/* Row 2: Products & Parts + Encaixe */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Products & Parts */}
            <div className="bg-slate-50 dark:bg-slate-950/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800/50">
              <div className="flex items-center gap-2 mb-3">
                <Layers className="w-4 h-4 text-purple-500" />
                <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                  Produto & Partes
                </span>
              </div>
              <div className="space-y-2">
                {(record.products || []).map((prod, i) => (
                  <div key={i}>
                    <p className="font-bold text-slate-800 dark:text-white text-sm">{prod}</p>
                    {record.selectedParts && record.selectedParts.length > 0 && i === 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {record.selectedParts.map((part, pi) => (
                          <span
                            key={pi}
                            className="px-2 py-0.5 text-[10px] font-bold rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700"
                          >
                            {part}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {(!record.products || record.products.length === 0) && (
                  <p className="text-sm text-slate-400 italic">Sem informação de produto.</p>
                )}
              </div>
            </div>

            {/* Encaixe & Efficiency */}
            <div className="bg-slate-50 dark:bg-slate-950/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800/50">
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-4 h-4 text-emerald-500" />
                <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                  Encaixe
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Tipo</p>
                  <p className="font-black text-slate-800 dark:text-white text-sm">{record.encaixe?.type || '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Eficiência</p>
                  <p className={`font-black text-sm ${efficiency >= 80 ? 'text-emerald-500' : efficiency >= 60 ? 'text-amber-500' : 'text-rose-500'}`}>
                    {efficiency > 0 ? `${efficiency}%` : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Margem</p>
                  <p className="font-black text-slate-800 dark:text-white text-sm">{margin > 0 ? `${margin} cm` : '—'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: Grade do Risco */}
          {grid.length > 0 && (
            <div className="bg-slate-50 dark:bg-slate-950/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800/50">
              <div className="flex items-center gap-2 mb-3">
                <Grid3X3 className="w-4 h-4 text-sky-500" />
                <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                  Grade do Risco
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {grid.map((g, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 px-3 py-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700"
                  >
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{g.size}</span>
                    <span className="text-xs font-black text-slate-800 dark:text-white">×{g.ratio}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Row 4: Tempos das fases */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-blue-50 dark:bg-blue-950/30 p-3 rounded-xl border border-blue-200 dark:border-blue-800/50 text-center">
              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Risco</p>
              <p className="font-black text-slate-800 dark:text-white text-sm">
                {formatDuration(record.riscoStartTime, record.riscoEndTime)}
              </p>
            </div>
            <div className="bg-amber-50 dark:bg-amber-950/30 p-3 rounded-xl border border-amber-200 dark:border-amber-800/50 text-center">
              <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-1">Enfesto</p>
              <p className="font-black text-slate-800 dark:text-white text-sm">
                {formatDuration(record.enfestoStartTime, record.enfestoEndTime)}
              </p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                {record.enfestoConfirmedLayers} camadas
              </p>
            </div>
            <div className="bg-rose-50 dark:bg-rose-950/30 p-3 rounded-xl border border-rose-200 dark:border-rose-800/50 text-center">
              <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-1">Corte</p>
              <p className="font-black text-slate-800 dark:text-white text-sm">
                {formatDuration(record.corteStartTime, record.corteEndTime)}
              </p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                {confirmedPieces} peças
              </p>
            </div>
          </div>

          {/* Row 5: Tabela Pivotada — Planejado vs Executado */}
          {grid.length > 0 && (
            <div className="bg-slate-50 dark:bg-slate-950/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800/50">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-brand-500" />
                  <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                    Planejado vs Executado
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  {record.materiaPrima?.fabricType && (
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg border border-slate-300 dark:border-slate-700">
                      {record.materiaPrima.fabricType}
                      {record.materiaPrima.fabricType === 'TUBULAR' && ' (×2)'}
                    </span>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-200 dark:bg-slate-800 text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="px-3 py-2.5">Produto</th>
                      {hasColors && <th className="px-3 py-2.5">Cor</th>}
                      {allSizes.map(s => (
                        <th key={s} className="px-3 py-2.5 text-center">{s}</th>
                      ))}
                      <th className="px-3 py-2.5 text-center text-brand-700 dark:text-brand-500">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {allProducts.flatMap(prod => {
                      const colors = hasColors ? selectedColors : [''];
                      return colors.map((color, cIdx) => {
                        const rowTotal = allSizes.reduce(
                          (sum, s) => sum + (colorMatrix[prod]?.[color]?.[s] || 0),
                          0
                        );
                        if (rowTotal === 0 && hasColors) return null;
                        return (
                          <tr
                            key={`${prod}-${color}`}
                            className="bg-white dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                          >
                            {cIdx === 0 ? (
                              <td
                                className="px-3 py-2.5"
                                rowSpan={hasColors ? colors.filter((c2) => {
                                  const rt = allSizes.reduce((sum, s) => sum + (colorMatrix[prod]?.[c2]?.[s] || 0), 0);
                                  return rt > 0;
                                }).length || 1 : 1}
                              >
                                <div className="font-bold text-slate-700 dark:text-slate-300 text-xs">
                                  {prod}
                                </div>
                                {record.selectedParts && record.selectedParts.length > 0 && (
                                  <div
                                    className="text-[10px] text-slate-400 font-medium mt-0.5 max-w-[160px] truncate"
                                    title={record.selectedParts.join(', ')}
                                  >
                                    {record.selectedParts.join(', ')}
                                  </div>
                                )}
                              </td>
                            ) : null}
                            {hasColors && (
                              <td className="px-3 py-2.5">
                                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                                  {color}
                                </span>
                              </td>
                            )}
                            {allSizes.map(s => (
                              <td
                                key={s}
                                className="px-3 py-2.5 text-center font-mono text-xs text-slate-600 dark:text-slate-400"
                              >
                                {(colorMatrix[prod]?.[color]?.[s] || 0) > 0
                                  ? colorMatrix[prod][color][s]
                                  : '-'}
                              </td>
                            ))}
                            <td className="px-3 py-2.5 text-center font-black text-slate-800 dark:text-white text-xs">
                              {rowTotal}
                            </td>
                          </tr>
                        );
                      });
                    })}
                  </tbody>
                  <tfoot className="bg-slate-200 dark:bg-slate-800 font-black">
                    <tr>
                      <td
                        className="px-3 py-2.5 text-slate-500 dark:text-slate-400 uppercase text-[10px]"
                        colSpan={hasColors ? 2 : 1}
                      >
                        Total Planejado
                      </td>
                      {allSizes.map(s => {
                        const allColors = hasColors ? selectedColors : [''];
                        const colTotal = allProducts.reduce(
                          (sum, p) =>
                            sum + allColors.reduce((cSum, c) => cSum + (colorMatrix[p]?.[c]?.[s] || 0), 0),
                          0
                        );
                        return (
                          <td key={s} className="px-3 py-2.5 text-center text-slate-700 dark:text-slate-300 text-xs">
                            {colTotal}
                          </td>
                        );
                      })}
                      <td className="px-3 py-2.5 text-center text-brand-700 dark:text-brand-500">
                        {grandTotalPlanned}
                      </td>
                    </tr>
                    <tr className="bg-emerald-50 dark:bg-emerald-950/30">
                      <td
                        className="px-3 py-2.5 text-emerald-600 dark:text-emerald-400 uppercase text-[10px] font-black"
                        colSpan={(hasColors ? 2 : 1) + allSizes.length}
                      >
                        Total Executado (Confirmado no Corte)
                      </td>
                      <td className="px-3 py-2.5 text-center font-black text-emerald-600 dark:text-emerald-400 text-lg">
                        {confirmedPieces}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Variance indicator */}
              {grandTotalPlanned > 0 && (
                <div className="mt-3 flex items-center justify-end gap-3 text-xs">
                  <span className="text-slate-400 font-bold">Variação:</span>
                  <span
                    className={`font-black ${
                      confirmedPieces >= grandTotalPlanned
                        ? 'text-emerald-500'
                        : confirmedPieces >= grandTotalPlanned * 0.95
                          ? 'text-amber-500'
                          : 'text-rose-500'
                    }`}
                  >
                    {confirmedPieces - grandTotalPlanned >= 0 ? '+' : ''}
                    {confirmedPieces - grandTotalPlanned} peças (
                    {grandTotalPlanned > 0
                      ? ((confirmedPieces / grandTotalPlanned) * 100).toFixed(1)
                      : '0'}
                    %)
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Pausas */}
          {(record.enfestoPauses?.length > 0 || record.cortePauses?.length > 0) && (
            <div className="bg-slate-50 dark:bg-slate-950/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800/50">
              <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3">
                Pausas Registradas
              </p>
              <div className="space-y-1.5 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                {(record.enfestoPauses || []).map((p, i) => (
                  <div key={`e-${i}`} className="flex justify-between text-xs border-b border-slate-200 dark:border-slate-700/50 pb-1">
                    <span className="text-amber-600 dark:text-amber-500 font-bold">[Enfesto] {p.reason}</span>
                    <span className="text-slate-400">{formatDuration(p.startTime, p.endTime || Date.now())}</span>
                  </div>
                ))}
                {(record.cortePauses || []).map((p, i) => (
                  <div key={`c-${i}`} className="flex justify-between text-xs border-b border-slate-200 dark:border-slate-700/50 pb-1">
                    <span className="text-blue-600 dark:text-blue-500 font-bold">[Corte] {p.reason}</span>
                    <span className="text-slate-400">{formatDuration(p.startTime, p.endTime || Date.now())}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 shrink-0 flex justify-end rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-xl font-bold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
