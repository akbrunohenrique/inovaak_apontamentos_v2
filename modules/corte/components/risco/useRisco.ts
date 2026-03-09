import { useState, useMemo } from 'react';
import { CorteProductionData, CorteBlock, CorteGridItem } from '../../../../types';
import { Product } from '../../../../services/configService';

export const useRisco = (
    sessionData: CorteProductionData,
    productsList: Product[],
    onStart: (data: CorteProductionData) => void,
    onFinish: (data: CorteProductionData) => void
) => {
    const [data, setData] = useState<CorteProductionData>({
        ...sessionData,
        team: sessionData.team || [],
        opNumbers: sessionData.opNumbers || [],
        products: sessionData.products || [],
        selectedParts: sessionData.selectedParts || [],
        grid: sessionData.grid || [],
        materiaPrima: sessionData.materiaPrima || { fabricWidth: 0, fabricType: 'TUBULAR', selectedColors: [] },
        encaixe: sessionData.encaixe || { type: '', efficiency: 0, margin: 0 },
        blocks: sessionData.blocks || []
    });

    const executionProducts = sessionData.products || [];

    const [selectedProduct, setSelectedProduct] = useState<string>(sessionData.products?.[0] || '');
    const [sizeCategory, setSizeCategory] = useState<string>('MANUAL');
    const [manualSize, setManualSize] = useState('');
    const [selectedSizes, setSelectedSizes] = useState<{ size: string, ratio: number }[]>([]);
    const [activeBlockId, setActiveBlockId] = useState<string | null>(data.blocks.length > 0 ? data.blocks[0].id : null);
    const [isAddingColor, setIsAddingColor] = useState(false);
    const [validationAlert, setValidationAlert] = useState<string | null>(null);
    const [showUnallocatedConfirm, setShowUnallocatedConfirm] = useState(false);

    const handleToggleProduct = (partName: string) => {
        setData(prev => {
            const prevParts = prev.selectedParts || [];
            const exists = prevParts.includes(partName);
            return {
                ...prev,
                selectedParts: exists
                    ? prevParts.filter(p => p !== partName)
                    : [...prevParts, partName]
            };
        });
    };

    const handleSelectAllParts = (parts: string[]) => {
        setData(prev => {
            const prevParts = prev.selectedParts || [];
            const allSelected = parts.every(p => prevParts.includes(p));
            if (allSelected) {
                return { ...prev, selectedParts: prevParts.filter(p => !parts.includes(p)) };
            } else {
                const toAdd = parts.filter(p => !prevParts.includes(p));
                return { ...prev, selectedParts: [...prevParts, ...toAdd] };
            }
        });
    };

    const handleToggleSize = (size: string) => {
        const exists = selectedSizes.find(s => s.size === size);
        if (exists) {
            setSelectedSizes(selectedSizes.filter(s => s.size !== size));
        } else {
            setSelectedSizes([...selectedSizes, { size, ratio: 1 }]);
        }
    };

    const handleUpdateRatio = (size: string, delta: number) => {
        setSelectedSizes(selectedSizes.map(s => {
            if (s.size === size) {
                const newRatio = Math.max(0.5, s.ratio + delta);
                return { ...s, ratio: newRatio };
            }
            return s;
        }));
    };

    const handleSetRatio = (size: string, value: string) => {
        const num = parseFloat(value);
        if (!isNaN(num) && num > 0) {
            setSelectedSizes(selectedSizes.map(s => s.size === size ? { ...s, ratio: num } : s));
        }
    };

    const handleAddSizesToGrid = () => {
        if (!selectedProduct || selectedSizes.length === 0) return;

        const newGridItems: CorteGridItem[] = selectedSizes.map(s => ({
            id: crypto.randomUUID(),
            product: selectedProduct,
            size: s.size,
            ratio: s.ratio
        }));

        setData({ ...data, grid: [...data.grid, ...newGridItems] });
        setSelectedSizes([]);
        setManualSize('');
    };

    const handleRemoveGridItem = (id: string) => {
        const newGrid = data.grid.filter(g => g.id !== id);
        const newBlocks = data.blocks.map(b => ({
            ...b,
            items: b.items.filter(itemId => itemId !== id)
        }));
        setData({ ...data, grid: newGrid, blocks: newBlocks });
    };

    const handleAddBlock = () => {
        const newBlock: CorteBlock = {
            id: crypto.randomUUID(),
            name: `Bloco ${data.blocks.length + 1}`,
            items: [],
            length: 0,
            layers: 0
        };
        setData({ ...data, blocks: [...data.blocks, newBlock] });
        setActiveBlockId(newBlock.id);
    };

    const handleRemoveBlock = (id: string) => {
        const newBlocks = data.blocks.filter(b => b.id !== id);
        setData({ ...data, blocks: newBlocks });
        if (activeBlockId === id) {
            setActiveBlockId(newBlocks.length > 0 ? newBlocks[0].id : null);
        }
    };

    const handleMoveItemToBlock = (itemId: string, blockId: string) => {
        const newBlocks = data.blocks.map(b => {
            if (b.id === blockId) {
                return { ...b, items: [...b.items, itemId] };
            }
            return b;
        });
        setData({ ...data, blocks: newBlocks });
    };

    const handleRemoveItemFromBlock = (itemId: string, blockId: string) => {
        const newBlocks = data.blocks.map(b => {
            if (b.id === blockId) {
                return { ...b, items: b.items.filter(id => id !== itemId) };
            }
            return b;
        });
        setData({ ...data, blocks: newBlocks });
    };

    const handleUpdateBlock = (blockId: string, updates: Partial<CorteBlock>) => {
        setData({
            ...data,
            blocks: data.blocks.map(b => b.id === blockId ? { ...b, ...updates } : b)
        });
    };

    const handleUpdateColorAllocation = (blockId: string, color: string, layers: number) => {
        setData(prev => {
            const blocks = [...prev.blocks];
            const blockIndex = blocks.findIndex(b => b.id === blockId);
            if (blockIndex === -1) return prev;

            const block = { ...blocks[blockIndex] };
            const allocations = [...(block.colorAllocations || [])];
            const existingIndex = allocations.findIndex(a => a.color === color);

            if (existingIndex >= 0) {
                allocations[existingIndex] = { ...allocations[existingIndex], layers };
            } else {
                allocations.push({ color, layers });
            }

            block.colorAllocations = allocations;
            block.layers = allocations.reduce((sum, a) => sum + (a.layers || 0), 0);

            blocks[blockIndex] = block;
            return { ...prev, blocks };
        });
    };

    const parentProduct = useMemo(() => {
        const parentName = sessionData.products?.[0] || '';
        return productsList.find(p => p.name === parentName);
    }, [sessionData.products, productsList]);

    const moldParts = useMemo(() => {
        if (!parentProduct?.moldParts) return [];
        return parentProduct.moldParts.split(',').map(p => p.trim()).filter(p => p !== '');
    }, [parentProduct]);

    const availableGridItems = data.grid.filter(g => !data.blocks.some(b => b.items.includes(g.id)));
    const activeBlock = data.blocks.find(b => b.id === activeBlockId);

    const calculateBlockPieces = (block: CorteBlock) => {
        const ratioSum = block.items.reduce((sum, itemId) => {
            const item = data.grid.find(g => g.id === itemId);
            return sum + (item ? item.ratio : 0);
        }, 0);
        const multiplier = data.materiaPrima?.fabricType === 'TUBULAR' ? 2 : 1;
        return ratioSum * (block.layers || 0) * multiplier;
    };

    const summaryData = useMemo(() => {
        const products = executionProducts;
        const sizes = Array.from(new Set(data.grid.map(g => g.size)));

        const sortedSizes = sizes.sort((a, b) => {
            const aNum = parseFloat(a);
            const bNum = parseFloat(b);
            if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum;

            const order = ['PP', 'P', 'M', 'G', 'GG', 'XGG', '2XGG', '3XGG', 'ESP'];
            const aIdx = order.indexOf(a);
            const bIdx = order.indexOf(b);
            if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;

            return a.localeCompare(b);
        });

        const matrix: Record<string, Record<string, number>> = {};
        products.forEach(p => {
            matrix[p] = {};
            sortedSizes.forEach(s => matrix[p][s] = 0);
        });

        data.blocks.forEach(block => {
            block.items.forEach(itemId => {
                const item = data.grid.find(g => g.id === itemId);
                if (item) {
                    const matchedProduct = products.find(p => p === item.product) || products[0];
                    if (matchedProduct && matrix[matchedProduct]) {
                        const multiplier = data.materiaPrima?.fabricType === 'TUBULAR' ? 2 : 1;
                        matrix[matchedProduct][item.size] = (matrix[matchedProduct][item.size] || 0) + (item.ratio * (block.layers || 0) * multiplier);
                    }
                }
            });
        });

        return { products, sizes: sortedSizes, matrix };
    }, [executionProducts, data.grid, data.blocks, data.materiaPrima?.fabricType]);

    const handleStart = () => {
        if (!data.operatorName) return setValidationAlert('Informe o nome do operador.');
        if (data.opNumbers.length === 0) return setValidationAlert('Informe ao menos uma OP.');
        if (!data.selectedParts || data.selectedParts.length === 0) return setValidationAlert('Selecione as partes a serem cortadas.');
        if (data.grid.length === 0) return setValidationAlert('Adicione itens à grade.');
        if (data.blocks.length === 0) return setValidationAlert('Crie pelo menos um bloco.');
        onStart(data);
    };

    const handleFinish = () => {
        if (!data.operatorName) return setValidationAlert('Informe o nome do operador.');
        if (!data.opNumbers || data.opNumbers.length === 0) return setValidationAlert('Adicione pelo menos uma Ordem de Produção.');
        if (!data.selectedParts || data.selectedParts.length === 0) return setValidationAlert('Adicione pelo menos um Produto/Parte.');
        if (!data.grid || data.grid.length === 0) return setValidationAlert('Adicione pelo menos um item na Grade do Risco.');
        if (!data.encaixe.type) return setValidationAlert('Selecione o tipo de encaixe.');

        if (data.encaixe.type === 'CAD') {
            if (!data.encaixe.efficiency) return setValidationAlert('A Eficiência é obrigatória para encaixe CAD.');
            if (data.encaixe.margin === undefined || isNaN(data.encaixe.margin)) return setValidationAlert('A Margem é obrigatória para encaixe CAD.');
        }

        if (data.blocks.length === 0) return setValidationAlert('Crie pelo menos um bloco.');
        for (const block of data.blocks) {
            if (block.items.length === 0) return setValidationAlert(`O ${block.name} não possui itens.`);
            if (!block.layers || block.layers <= 0) return setValidationAlert(`O ${block.name} precisa ter camadas definidas.`);
        }

        if (availableGridItems.length > 0) {
            setShowUnallocatedConfirm(true);
            return;
        }

        onFinish(data);
    };

    return {
        data,
        setData,
        selectedProduct,
        setSelectedProduct,
        sizeCategory,
        setSizeCategory,
        manualSize,
        setManualSize,
        selectedSizes,
        setSelectedSizes,
        activeBlockId,
        setActiveBlockId,
        isAddingColor,
        setIsAddingColor,
        validationAlert,
        setValidationAlert,
        showUnallocatedConfirm,
        setShowUnallocatedConfirm,
        handleToggleProduct,
        handleSelectAllParts,
        handleToggleSize,
        handleUpdateRatio,
        handleSetRatio,
        handleAddSizesToGrid,
        handleRemoveGridItem,
        handleAddBlock,
        handleRemoveBlock,
        handleMoveItemToBlock,
        handleRemoveItemFromBlock,
        handleUpdateBlock,
        handleUpdateColorAllocation,
        parentProduct,
        moldParts,
        availableGridItems,
        activeBlock,
        calculateBlockPieces,
        summaryData,
        handleStart,
        handleFinish
    };
};
