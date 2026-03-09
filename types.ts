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

export interface ProductionContext {
  operatorName: string;
  opNumber: string | string[];
  layoutNumber: string | string[]; // Suporta array para múltiplos layouts
  productName: string;
  applications: string[];
  applicationCustom?: string;
  machine: string | null;
  observations: string;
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

export interface CorteOperation {
  id: string; // ID único da operação gerado pelo crypto.randomUUID()
  type: 'STANDARD' | 'SIMPLE';
  status: 'PLANNED' | 'RISCO' | 'ENFESTO' | 'CORTE' | 'SIMPLE_CUT';
  data: CorteProductionData;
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
  activeOperationId: string | null;
  operations: CorteOperation[];
}

export interface CorteFinishedRecord extends CorteProductionData {
  id: string;
  executionId: string; // Vincula ao container pai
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
