import { IApiRepository, ICorteRepository, ISerigrafiaRepository, IAcabamentoRepository, ILotesRepository } from './types';
import {
    CorteFinishedRecord,
    SerigrafiaFinishedRecord,
    ExecutionRecord,
    ProductionLote,
    LoteStatus
} from '../../types';

// Simulando delay de rede (800ms)
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

class MockCorteRepository implements ICorteRepository {
    private history: CorteFinishedRecord[] = [];

    async save(record: CorteFinishedRecord): Promise<{ success: boolean; message?: string }> {
        await delay(800);
        this.history.unshift(record);
        console.log('[Mock API] Salvando Corte:', record);
        return { success: true, message: 'Sucesso (Mock API)' };
    }

    async getHistory(): Promise<CorteFinishedRecord[]> {
        await delay(800);
        console.log('[Mock API] Lendo Histórico de Corte');
        return [...this.history];
    }
}

class MockSerigrafiaRepository implements ISerigrafiaRepository {
    private history: SerigrafiaFinishedRecord[] = [];

    async save(record: SerigrafiaFinishedRecord): Promise<{ success: boolean; message?: string }> {
        await delay(800);
        this.history.unshift(record);
        console.log('[Mock API] Salvando Serigrafia:', record);
        return { success: true, message: 'Sucesso (Mock API)' };
    }

    async getHistory(): Promise<SerigrafiaFinishedRecord[]> {
        await delay(800);
        console.log('[Mock API] Lendo Histórico de Serigrafia');
        return [...this.history];
    }
}

class MockAcabamentoRepository implements IAcabamentoRepository {
    private history: ExecutionRecord[] = [];

    async save(record: ExecutionRecord): Promise<{ success: boolean; message?: string }> {
        await delay(800);
        this.history.unshift(record);
        console.log('[Mock API] Salvando Acabamento:', record);
        return { success: true, message: 'Sucesso (Mock API)' };
    }

    async getHistory(): Promise<ExecutionRecord[]> {
        await delay(800);
        console.log('[Mock API] Lendo Histórico de Acabamento');
        return [...this.history];
    }
}

class MockLotesRepository implements ILotesRepository {
    private history: ProductionLote[] = [];

    constructor() {
        // Generate some mock data for lotes
        for (let i = 0; i < 10; i++) {
            this.history.push({
                id: `lote-${i}`,
                barcode: `LOT-2603-${String(i).padStart(4, '0')}`,
                corteRecordId: `record-${i}`,
                opNumbers: [`${1000 + i}`, `${2000 + i}`], // Using opNumbers array
                status: i % 3 === 0 ? LoteStatus.EM_COSTURA : LoteStatus.PREPARANDO,
                atados: [],
                createdBy: 'Sistema',
                createdAt: Date.now(),
            });
        }
    }

    async save(record: ProductionLote): Promise<{ success: boolean; message?: string }> {
        await delay(800);
        const index = this.history.findIndex(r => r.id === record.id);
        if (index >= 0) {
            this.history[index] = record; // update if exists
        } else {
            this.history.unshift(record); // add new at the beginning
        }
        console.log('[Mock API] Salvando Lote:', record);
        return { success: true, message: 'Sucesso (Mock API)' };
    }

    async getHistory(): Promise<ProductionLote[]> {
        await delay(800);
        console.log('[Mock API] Lendo Histórico de Lotes');
        return [...this.history];
    }

    async getLotesByOP(opNumber: string): Promise<ProductionLote[]> {
        await delay(800);
        console.log(`[Mock API] Buscando Lotes para OP: ${opNumber}`);
        return this.history.filter(l => l.opNumbers.includes(opNumber));
    }
}

export class MockApiRepository implements IApiRepository {
    public corte = new MockCorteRepository();
    public serigrafia = new MockSerigrafiaRepository();
    public acabamento = new MockAcabamentoRepository();
    public lotes = new MockLotesRepository();
}
