# Lógica de Funcionamento por Setor - APTTO

Este documento descreve as regras de negócio e fluxos de execução para os módulos de Serigrafia, Corte e Acabamento.

---

## 1. Serigrafia (Estamparia)
**Conceito Central:** Produção baseada em ciclos repetitivos (Rodadas).

- **Unidade de Trabalho:** Rodada (Round).
- **Fluxo de Execução:**
    1. **Setup:** Definição de OP, Layout, Telas, Passadas e Berços.
    2. **Rodada:** Início do cronômetro -> Produção de uma quantidade X -> Finalização.
    3. **Registro:** O sistema calcula o tempo líquido (subtraindo pausas) e a produtividade (peças/hora).
- **Características:** O setup é feito uma vez e a execução é repetida em várias rodadas até concluir a OP.

---

## 2. Corte (Sala de Corte)
**Conceito Central:** Fluxo baseado em **Execuções** que agrupam múltiplas operações de corte.

### 2.1. Criação de Execução (Container)
A Execução é a unidade organizacional. Ela agrupa as informações de identificação e pode conter N operações de corte dentro dela.

- **Cadastro da Execução:**
    1. **Identificação do Criador:** O usuário se identifica como solicitante/criador da execução.
    2. **Ordens de Produção:** Informa uma ou mais OPs vinculadas.
    3. **Produto(s):** Seleciona o(s) produto(s) que serão executados.
    4. **Confirmação:** Ao confirmar, a execução é criada e aparece no Dashboard como um card.

### 2.2. Operações de Corte (Dentro da Execução)
Ao entrar em uma execução, o usuário pode iniciar quantas operações de corte forem necessárias:

#### 2.2.1. Corte Padrão (Complexo)
- **Unidade de Trabalho:** Risco/Marcador.
- **Fluxo Obrigatório:** `Risco` → `Enfesto` → `Corte`.
- **Regras de Repetição:**
    - Uma única OP pode gerar múltiplos Riscos devido a:
        - **Limitação Física:** O comprimento da mesa não comporta todas as peças de uma vez.
        - **Matéria-Prima:** Diferentes cores ou tipos de tecido (ex: Frente/Costa em Preto, Manga em Branco).
- **Registro:** O tempo é rastreado individualmente em cada uma das 3 etapas para compor o custo real do corte.

#### 2.2.2. Corte Expresso (Simples)
- **Conceito:** Destinado a partes que não exigem o fluxo pesado (ex: Golas, Punhos).
- **Fluxo:** Seleção da Parte → Informar Quantidade → Iniciar Cronômetro → Finalizar.
- **Objetivo:** Agilidade na coleta de dados para itens de baixo valor agregado ou processos rápidos.

### 2.3. Ciclo de Vida da Execução
1. O usuário **cria** a execução informando OPs e Produtos.
2. Ao acessar a execução, vê um **painel interno** com histórico de operações já concluídas e a opção de **iniciar uma nova operação** (Padrão ou Expresso).
3. Cada operação concluída gera um registro individual no histórico, vinculado ao ID da execução.
4. O usuário pode **encerrar** a execução quando não houver mais operações pendentes.

---

## 3. Acabamento (Finalização)
**Conceito Central:** Processamento por Atados com troca rápida de contexto.

- **Unidade de Trabalho:** Atado (Bundle).
- **Fluxo de Execução:**
    1. **Primeiro Atado:** Cadastro completo (OP, Produto, Layout, Tamanho e Quantidade).
    2. **Execução:** Início -> Pausas (se houver) -> Finalização (Amarrar Atado).
    3. **Próximo Atado (Troca Rápida):** 
        - Se for o mesmo Produto/Layout: O usuário altera apenas **Tamanho e Quantidade**.
        - O sistema mantém o vínculo com a OP e o histórico anterior.
- **Objetivo:** Reduzir o tempo de tela do operador entre um atado e outro, focando na produtividade.

---

*Última atualização: 06/03/2026*