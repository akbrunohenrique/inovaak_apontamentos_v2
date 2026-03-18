import { ExecutionRecord, SerigrafiaFinishedRecord, CorteFinishedRecord } from "../types";

// =============================================================================================
// CONFIGURAÇÃO DA API
// =============================================================================================
// Certifique-se que esta URL é a da implantação "Web App" com acesso "Anyone" (Qualquer pessoa)
const RAW_URL = 'https://script.google.com/macros/s/AKfycby_-XdNsWYWAkQC36asaDYk6LHjH_0wEF-WfZseunX5wvRbLmHhu8PJqN1IvwHbIeZX4w/exec';
const APPS_SCRIPT_URL = RAW_URL.trim();

/**
 * Formata um timestamp (milissegundos) para uma string de hora legível (HH:mm:ss).
 * Utiliza o fuso horário de São Paulo.
 */
const formatTime = (ts: number) => {
  if (!ts) return '--:--:--';
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'America/Sao_Paulo'
  }).format(new Date(ts));
};

/**
 * Prepara a lista unificada de pausas para envio.
 */
export interface RecordWithPauses {
  id?: string;
  operatorName?: string;
  machine?: string | null;
  opNumber?: string | string[];
  team?: string[];
  pauses?: { startTime?: number; endTime?: number; reason?: string }[];
}

const preparePauseList = (record: RecordWithPauses, sector: string) => {
  if (!record.pauses || !Array.isArray(record.pauses) || record.pauses.length === 0) return [];

  return record.pauses.map((p) => {
    const start = p.startTime || Date.now();
    const end = p.endTime || Date.now();
    const duration = Math.floor((end - start) / 1000);

    return {
      'ID_VINCULO': record.id || '',
      'CÓDIGO DE EXECUÇÃO': '', // Preenchido no script
      'SETOR': sector,
      'OPERADOR': record.operatorName || '',
      'DATA': new Date(start).toISOString().split('T')[0],
      'INICIO PAUSA': formatTime(start),
      'FIM PAUSA': formatTime(end),
      'DURAÇÃO PAUSA': duration,
      'MOTIVO': p.reason || ''
    };
  });
};

/**
 * Prepara a lista detalhada de rodadas (Serigrafia).
 */
const prepareRoundsList = (record: SerigrafiaFinishedRecord) => {
  if (!record.rounds || !Array.isArray(record.rounds) || record.rounds.length === 0) return [];

  return record.rounds.map((r) => {
    const duration = Math.floor((r.endTime - r.startTime) / 1000);
    return {
      linkId: record.id || '',
      machine: record.machine || '',
      op: record.opNumber || '',
      operator: record.operatorName || '',
      roundNumber: r.number || 0,
      startTime: formatTime(r.startTime),
      endTime: formatTime(r.endTime),
      quantity: r.quantity || 0,
      duration: duration,
      pauseDuration: r.pauseDurationSeconds || 0,
      pauseReasons: r.pauseReasons || ''
    };
  });
};

/**
 * Sincroniza um registro do setor de ACABAMENTO.
 */
export const syncToGoogleSheet = async (record: ExecutionRecord): Promise<{ success: boolean, message?: string }> => {
  // Resumo textual das pausas
  const pauseSummary = record.pauses && record.pauses.length > 0 ? record.pauses.map(p => {
    const durSeconds = p.endTime ? Math.floor((p.endTime - p.startTime) / 1000) : 0;
    const m = Math.floor(durSeconds / 60);
    const s = durSeconds % 60;
    return `${p.reason} (${m}m ${s}s)`;
  }).join('; ') : '';

  // Aplicações
  const appList = record.applications || [];
  const applicationName = appList.length > 0
    ? appList.map(app => app === 'Outras' || app.toLowerCase() === 'outras' ? (record.applicationCustom || 'Outras') : app).join(' + ')
    : '';

  // Layouts
  const layoutValue = Array.isArray(record.layoutNumber)
    ? record.layoutNumber.join(', ')
    : (record.layoutNumber || '');

  // Payload Planificado com as colunas exatas solicitadas
  const payloadData = {
    'ID': record.id || '',
    'CÓDIGO DE EXECUÇÃO [ACA - SEQUENCIAL 4 DIGITOS 0001 - MÊS - ANO]': '', // A ser preenchido pelo script
    'DATA': record.date || new Date().toISOString().split('T')[0],
    'HORA INICIO': formatTime(record.startTime),
    'HORA FIM': formatTime(record.endTime),
    'TEMPO LIQUIDO DE EXECUÇÃO': record.netDurationSeconds || 0,
    'TEMPO LÍQUIDO DE PAUSA': record.totalPauseSeconds || 0,
    'OPERADOR': record.operatorName || '',
    'OP': Array.isArray(record.opNumber) ? record.opNumber.join(', ') : (record.opNumber || ''),
    'LAYOUT': layoutValue,
    'PRODUTO': record.productName || '',
    'MÁQUINA': record.machine || '',
    'OPERAÇÃO': applicationName,
    'TAMANHO': record.size || '',
    'QUANTIDADE': record.quantity || 0,
    'OBSERVAÇÕES': [record.observations, record.productionDetails, pauseSummary ? `Pausas: ${pauseSummary}` : ''].filter(Boolean).join(' | ') || ''
  };

  return sendToScript({
    sector: 'ACABAMENTO',
    ...payloadData,
    pausesList: preparePauseList(record, 'ACABAMENTO')
  });
};

/**
 * Sincroniza um registro do setor de SERIGRAFIA.
 */
export const syncSerigrafiaToGoogleSheet = async (record: SerigrafiaFinishedRecord): Promise<{ success: boolean, message?: string }> => {

  const roundsPayload = record.rounds.map(r => ({
    'ID': record.id,
    'CODIGO EXECUÇÃO [SER - SEQUENCIAL DE QUATRO DIGITOS(0000) - MÊS - ANO]': '', // Preenchido no script
    'CODIGO RODADA [CODIGO EXECUÇÃO MAIS(-) N° SEQUÊNCIAL DE RODADA]': '', // Preenchido no script
    'DATA': new Date(record.startTime).toISOString().split('T')[0],
    'HORA INÍCIO RODADA': formatTime(r.startTime),
    'HORA FIM RODADA': formatTime(r.endTime),
    'TEMPO LÍQUIDO DE RODADA (s)': Math.floor((r.endTime - r.startTime) / 1000) - r.pauseDurationSeconds,
    'TEMPO LÍQUIDO DE PAUSA (s)': r.pauseDurationSeconds,
    'EQUIPE': [record.operatorName, ...record.team].join(', '),
    'OP': Array.isArray(record.opNumber) ? record.opNumber.join(', ') : (record.opNumber || ''),
    'LAYOUT': Array.isArray(record.layoutNumber) ? record.layoutNumber.join(', ') : (record.layoutNumber || ''),
    'LOCAIS DE ESTAMPAS': Array.isArray(record.printLocations) ? record.printLocations.join(', ') : '',
    'TIPO DE ESTAMPAS': record.printType,
    'GRUPO DE BERÇO': Array.isArray(record.palletGroup) ? record.palletGroup.join(', ') : (record.palletGroup || ''),
    'N° BERÇO': record.palletCapacity,
    'N° TELAS': record.screensCount,
    'N° DEMÃOS': record.layersCount,
    'N° PESSOAS': record.peopleCount,
    'N° SEQUÊNCIAL DE RODADA': r.number,
    'QUANTIDADE REAL POR RODADA': r.quantity,
    'OBSERVAÇÕES': record.observations
  }));

  return sendToScript({
    action: 'UPSERT_ROUNDS',
    rounds: roundsPayload,
    pausesList: preparePauseList(record, 'SERIGRAFIA')
  });
};

/**
 * Sincroniza um registro do setor de CORTE.
 */
export const syncCorteToGoogleSheet = async (record: CorteFinishedRecord): Promise<{ success: boolean, message?: string }> => {
  const formatDuration = (start: number, end: number) => {
    const durSeconds = Math.floor((end - start) / 1000);
    const h = Math.floor(durSeconds / 3600);
    const m = Math.floor((durSeconds % 3600) / 60);
    const s = durSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const calculateTotalPauses = (pauses: { startTime?: number; endTime?: number }[]) => {
    let total = 0;
    if (Array.isArray(pauses)) {
      pauses.forEach(p => {
        const start = p.startTime || 0;
        const end = p.endTime || start;
        total += Math.floor((end - start) / 1000);
      });
    }
    return total;
  };

  const enfestoPauseSeconds = calculateTotalPauses(record.enfestoPauses);
  const cortePauseSeconds = calculateTotalPauses(record.cortePauses);

  const payload = {
    sector: 'CORTE',
    id: record.id || '',
    date: record.date || new Date().toISOString().split('T')[0],
    machine: record.machine || '',
    operator: record.operatorName || '',
    team: (record.team || []).join(', '),
    op: (record.opNumbers || []).join(', ') || '',
    product: (record.products || []).join(', ') || '',

    // Risco
    riscoStartTime: formatTime(record.riscoStartTime),
    riscoEndTime: formatTime(record.riscoEndTime),
    riscoDuration: formatDuration(record.riscoStartTime, record.riscoEndTime),

    // Encaixe
    encaixeType: record.encaixe.type || '',
    encaixeEfficiency: record.encaixe.efficiency || 0,
    encaixeMargin: record.encaixe.margin || 0,
    encaixeWidth: record.materiaPrima?.fabricWidth || 0,

    // Blocos
    blocks: JSON.stringify(record.blocks || []),
    totalLayers: record.blocks?.reduce((acc, b) => acc + b.layers, 0) || 0,
    totalPieces: record.blocks?.reduce((acc, b) => {
      const blockItems = record.grid.filter(g => b.items.includes(g.id));
      const blockRatioSum = blockItems.reduce((sum, item) => sum + item.ratio, 0);
      const multiplier = record.materiaPrima?.fabricType === 'TUBULAR' ? 2 : 1;
      return acc + (blockRatioSum * b.layers * multiplier);
    }, 0) || 0,
    observations: record.observations || '',

    // Enfesto
    enfestoStartTime: formatTime(record.enfestoStartTime),
    enfestoEndTime: formatTime(record.enfestoEndTime),
    enfestoDuration: formatDuration(record.enfestoStartTime, record.enfestoEndTime),
    enfestoPauseTime: enfestoPauseSeconds,
    enfestoConfirmedLayers: record.enfestoConfirmedLayers || 0,

    // Corte
    corteStartTime: formatTime(record.corteStartTime),
    corteEndTime: formatTime(record.corteEndTime),
    corteDuration: formatDuration(record.corteStartTime, record.corteEndTime),
    cortePauseTime: cortePauseSeconds,
    corteCuttersCount: record.corteCuttersCount || 1,
    corteConfirmedPieces: record.corteConfirmedPieces || 0,

    // Grid
    grid: (record.grid || []).map(g => `${g.id}::${g.product}::${g.size}::${g.ratio}`).join(' | '),

    // Pauses
    pausesList: [
      ...preparePauseList({ id: record.id, machine: record.machine, opNumber: (record.opNumbers || []).join(', '), operatorName: record.team && record.team.length > 0 ? `${record.operatorName} (+ ${record.team.join(', ')})` : record.operatorName, pauses: record.enfestoPauses }, 'CORTE_ENFESTO'),
      ...preparePauseList({ id: record.id, machine: record.machine, opNumber: (record.opNumbers || []).join(', '), operatorName: record.team && record.team.length > 0 ? `${record.operatorName} (+ ${record.team.join(', ')})` : record.operatorName, pauses: record.cortePauses }, 'CORTE_CORTE')
    ]
  };

  return sendToScript(payload);
};

/**
 * Busca o histórico de CORTE da planilha.
 */
export const fetchCorteHistory = async (): Promise<CorteFinishedRecord[]> => {
  if (APPS_SCRIPT_URL.includes('SUA_URL')) {
    console.warn("URL do Script não configurada.");
    return [];
  }

  try {
    const url = `${APPS_SCRIPT_URL}?action=getCorteHistory&t=${Date.now()}`;
    console.log("🔍 [SHEET_SERVICE] Buscando histórico em:", url);

    const response = await fetch(url, { redirect: 'follow' });

    if (!response.ok) {
      throw new Error(`Erro HTTP: ${response.status} ${response.statusText}`);
    }

    const text = await response.text();
    console.log("📄 [SHEET_SERVICE] Resposta bruta recebida:", text.substring(0, 100) + "...");

    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      throw new Error("A resposta da planilha não é um JSON válido. Verifique se o script está publicado corretamente.");
    }

    if (data && Array.isArray(data)) {
      console.log(`✅ [SHEET_SERVICE] ${data.length} registros encontrados.`);
      return data.map((row: Record<string, any>) => ({
        id: String(row.id || ''),
        planoCorteId: String(row.executionId || row.machine || ''),
        machine: String(row.machine || ''),
        date: String(row.date || ''),
        operatorName: String(row.operator || ''),
        team: row.team ? String(row.team).split(',').map((s: string) => s.trim()).filter(Boolean) : [],
        opNumbers: row.op ? String(row.op).split(',').map((s: string) => s.trim()).filter(Boolean) : [],
        products: row.product ? String(row.product).split(',').map((s: string) => s.trim()).filter(Boolean) : [],
        type: (row.type || 'STANDARD') as 'STANDARD' | 'SIMPLE',

        riscoStartTime: 0,
        riscoEndTime: 0,

        enfestoStartTime: 0,
        enfestoEndTime: 0,
        enfestoPauses: [],
        enfestoConfirmedLayers: Number(row.enfestoConfirmedLayers) || 0,

        corteStartTime: 0,
        corteEndTime: 0,
        cortePauses: [],
        corteCuttersCount: Number(row.corteCuttersCount) || 1,
        corteConfirmedPieces: Number(row.corteConfirmedPieces) || 0,

        grid: row.grid ? String(row.grid).split('|').map((s: string) => {
          const parts = s.split('::');
          if (parts.length === 4) {
            return { id: parts[0], product: parts[1], size: parts[2], ratio: Number(parts[3]) || 0 };
          } else if (parts.length === 2) {
            // Legacy format: size:ratio
            return { id: crypto.randomUUID(), product: 'Desconhecido', size: parts[0]?.trim() || '', ratio: Number(parts[1]) || 0 };
          }
          const [size, ratio] = s.split(':');
          return { id: crypto.randomUUID(), product: 'Desconhecido', size: size?.trim() || '', ratio: Number(ratio) || 0 };
        }) : [],

        materiaPrima: {
          fabricWidth: Number(row.encaixeWidth) || 0,
          fabricType: 'TUBULAR',
          selectedColors: []
        },

        encaixe: {
          type: String(row.encaixeType || '') as "" | "Manual" | "CAD",
          efficiency: Number(row.encaixeEfficiency) || 0,
          margin: Number(row.encaixeMargin) || 0
        },

        blocks: row.blocks ? JSON.parse(String(row.blocks)) : [],
        observations: String(row.observations || ''),

        isSynced: true
      }));
    }
    return [];
  } catch (error) {
    console.error("❌ [SHEET_SERVICE] Erro ao buscar histórico:", error);
    throw error;
  }
};

/**
 * Busca o histórico de ACABAMENTO da planilha.
 */
export const fetchAcabamentoHistory = async (): Promise<ExecutionRecord[]> => {
  if (APPS_SCRIPT_URL.includes('SUA_URL')) {
    console.warn("URL do Script não configurada.");
    return [];
  }

  try {
    const url = `${APPS_SCRIPT_URL}?action=getAcabamentoHistory&t=${Date.now()}`;
    console.log("🔍 [SHEET_SERVICE] Buscando histórico de acabamento em:", url);

    const response = await fetch(url, { redirect: 'follow' });

    if (!response.ok) {
      throw new Error(`Erro HTTP: ${response.status} ${response.statusText}`);
    }

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      throw new Error("A resposta da planilha não é um JSON válido.");
    }

    if (data && Array.isArray(data)) {
      return data.map((row: Record<string, any>) => ({
        id: String(row['ID'] || row.id || ''),
        date: String(row['DATA'] || row.date || ''),
        startTime: 0,
        endTime: 0,
        operatorName: String(row['OPERADOR'] || row.operator || ''),
        opNumber: (row['OP'] || row.op) ? String(row['OP'] || row.op).split(',').map(s => s.trim()) : [],
        layoutNumber: (row['LAYOUT'] || row.layout) ? String(row['LAYOUT'] || row.layout).split(',').map(s => s.trim()) : [],
        productName: String(row['PRODUTO'] || row.product || ''),
        machine: String(row['MÁQUINA'] || row.machine || ''),
        applications: (row['OPERAÇÃO'] || row.application) ? [String(row['OPERAÇÃO'] || row.application)] : [],
        applicationCustom: '', // Campo obrigatório
        size: String(row['TAMANHO'] || row.size || ''),
        quantity: Number(row['QUANTIDADE'] || row.quantity) || 0,
        durationSeconds: Number(row['TEMPO LIQUIDO DE EXECUÇÃO'] || row.totalTime) || 0,
        netDurationSeconds: Number(row['TEMPO LIQUIDO DE EXECUÇÃO'] || row.netTime) || 0,
        totalPauseSeconds: Number(row['TEMPO LÍQUIDO DE PAUSA'] || row.pauseTime) || 0,
        pauses: [],
        observations: String(row['OBSERVAÇÕES'] || row.obs || ''),
        isSynced: true
      }));
    }
    return [];
  } catch (error) {
    console.error("❌ [SHEET_SERVICE] Erro ao buscar histórico de acabamento:", error);
    throw error;
  }
};

/**
 * Busca o histórico de SERIGRAFIA da planilha.
 */
export const fetchSerigrafiaHistory = async (): Promise<SerigrafiaFinishedRecord[]> => {
  if (APPS_SCRIPT_URL.includes('SUA_URL')) {
    console.warn("URL do Script não configurada.");
    return [];
  }

  try {
    const url = `${APPS_SCRIPT_URL}?action=getSerigrafiaHistory&t=${Date.now()}`;
    console.log("🔍 [SHEET_SERVICE] Buscando histórico de serigrafia em:", url);

    const response = await fetch(url, { redirect: 'follow' });

    if (!response.ok) {
      throw new Error(`Erro HTTP: ${response.status} ${response.statusText}`);
    }

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      throw new Error("A resposta da planilha não é um JSON válido.");
    }

    if (data && Array.isArray(data)) {
      return data.map((row: Record<string, any>) => ({
        id: String(row['ID'] || row.id || ''),
        date: String(row['DATA'] || row.date || ''),
        startTime: 0,
        endTime: 0,
        machine: String(row.machine || ''),
        operatorName: String(row['EQUIPE'] || row.operator || '').split(',')[0] || '',
        team: (row['EQUIPE'] || row.team) ? String(row['EQUIPE'] || row.team).split(',').slice(1).map((s: string) => s.trim()).filter(Boolean) : [],
        opNumber: (row['OP'] || row.op) ? String(row['OP'] || row.op).split(',').map((s: string) => s.trim()).filter(Boolean) : [],
        layoutNumber: (row['LAYOUT'] || row.layout) ? String(row['LAYOUT'] || row.layout).split(',').map(s => s.trim()) : [],
        palletGroup: (row['GRUPO DE BERÇO'] || row.grupoBerco) ? String(row['GRUPO DE BERÇO'] || row.grupoBerco).split(',').map(s => s.trim()) : [],
        printLocations: (row['LOCAIS DE ESTAMPAS'] || row.locations) ? String(row['LOCAIS DE ESTAMPAS'] || row.locations).split(',').map(s => s.trim()) : [],
        printType: ((row['TIPO DE ESTAMPAS'] || row.printType) === 'RELEVO' ? 'RELEVO' : 'SILK_NORMAL') as "SILK_NORMAL" | "RELEVO",
        qtyProduced: Number(row['QUANTIDADE REAL POR RODADA'] || row.quantity) || 0,
        palletCapacity: Number(row['N° BERÇO'] || row.palletCap) || 0,
        screensCount: Number(row['N° TELAS'] || row.screens) || 0,
        layersCount: Number(row['N° DEMÃOS'] || row.layers) || 0,
        peopleCount: Number(row['N° PESSOAS'] || row.people) || 0,
        durationSeconds: Number(row['TEMPO LÍQUIDO DE RODADA (s)'] || row.totalTime) || 0,
        netDurationSeconds: Number(row['TEMPO LÍQUIDO DE RODADA (s)'] || row.netTime) || 0,
        totalPauseSeconds: Number(row['TEMPO LÍQUIDO DE PAUSA (s)'] || row.pauseTime) || 0,
        pauses: [],
        rounds: [],
        observations: String(row['OBSERVAÇÕES'] || row.obs || ''),
        isSynced: true
      }));
    }
    return [];
  } catch (error) {
    console.error("❌ [SHEET_SERVICE] Erro ao buscar histórico de serigrafia:", error);
    throw error;
  }
};

/**
 * Envia para o Google Apps Script.
 */
const sendToScript = async (payload: Record<string, unknown>) => {
  if (APPS_SCRIPT_URL.includes('SUA_URL')) {
    alert("ERRO: URL do Script não configurada.");
    return { success: false };
  }

  // LOG DE DEBUG: Abra o Console do Navegador (F12) para ver este objeto
  console.log("📤 [SHEET_SERVICE] Enviando payload:", payload);

  try {
    const response = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors', // OBRIGATÓRIO para enviar ao Google Script
      headers: {
        'Content-Type': 'text/plain', // OBRIGATÓRIO ser text/plain para evitar Preflight OPTIONS
      },
      body: JSON.stringify({ action: 'UPSERT', ...payload }),
    });

    // Em mode 'no-cors', não conseguimos ler o status da resposta (é opaco).
    // Assumimos sucesso se o fetch não lançar erro de rede.
    console.log("✅ [SHEET_SERVICE] Requisição finalizada (no-cors). Verifique a planilha.");
    return { success: true };
  } catch (error: any) {
    console.error("❌ [SHEET_SERVICE] Erro de rede:", error);
    return { success: false, message: 'Erro de conexão.' };
  }
};
