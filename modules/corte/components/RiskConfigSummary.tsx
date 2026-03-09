import React from 'react';
import { CorteProductionData, CorteBlock } from '../../../types';

interface RiskConfigSummaryProps {
  sessionData: CorteProductionData;
  confirmedLayers?: number;
}

export const RiskConfigSummary: React.FC<RiskConfigSummaryProps> = ({ sessionData, confirmedLayers }) => {
  const multiplier = sessionData.materiaPrima?.fabricType === 'TUBULAR' ? 2 : 1;

  const getBlockPieces = (block: CorteBlock) => {
    const blockRatio = block.items.reduce((rSum, itemId) => {
      const item = sessionData.grid?.find(g => g.id === itemId);
      return rSum + (item?.ratio || 0);
    }, 0);
    return blockRatio * (block.layers || 0) * multiplier;
  };

  const totalLayers = (sessionData.blocks || []).reduce((sum, b) => sum + (b.layers || 0), 0);
  const totalPieces = (sessionData.blocks || []).reduce((sum, b) => sum + getBlockPieces(b), 0);

  const gridSizes = Array.from(new Set((sessionData.grid || []).map(g => g.size)));

  const showActual = confirmedLayers !== undefined && confirmedLayers !== totalLayers;
  const actualTotalPieces = showActual ? Math.round((totalPieces / totalLayers) * confirmedLayers) : totalPieces;

  return (
    <div className="bg-slate-50 dark:bg-slate-950 dark:bg-slate-100 p-4 rounded-xl text-left text-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 animate-in slide-in-from-top-2">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Operador</p>
          <p className="font-medium text-slate-800 dark:text-white dark:text-slate-200">{sessionData.operatorName}</p>
        </div>
        <div>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">OPs</p>
          <p className="font-medium text-slate-800 dark:text-white dark:text-slate-200">{sessionData.opNumbers.join(', ')}</p>
        </div>
        <div>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Produtos</p>
          <div className="space-y-1">
            {sessionData.products.map((p, idx) => (
              <p key={idx} className="font-medium text-slate-800 dark:text-white dark:text-slate-200">
                {p}
              </p>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Planejamento</p>
          <p className="font-medium text-slate-800 dark:text-white dark:text-slate-200">{totalLayers} camadas / {totalPieces} peças</p>
        </div>
        {sessionData.team && sessionData.team.length > 0 && (
          <div className="col-span-2">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Equipe</p>
            <p className="font-medium text-slate-800 dark:text-white dark:text-slate-200">{sessionData.team.join(', ')}</p>
          </div>
        )}
        <div className="col-span-2">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Resumo do Planejamento</p>
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 dark:border-slate-700 rounded-lg">
            <table className="w-full text-[10px] text-center">
              <thead className="bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase">
                <tr>
                  <th className="px-2 py-1.5 text-left">Produto</th>
                  {gridSizes.map(size => (
                    <th key={size} className="px-2 py-1.5">{size}</th>
                  ))}
                  <th className="px-2 py-1.5 bg-slate-200 dark:bg-slate-800 dark:bg-slate-700 text-slate-700 dark:text-slate-300">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {sessionData.products.map(product => {
                  // Calculate row total
                  const productTotal = (sessionData.blocks || []).reduce((acc, block) => {
                    const productItems = block.items
                      .map(id => sessionData.grid?.find(g => g.id === id))
                      .filter(i => i?.product === product);
                    return acc + productItems.reduce((sum, item) => sum + ((item?.ratio || 0) * block.layers * multiplier), 0);
                  }, 0);

                  if (productTotal === 0) return null;

                  return (
                    <tr key={product} className="bg-white dark:bg-slate-950 dark:bg-slate-100">
                      <td className="px-2 py-1.5 text-left font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">{product}</td>
                      {gridSizes.map(size => {
                        const qtyPlanned = (sessionData.blocks || []).reduce((acc, block) => {
                          const item = block.items
                            .map(id => sessionData.grid?.find(g => g.id === id))
                            .find(i => i?.product === product && i?.size === size);
                          return acc + (item ? item.ratio * block.layers * multiplier : 0);
                        }, 0);
                        return (
                          <td key={size} className={`px-2 py-1.5 ${qtyPlanned > 0 ? 'text-slate-700 dark:text-slate-300 font-medium' : 'text-slate-300 dark:text-slate-600'}`}>
                            {qtyPlanned > 0 ? qtyPlanned : '-'}
                          </td>
                        );
                      })}
                      <td className="px-2 py-1.5 font-black bg-slate-50 dark:bg-slate-950 dark:bg-slate-800 text-slate-800 dark:text-white dark:text-slate-200">{productTotal}</td>
                    </tr>
                  );
                })}
                <tr className="bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 font-black border-t-2 border-slate-200 dark:border-slate-800 dark:border-slate-700">
                  <td className="px-2 py-1.5 text-left text-slate-600 dark:text-slate-400 uppercase text-[9px]">Total Geral</td>
                  {gridSizes.map(size => {
                    const colTotal = (sessionData.blocks || []).reduce((acc, block) => {
                      const items = block.items
                        .map(id => sessionData.grid?.find(g => g.id === id))
                        .filter(i => i?.size === size);
                      return acc + items.reduce((sum, item) => sum + ((item?.ratio || 0) * block.layers * multiplier), 0);
                    }, 0);
                    return <td key={size} className="px-2 py-1.5 text-slate-800 dark:text-white dark:text-slate-200">{colTotal}</td>;
                  })}
                  <td className="px-2 py-1.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-500">
                    {totalPieces}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {showActual && (
          <div className="col-span-2 mt-2">
            <p className="text-xs font-bold text-amber-600 dark:text-amber-500 uppercase mb-2">
              Resumo Realizado ({confirmedLayers} camadas)
            </p>
            <div className="overflow-x-auto border border-amber-200 dark:border-amber-700/50 rounded-lg">
              <table className="w-full text-[10px] text-center">
                <thead className="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-500 font-bold uppercase">
                  <tr>
                    <th className="px-2 py-1.5 text-left">Produto</th>
                    {gridSizes.map(size => (
                      <th key={size} className="px-2 py-1.5">{size}</th>
                    ))}
                    <th className="px-2 py-1.5 bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-400">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100 dark:divide-amber-900/30">
                  {sessionData.products.map(product => {
                    const rowTotalPlanned = (sessionData.blocks || []).reduce((acc, block) => {
                      const productItems = block.items
                        .map(id => sessionData.grid?.find(g => g.id === id))
                        .filter(i => i?.product === product);
                      return acc + productItems.reduce((sum, item) => sum + ((item?.ratio || 0) * block.layers), 0);
                    }, 0);

                    if (rowTotalPlanned === 0) return null;

                    const rowTotalActual = Math.round((rowTotalPlanned / totalLayers) * confirmedLayers);

                    return (
                      <tr key={product} className="bg-white dark:bg-slate-950 dark:bg-slate-100">
                        <td className="px-2 py-1.5 text-left font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">{product}</td>
                        {gridSizes.map(size => {
                          const qtyPlanned = (sessionData.blocks || []).reduce((acc, block) => {
                            const item = block.items
                              .map(id => sessionData.grid?.find(g => g.id === id))
                              .find(i => i?.product === product && i?.size === size);
                            return acc + (item ? item.ratio * block.layers : 0);
                          }, 0);

                          const qtyActual = qtyPlanned > 0 ? Math.round((qtyPlanned / totalLayers) * confirmedLayers) : 0;

                          return (
                            <td key={size} className={`px-2 py-1.5 ${qtyActual > 0 ? 'text-slate-700 dark:text-slate-300 font-medium' : 'text-slate-300 dark:text-slate-600'}`}>
                              {qtyActual > 0 ? qtyActual : '-'}
                            </td>
                          );
                        })}
                        <td className="px-2 py-1.5 font-black bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-400">{rowTotalActual}</td>
                      </tr>
                    );
                  })}
                  <tr className="bg-amber-50 dark:bg-amber-900/20 font-black border-t-2 border-amber-200 dark:border-amber-800/50">
                    <td className="px-2 py-1.5 text-left text-amber-700 dark:text-amber-500 uppercase text-[9px]">Total Geral</td>
                    {gridSizes.map(size => {
                      const colTotalPlanned = (sessionData.blocks || []).reduce((acc, block) => {
                        const items = block.items
                          .map(id => sessionData.grid?.find(g => g.id === id))
                          .filter(i => i?.size === size);
                        return acc + items.reduce((sum, item) => sum + ((item?.ratio || 0) * block.layers), 0);
                      }, 0);

                      const colTotalActual = colTotalPlanned > 0 ? Math.round((colTotalPlanned / totalLayers) * confirmedLayers) : 0;

                      return <td key={size} className="px-2 py-1.5 text-amber-800 dark:text-amber-400">{colTotalActual}</td>;
                    })}
                    <td className="px-2 py-1.5 bg-amber-200 dark:bg-amber-900/60 text-amber-900 dark:text-amber-300">
                      {actualTotalPieces}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="col-span-2">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Blocos ({sessionData.blocks?.length || 0})</p>
          <div className="space-y-3 mt-2">
            {(sessionData.blocks || []).map((block, idx) => (
              <div key={block.id} className="bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-800 dark:border-slate-700">
                <div className="flex justify-between items-center mb-2 border-b border-slate-200 dark:border-slate-800 dark:border-slate-700 pb-2">
                  <span className="text-xs font-black text-slate-600 dark:text-slate-300 uppercase">Bloco {idx + 1}</span>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    {block.length}cm • {showActual ? (
                      <>
                        <span className="line-through opacity-50 mr-1">{block.layers}</span>
                        <span className="text-amber-600 dark:text-amber-500">{Math.round((block.layers / totalLayers) * confirmedLayers)} camadas</span>
                      </>
                    ) : (
                      `${block.layers} camadas`
                    )} • {showActual ? (
                      <>
                        <span className="line-through opacity-50 mr-1">{getBlockPieces(block)}</span>
                        <span className="text-amber-600 dark:text-amber-500">{Math.round((getBlockPieces(block) / totalLayers) * confirmedLayers)} peças</span>
                      </>
                    ) : (
                      `${getBlockPieces(block)} peças`
                    )}
                  </span>
                </div>

                <div className="space-y-2">
                  {sessionData.products.map(product => {
                    const items = block.items
                      .map(id => sessionData.grid?.find(g => g.id === id))
                      .filter(i => i && i.product === product);

                    if (items.length === 0) return null;

                    return (
                      <div key={product}>
                        <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-tight">{product}</p>
                        <div className="flex flex-wrap gap-2 mt-0.5">
                          {items.map((g, i) => {
                            if (!g || g.ratio === undefined) return null;
                            return (
                              <span key={i} className="px-2 py-0.5 bg-slate-200 dark:bg-slate-800 dark:bg-slate-700 rounded text-xs font-bold text-slate-700 dark:text-slate-300">
                                {g.size}: {g.ratio.toString().replace('.', ',')}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="col-span-2 bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-800 dark:border-slate-700">
          <div className="text-xs font-black text-slate-400 uppercase mb-2">Dados do Encaixe</div>
          <div className="grid grid-cols-3 gap-y-2 gap-x-4">
            <div>
              <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Tipo</p>
              <p className="font-medium text-slate-800 dark:text-white dark:text-slate-200">{sessionData.encaixe?.type || '-'}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Eficiência</p>
              <p className="font-medium text-slate-800 dark:text-white dark:text-slate-200">{sessionData.encaixe?.efficiency || 0}%</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Margem</p>
              <p className="font-medium text-slate-800 dark:text-white dark:text-slate-200">{sessionData.encaixe?.margin || 0}cm</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Largura</p>
              <p className="font-medium text-slate-800 dark:text-white dark:text-slate-200">{sessionData.materiaPrima?.fabricWidth || 0}cm</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Comp. Total</p>
              <p className="font-medium text-slate-800 dark:text-white dark:text-slate-200">
                {(sessionData.blocks || []).reduce((acc, block) => acc + (block.length || 0), 0)}cm
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
