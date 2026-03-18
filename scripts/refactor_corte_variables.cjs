const fs = require('fs');
const path = require('path');

const targetFile = 'c:\\Users\\bruno\\Documents\\Ak digital\\inovaak_apontamentos\\modules\\corte\\CorteModule.tsx';
let content = fs.readFileSync(targetFile, 'utf8');

const replacements = [
  { from: /\bCorteOperation\b/g, to: 'CorteExecucao' },
  { from: /\bexecutions\b/g, to: 'planosCorte' },
  { from: /\bsetExecutions\b/g, to: 'setPlanosCorte' },
  { from: /\bexecutionId\b/g, to: 'planoCorteId' },
  { from: /\bactiveMachineId\b/g, to: 'activePlanoCorteId' },
  { from: /\bsetActiveMachineId\b/g, to: 'setActivePlanoCorteId' },
  { from: /\bhandleStartExecution\b/g, to: 'handleStartPlanoCorte' },
  { from: /\bhandleFinishExecution\b/g, to: 'handleFinishPlanoCorte' },
  { from: /\bhandleDeleteExecution\b/g, to: 'handleDeletePlanoCorte' },
  { from: /\boperations\b/g, to: 'execucoes' },
  { from: /\bupdateOperation\b/g, to: 'updateExecucao' },
  { from: /\bactiveOperationId\b/g, to: 'activeExecucaoId' },
  { from: /\boperationId\b/g, to: 'execucaoIdLocal' },
  { from: /\bopId\b/g, to: 'execId' },
  { from: /\bactiveOp\b/g, to: 'activeExecucao' },
  { from: /\bnewOp\b/g, to: 'newExecucao' },
  { from: /\bnextOp\b/g, to: 'nextExecucao' },
  { from: /\bremainingOps\b/g, to: 'remainingExecucoes' },
  { from: /Excluir Execução/g, to: 'Excluir Plano de Corte' },
  { from: /Deseja excluir esta execução/g, to: 'Deseja excluir este plano de corte' },
  { from: /Execução \$\{/g, to: 'Plano de Corte ${' },
  { from: /\bnewExecution\b/g, to: 'newPlanoCorte' }
];

replacements.forEach(({ from, to }) => {
  content = content.replace(from, to);
});

fs.writeFileSync(targetFile, content, 'utf8');
console.log('CorteModule.tsx updated successfully');
