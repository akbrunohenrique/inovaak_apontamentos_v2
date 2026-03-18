import { MockApiRepository } from './MockRepository';
import { IApiRepository } from './types';

// Exportamos a instância única (Singleton) da API simulada
export const API: IApiRepository = new MockApiRepository();
