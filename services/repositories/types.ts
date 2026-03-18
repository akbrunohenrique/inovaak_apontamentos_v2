import { CorteFinishedRecord, SerigrafiaFinishedRecord, ExecutionRecord, ProductionLote } from '../../types';

export interface IRepository<T> {
    save(record: T): Promise<{ success: boolean; message?: string }>;
    getHistory(): Promise<T[]>;
}

export interface ICorteRepository extends IRepository<CorteFinishedRecord> { }
export interface ISerigrafiaRepository extends IRepository<SerigrafiaFinishedRecord> { }
export interface IAcabamentoRepository extends IRepository<ExecutionRecord> { }

export interface ILotesRepository extends IRepository<ProductionLote> {
    getLotesByOP(opNumber: string): Promise<ProductionLote[]>;
}

export interface IApiRepository {
    corte: ICorteRepository;
    serigrafia: ISerigrafiaRepository;
    acabamento: IAcabamentoRepository;
    lotes: ILotesRepository;
}
