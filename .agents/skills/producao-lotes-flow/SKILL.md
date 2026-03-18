---
name: producao-lotes-flow
description: Fluxo do módulo de Lotes, Hub Central da Produção, e transição do Corte. Visão baseada em Lean Manufacturing.
---

# Fluxo de Produção: Setor de Lotes (Hub Central)

O setor de Lotes atua como o **Supermercado (Kitting Area)** e o **Ponto de Desacoplamento** no fluxo de valor. Na ótica do Lean Manufacturing, este setor é crucial para garantir o fluxo contínuo (One-Piece Flow adaptado para lotes/atados), qualidade na origem (Jidoka) através da auditoria, e redução de setups nas áreas subsequentes (Costura, Embalagem).

## 1. Glossário e Nomenclaturas

Para alinhamento de domínios, as seguintes nomenclaturas devem ser refletidas no sistema:

- **Plano de Corte** (antiga "Execução" no módulo Corte): Agrupamento de diferentes OPs (Ordens de Produção) otimizado por produto/modelo e matéria-prima, permitindo o enfesto de itens similares mesmo em produtos diferentes (ex: Polo Piquet e Polo PV com a mesma modelagem).
- **Execução** (antiga "Operação de Corte"): Sub-tarefa contida dentro de um Plano de Corte, enviada iterativamente para o setor de Lotes.
- **Lote de Produção**: Agrupador físico (Caixote hortifruti preto) preparado pelo setor de Lotes. Contém todos os materiais necessários para a produção dos produtos contidos (exceto linha/fio).
- **Atado**: Contido dentro do Lote de Produção. Composto estritamente por *um tamanho*, *um layout* e sua *quantidade*.

## 2. O Papel do Setor de Lotes (Lean Perspective)

1. **Auditoria e Qualidade na Origem**: Ao receber uma "Execução" finalizada pelo Corte, o setor confere as quantidades exatas de cores, tamanhos e modelos (ex: se o corte diz que finalizou 1000 peças). Quaisquer desvios são identificados imediatamente antes de contaminar as próximas etapas.
2. **Kitting e Preparação (Supermarket)**: Distribuição das quantidades batidas para as suas respectivas **Ordens de Produção (OP)**. A montagem dos "Lotes de Produção" garante que as costureiras (e terceirizados) não percam tempo (waste of motion/waiting) procurando aviamentos. O "kit" (Lote) está 100% completo, minimizando interrupções.
   - *Funcionalidade do Sistema*: O sistema deve fornecer uma **Sugestão Inteligente de Atados** (distribuição automática das quantidades batidas) para acelerar a montagem dos lotes pelo operador, exigindo apenas a conferência e confirmação visual.
3. **Métrica de Desempenho (Apontamento)**: O apontamento de Lotes mede a *capacidade de criação e montagem de lotes* (Lead Time de montagem). O tempo contabiliza desde o início da contagem (auditoria da Execução) até a amarração do último atado e a identificação do caixote.
   - *Ausência de Bipagem*: O chão de fábrica não opera com leitores de código de barras. Toda a interação e apontamento no tablet deve ser otimizada para toques rápidos e confirmação em tela.

## 3. Estrutura de Relacionamento

- Uma **Ordem de Produção (OP)** é o espelho de um **Pedido de Venda**.
- Um **Plano de Corte** agrupa várias OPs.
- O Plano de Corte possui várias **Execuções** (fracionando o trabalho).
- A auditoria da Execução gera a distribuição por OP.
- Uma OP possui múltiplos **Lotes de Produção**.
- Um Lote de Produção possui múltiplos **Atados**.

## 4. Terreno Preparado para as Próximas Etapas

Com a padronização e o kitting exato no Lote de Produção, o fluxo downstream obedece à lógica Pull (Puxada):
- **Costura / Terceirizados**: Recebem um caixote (Lote) confiável. O apontamento downstream será feito **obrigatoriamente por Lote** de uma única vez, e não atado por atado. O apontamento se restringirá a tempos de operação daquele Lote e paradas, eliminando o micro-gerenciamento de apontamentos por centenas de atados.
- **Qualidade e Embalagem**: Receberão lotes pré-consolidados e validados, trabalhando na inspeção final e empacotamento do espelho inicial do Pedido.

---
**Regra de Arquitetura**: 
- Sempre valide a integridade do "Kitting" ao gerar um Lote de Produção digitalmente. O registro no banco deve espelhar o atado físico (Produto, Tamanho, Layout e Quantidade) rigorosamente.
- Omitir e evitar qualquer referência a "QR Code Scanner" ou "Barcode Reader" nas UIs de apontamento. Focar em cards clicáveis grandes (touch-friendly).
