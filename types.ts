export interface PauseReasonConfig {
  id: string;
  name: string;
  sector: string;
  active?: boolean;
}

// Removed ApplicationType, Machine, and Size enums as they are now dynamic configurations from the backend.

export enum PauseReason {
  REFEICAO = 'Refeição/Descanso',
  MANUTENCAO = 'Manutenção',
  FALTA_MATERIAL = 'Falta de Material',
  BANHEIRO = 'Banheiro',
  REUNIAO = 'Reunião/Treinamento',
  OUTROS = 'Outros'
}

export const OPERATOR_OPTIONS = [
  { value: 'Richard', label: 'Richard' },
  { value: 'Lucas', label: 'Lucas' }
];

export interface PauseEvent {
  id: string;
  startTime: number;
  endTime?: number;
  reason: PauseReason | string;
  observation?: string;
}

export enum OPCategory {
  PADRAO = 'PADRAO',
  REPOSICAO = 'REPOSICAO',
  PERDA = 'PERDA'
}

export interface ProductionContext {
  operatorName: string;
  opNumber: string | string[];
  layoutNumber: string | string[]; // Suporta array para múltiplos layouts
  productName: string;
  applications: string[];
  applicationCustom?: string;
  machine: string | null;
  observations: string;
  category?: OPCategory; // Nova categoria Lean
  parentOpId?: string;    // Referência para OP splitada
}

export interface TaskInput {
  size: string;
  sizeCustom?: string;
  quantity: number;
  productionDetails?: string;
}

export interface ExecutionRecord extends ProductionContext, TaskInput {
  id: string;
  startTime: number;
  endTime: number;
  durationSeconds: number;
  netDurationSeconds: number;
  totalPauseSeconds: number;
  pauses: PauseEvent[];
  date: string;
  isSynced?: boolean;
}

export interface AnalysisResult {
  summary: string;
  efficiencyScore: number;
  suggestions: string[];
}

// --- TIPOS ESPECÍFICOS DE CORTE ---

export interface CorteGridItem {
  id: string;
  product: string;
  size: string;
  ratio: number;
}

export interface CorteBlock {
  id: string;
  name: string;
  items: string[]; // IDs of CorteGridItem
  length: number;
  layers: number;
  colorAllocations?: { color: string; layers: number }[];
}

export interface CorteProductionData {
  operatorName: string;
  requesterName?: string; // Quem criou a execução
  team: string[];
  opNumbers: string[];
  products: string[]; // Nome do produto pai
  selectedParts?: string[]; // Partes específicas selecionadas para esta execução
  type?: 'STANDARD' | 'SIMPLE'; // Definido por operação, não na criação
  materiaPrima?: {
    fabricWidth: number;
    fabricType: 'TUBULAR' | 'RAMADA' | '';
    selectedColors: string[]; // formatted strings "Cor Principal > Variação" ou apenas "Cor Principal"
  };
  grid: CorteGridItem[];
  encaixe: {
    type: 'Manual' | 'CAD' | '';
    efficiency: number;
    margin: number;
  };
  blocks: CorteBlock[];
  observations?: string;
}

export interface CortePauseRecord {
  id: string;
  reason: string;
  startTime: number;
  endTime?: number;
}

export interface CortePhaseExecution {
  startTime: number;
  endTime?: number;
  isPaused: boolean;
  pauses: CortePauseRecord[];
  operators?: string[];
}

export interface CorteSimpleExecution {
  startTime: number;
  endTime?: number;
  isPaused: boolean;
  pauses: CortePauseRecord[];
  part: string;
  quantity: number;
}

export interface CorteExecucao {
  id: string; // ID único da operação gerado pelo crypto.randomUUID()
  type: 'STANDARD' | 'SIMPLE';
  status: 'PLANNED' | 'RISCO' | 'ENFESTO' | 'CORTE' | 'SIMPLE_CUT';
  data: CorteProductionData;
  replenishmentId?: string; // Vinculo com solicitação de reposição
  risco?: {
    startTime: number;
    endTime?: number;
  };
  enfesto?: CortePhaseExecution & {
    confirmedLayers?: number;
  };
  corte?: CortePhaseExecution & {
    cuttersCount: number;
    confirmedPieces?: number;
  };
  simpleCut?: CorteSimpleExecution;
}

export interface CorteMachineSession {
  status: 'IDLE' | 'EXECUTION_SETUP' | 'PLANNED' | 'RISCO' | 'ENFESTO' | 'CORTE' | 'SIMPLE_CUT';
  executionStatus?: 'PLANEJAMENTO' | 'EM_PRODUCAO' | 'FINALIZADA';
  data: CorteProductionData; // Mantém os metadados do container (Produto, OP, Solicitante)
  activeExecucaoId: string | null;
  execucoes: CorteExecucao[];
}

export interface CorteFinishedRecord extends CorteProductionData {
  id: string;
  planoCorteId: string; // Vincula ao container pai
  machine: string;
  date: string;

  riscoStartTime: number;
  riscoEndTime: number;

  enfestoStartTime: number;
  enfestoEndTime: number;
  enfestoPauses: CortePauseRecord[];
  enfestoConfirmedLayers: number;
  enfestoOperators?: string[];

  corteStartTime: number;
  corteEndTime: number;
  cortePauses: CortePauseRecord[];
  corteCuttersCount: number;
  corteConfirmedPieces: number;
  corteOperators?: string[];
  isSynced?: boolean;
}


export interface SerigrafiaProductionData {
  operatorName: string;
  team: string[]; // Nova lista de equipe
  opNumber: string[];
  palletGroup: string[]; // Novo campo de grupo de berço
  observations: string;
  layoutNumber: string[];
  printType: 'SILK_NORMAL' | 'RELEVO';
  printLocations: string[];
  screensCount: number;
  layersCount: number;
  peopleCount: number;
  palletCapacity: number;
}

export interface SerigrafiaRoundRecord {
  id: string;
  number: number;
  startTime: number;
  endTime: number;
  quantity: number;
  isPartial: boolean;
  pauseDurationSeconds: number;
  pauseReasons: string;
}

export interface SerigrafiaPauseRecord {
  id: string;
  reason: string;
  startTime: number;
  endTime?: number;
}

export interface SerigrafiaMachineSession {
  status: 'IDLE' | 'SETUP' | 'RUNNING' | 'POST_INPUT';
  data: SerigrafiaProductionData;
  execution: {
    startTime: number;
    isRoundActive: boolean;
    currentRoundStartTime: number;
    isPaused: boolean;
    pauses: SerigrafiaPauseRecord[];
    rounds: SerigrafiaRoundRecord[];
  };
}

export interface SerigrafiaFinishedRecord extends SerigrafiaProductionData {
  id: string; // O ID QUE FAZ O VÍNCULO
  sequencialExecucao?: string; // EXEC - SEQUENCIAL 4 DIGITOS 0000 - MÊS - ANO
  machine: string;
  startTime: number;
  endTime: number;
  qtyProduced: number;
  durationSeconds: number;
  netDurationSeconds: number;
  totalPauseSeconds: number;
  pauses: SerigrafiaPauseRecord[];
  rounds: SerigrafiaRoundRecord[];
  date: string;
  isSynced?: boolean;
}

// --- TIPOS ESPECÍFICOS DE LOTES ---

export enum LoteStatus {
  PREPARANDO = 'PREPARANDO',
  LIBERADO_COSTURA = 'LIBERADO_COSTURA',
  EM_COSTURA = 'EM_COSTURA',
  CONCLUIDO = 'CONCLUIDO'
}

export interface Atado {
  id: string; // ID único do atado
  barcode: string; // Ex: ATD-OP102-001
  opNumber: string; // OP à qual este atado pertence
  layoutNumber: string; // Layout específico (opcional/livre no momento)
  color: string; // Cor herdada do corte ou do produto
  size: string; // Tamanho (P, M, G, etc)
  quantity: number; // Quantidade de peças no atado
  status: 'DISPONIVEL' | 'EM_USO' | 'CONCLUIDO';
}

export interface CorteReplenishmentRequest {
  id: string;
  corteRecordId: string;
  opNumber: string;
  productNames: string[];
  color: string;
  size: string;
  quantity: number;
  part: 'COMPLETA' | string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  requestedBy: string;
  createdAt: number;
}

export interface ProductionLote {
  id: string; // ID único do lote (geralmente gerado na criação)
  barcode: string; // Código de barras do lote (ex: LOT-2026-001)
  corteRecordId: string; // Vinculo com a execução original
  opNumbers: string[]; // OPs vinculadas (pode ser mais de uma se for OPC)
  status: LoteStatus;
  atados: Atado[];
  createdBy: string;
  createdAt: number;
}
