import { CorteFinishedRecord, CorteGridItem, CorteBlock } from '../../../types';

export interface PivotMatrixData {
    colorMatrix: Record<string, Record<string, Record<string, number>>>;
    allSizes: string[];
    allProducts: string[];
    hasColors: boolean;
    selectedColors: string[];
    totalGeneral: number;
}

/**
 * Calcula a matriz pivotada (Produto > Cor > Tamanho) baseada nos blocos e alocações do corte.
 */
export const calculatePivotMatrix = (opRecord: CorteFinishedRecord): PivotMatrixData => {
    const grid: CorteGridItem[] = opRecord.grid || [];
    const blocks: CorteBlock[] = opRecord.blocks || [];
    const selectedColors: string[] = opRecord.materiaPrima?.selectedColors || [];
    const hasColors = selectedColors.length > 0;
    const multiplier = opRecord.materiaPrima?.fabricType === 'TUBULAR' ? 2 : 1;

    // Collect all unique sizes from grid
    const allSizes: string[] = Array.from(new Set(grid.map((g: CorteGridItem) => g.size)));
    // Collect all unique products from grid
    const allProducts: string[] = Array.from(new Set(grid.map((g: CorteGridItem) => g.product)));

    const colorMatrix: Record<string, Record<string, Record<string, number>>> = {};
    
    // Initialize matrix structure
    allProducts.forEach((p: string) => {
        colorMatrix[p] = {};
        const colors = hasColors ? selectedColors : [''];
        colors.forEach((c: string) => {
            colorMatrix[p][c] = {};
            allSizes.forEach((s: string) => {
                colorMatrix[p][c][s] = 0;
            });
        });
    });

    // Fill matrix from blocks + color allocations
    blocks.forEach((block: CorteBlock) => {
        block.items.forEach((itemId: string) => {
            const item = grid.find((g: CorteGridItem) => g.id === itemId);
            if (!item) return;
            const matchedProduct = allProducts.find((p: string) => p === item.product) || allProducts[0];
            if (!matchedProduct) return;

            if (hasColors) {
                const allocations = block.colorAllocations || [];
                selectedColors.forEach((color: string) => {
                    const alloc = allocations.find((a: any) => a.color === color);
                    const colorLayers = alloc?.layers || 0;
                    if (!colorMatrix[matchedProduct][color]) {
                        colorMatrix[matchedProduct][color] = {};
                        allSizes.forEach((s: string) => {
                            colorMatrix[matchedProduct][color][s] = 0;
                        });
                    }
                    colorMatrix[matchedProduct][color][item.size] = 
                        (colorMatrix[matchedProduct][color][item.size] || 0) + (item.ratio * colorLayers * multiplier);
                });
            } else {
                if (!colorMatrix[matchedProduct]['']) {
                    colorMatrix[matchedProduct][''] = {};
                    allSizes.forEach((s: string) => {
                        colorMatrix[matchedProduct][''][s] = 0;
                    });
                }
                colorMatrix[matchedProduct][''][item.size] = 
                    (colorMatrix[matchedProduct][''][item.size] || 0) + (item.ratio * (block.layers || 0) * multiplier);
            }
        });
    });

    // Calculate total general
    let totalGeneral = 0;
    allProducts.forEach((p: string) => {
        const colors = hasColors ? selectedColors : [''];
        colors.forEach((c: string) => {
            allSizes.forEach((s: string) => {
                totalGeneral += (colorMatrix[p]?.[c]?.[s] || 0);
            });
        });
    });

    return {
        colorMatrix,
        allSizes,
        allProducts,
        hasColors,
        selectedColors,
        totalGeneral
    };
};
