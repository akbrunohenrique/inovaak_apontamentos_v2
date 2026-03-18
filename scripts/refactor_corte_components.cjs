const fs = require('fs');
const path = require('path');

const componentsDir = 'c:\\Users\\bruno\\Documents\\Ak digital\\inovaak_apontamentos\\modules\\corte\\components';
const files = fs.readdirSync(componentsDir).filter(f => f.endsWith('.tsx'));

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
  { from: /\bnewExecution\b/g, to: 'newPlanoCorte' },
  { from: /Painel da Execução/g, to: 'Painel do Plano de Corte' },
  { from: /Finalizar Execução/g, to: 'Finalizar Plano de Corte' },
  { from: /Dados da Execução/g, to: 'Dados do Plano de Corte' },
  { from: /Operação #/g, to: 'Execução #' },
  { from: /Nova Operação/g, to: 'Nova Execução' },
  { from: /Operações em andamento/g, to: 'Execuções em andamento' },
  { from: /operações em andamento/g, to: 'execuções em andamento' },
  { from: /Nenhuma operação concluída/g, to: 'Nenhuma execução concluída' },
  { from: /Nenhuma operação/g, to: 'Nenhuma execução' },
  { from: /Execução selecionada:/g, to: 'Plano de Corte selecionado:' },
  { from: /Nova Execução de Corte/g, to: 'Novo Plano de Corte' },
  { from: /Selecione a execução de corte/g, to: 'Selecione o plano de corte' },
  { from: /Nenhuma execução nesta etapa/g, to: 'Nenhum plano de corte nesta etapa' },
  { from: /Tempo de Execução/g, to: 'Tempo de Execução' },  // leave unchanged manually or skip since it matches earlier logic
  { from: /Buscar por OP, Operador ou Execução/g, to: 'Buscar por OP, Operador ou Plano de Corte' },
  { from: /Nº de Cortadores na Execução/g, to: 'Nº de Cortadores no Plano' },
  { from: /onDeleteExecution/g, to: 'onDeletePlanoCorte' },
  { from: /onResumeOperation/g, to: 'onResumeExecucao' },
  { from: /uma execução/g, to: 'um plano de corte' },
  { from: /esta execução\?/g, to: 'este plano de corte?' },
  { from: /encerrar a execução/g, to: 'encerrar o plano de corte' },
  { from: /Nenhuma nova operação/g, to: 'Nenhuma nova execução' }
];

files.forEach(file => {
  const filePath = path.join(componentsDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  replacements.forEach(({ from, to }) => {
    content = content.replace(from, to);
  });

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${file}`);
  }
});

console.log('All components updated successfully');
