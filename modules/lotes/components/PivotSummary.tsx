import React from 'react';
import { Scissors } from 'lucide-react';
import { CorteFinishedRecord } from '../../../types';
import { calculatePivotMatrix } from '../helpers/loteHelpers';

interface PivotSummaryProps {
    opRecord: CorteFinishedRecord;
}

export const PivotSummary: React.FC<PivotSummaryProps> = ({ opRecord }) => {
    const { 
        colorMatrix, 
        allSizes, 
        allProducts, 
        hasColors, 
        selectedColors, 
        totalGeneral 
    } = calculatePivotMatrix(opRecord);

    if (allProducts.length === 0) {
        return (
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 text-center py-10 text-slate-400 italic text-sm">
                Sem informações de grade disponíveis.
            </div>
        );
    }

    return (
        <div className="bg-slate-50 dark:bg-slate-900/50 rounded-3xl p-6 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                    <Scissors size={20} className="text-slate-400" />
                    <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">Informado pelo Corte</h3>
                </div>
                <div className="flex items-center gap-4">
                    {opRecord.materiaPrima?.fabricType && (
                        <span className="text-[10px] font-bold uppercase tracking-widest bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-lg">
                            {opRecord.materiaPrima.fabricType}{opRecord.materiaPrima.fabricType === 'TUBULAR' && ' (x2)'}
                        </span>
                    )}
                    <div className="text-right">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Cortado</p>
                        <p className="text-xl font-black text-brand-500">{opRecord.corteConfirmedPieces || 0} <span className="text-sm font-medium text-slate-500">pçs</span></p>
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-200 dark:bg-slate-800 text-xs uppercase font-bold text-slate-500 dark:text-slate-400">
                        <tr>
                            <th className="px-4 py-3">Produto</th>
                            {hasColors && <th className="px-4 py-3">Cor</th>}
                            {allSizes.map(s => <th key={s} className="px-4 py-3 text-center">{s}</th>)}
                            <th className="px-4 py-3 text-center text-brand-700 dark:text-brand-500">Total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                        {allProducts.flatMap(prod => {
                            const colors = hasColors ? selectedColors : [''];
                            return colors.map((color, cIdx) => {
                                const rowTotal = allSizes.reduce((sum, s) => sum + (colorMatrix[prod]?.[color]?.[s] || 0), 0);
                                if (rowTotal === 0 && hasColors) return null;
                                return (
                                    <tr key={`${prod}-${color}`} className="bg-white dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                        {cIdx === 0 ? (
                                            <td className="px-4 py-3" rowSpan={hasColors ? colors.length : 1}>
                                                <div className="font-bold text-slate-700 dark:text-slate-300">{prod}</div>
                                                {opRecord.selectedParts && opRecord.selectedParts.length > 0 && (
                                                    <div className="text-[10px] text-slate-400 font-medium mt-0.5 max-w-[180px] truncate" title={opRecord.selectedParts.join(', ')}>
                                                        Partes: {opRecord.selectedParts.join(', ')}
                                                    </div>
                                                )}
                                            </td>
                                        ) : null}
                                        {hasColors && (
                                            <td className="px-4 py-3">
                                                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{color}</span>
                                            </td>
                                        )}
                                        {allSizes.map(s => (
                                            <td key={s} className="px-4 py-3 text-center font-mono text-slate-600 dark:text-slate-400">
                                                {(colorMatrix[prod]?.[color]?.[s] || 0) > 0 ? colorMatrix[prod][color][s] : '-'}
                                            </td>
                                        ))}
                                        <td className="px-4 py-3 text-center font-black text-slate-800 dark:text-white">{rowTotal}</td>
                                    </tr>
                                );
                            });
                        })}
                    </tbody>
                    <tfoot className="bg-slate-200 dark:bg-slate-800 font-black">
                        <tr>
                            <td className="px-4 py-3 text-slate-500 dark:text-slate-400 uppercase text-xs" colSpan={hasColors ? 2 : 1}>Total</td>
                            {allSizes.map(s => {
                                const allColors = hasColors ? selectedColors : [''];
                                const colTotal = allProducts.reduce((sum, p) => sum + allColors.reduce((cSum, c) => cSum + (colorMatrix[p]?.[c]?.[s] || 0), 0), 0);
                                return <td key={s} className="px-4 py-3 text-center text-slate-700 dark:text-slate-300">{colTotal}</td>;
                            })}
                            <td className="px-4 py-3 text-center text-brand-700 dark:text-brand-500 text-lg">
                                {totalGeneral}
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
};
