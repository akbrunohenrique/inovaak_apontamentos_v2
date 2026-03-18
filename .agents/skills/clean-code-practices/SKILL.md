---
name: clean-code-practices
description: Padrões de código limpo, tipagem estrita (sem 'any'), boas práticas de manutenção e estrutura de componentes.
---

# Padrões de Qualidade de Código e Boas Práticas

Esta skill define os padrões estritos obrigatórios para a escrita de código no projeto, visando garantir que ele seja legível, focado na fácil compreensão e altamente manutenível.

## 1. Tipagem Estrita e Segurança (TypeScript)
O TypeScript existe para ser utilizado a nosso favor. Burlar a tipagem introduz imprevisibilidade e quebra a segurança de refatorações futuras.
- **PROIBIDO O USO DE `any`**: NUNCA utilize o tipo `any` em nenhuma circunstância. Se você não souber o tipo exato de uma estrutura no momento, utilize `unknown` e garanta a segurança fazendo a verificação de tipo (*type narrowing/guards*). No caso de payloads complexos da API, não tenha preguiça: declare com exatidão as interfaces e types.
- **Tipagem Explícita Sempre**: Props de React, payloads transacionados e retornos de funções complexas precisam ter interfaces ou tipos consistentes criados.
- **Sem Asserções de Força Bruta (`as Type`)**: Evite usar o casting tipo `as myType`. O TypeScript deve ser capaz de inferir corretamente o tipo. O uso do `as` esconde problemas silenciosos que estouram apenas em runtime.

## 2. Padrões de Importação Controlada
- **NÃO use Imports Dinâmicos (Dynamic Imports)**: Salvo exceções vitais aprovadas pelo arquiteto relacionadas especificamente à super otimizações, `React.lazy()` ou `import(...)` dinâmicos são PROIBIDOS. Eles fragmentam demasiadamente a aplicação gerando artefatos soltos, prejudicam rastreabilidade estática das dependências, e introduzem instabilidade de UI e de estado (componentes *suspense/fallback* desnecessários).
- Todos os imports devem ser resolvidos estaticamente no cabeçalho do arquivo, o que garante a coesão do bundle principal.

## 3. Legibilidade: O Código como um Documento
O código deve ser fácil de ler por qualquer desenvolvedor ingressando agora no projeto, com fluidez de um texto ou receita clara.
- **Nomes Extremamente Claros e Descritivos**: Os nomes das variáveis e funções importam mais que comentários. Não use abreviações mágicas ou obscuras. `userFinancialProfile` é indiscutivelmente melhor que `usrFinPrf`. O nome de uma função deve expor o que ela faz: `calculateTotalOrderValue()` é melhor que um misterioso `calculate()`.
- **Sem *"Magic Strings"* ou *"Magic Numbers"***: Quando houver um valor numérico ou string que controla lógica, ele deve ser uma constante com nome explícito (`LIMIT_ITEMS_PER_PAGE = 30`).
- **Funções Curtas (Responsabilidade Única / SRP)**: Uma função ou componente não pode fazer muitas coisas ao mesmo tempo. Se seu componente tiver centenas de linhas apenas nas declarações e lógica antes do return, ele precisa urgentemente que as lógicas de negócio ou regras secundárias sejam extraídas para *hooks customizados* ou funções modulares *helpers*.

## 4. O que "NÃO" Fazer em React (Más Práticas)
- **Não crie inferno de `useEffect`**: A maioria absoluta dos efeitos pode e deve ser substituído por dados derivados diretamente no corpo de renderização ou ser tratado em manipuladores de evento de usuário (onClick/onSubmit). Sincronizar states que dependem um do outro com useEffect é a principal causa de bugs e renders infinitos da comunidade frontend.
- **Não injete lógicas e cálculos pesados diretamente no JSX**: O retorno do componente (`return (...)`) deve ser limpo e declarativo, focado apenas na construção estrutural da tela. Transformações de objetos, `.reduce()`, `.filter()` complexos com muitas regras devem acontecer antes.
- **Evitar o "Prop Drilling" massivo**: Se você estiver repassando a mesma propriedade por 4 componentes descendentes até finalmente ela ser usada, reavalie a arquitetura usando composição do React (passando children) para injetar componentes isolados, ou consumindo context/estado compartilhado.

## 5. Manutenibilidade em Longo Prazo
- Escreva o seu código com a suposição correta de que as regras de negócio vão mudar mês que vem. O código precisa ter a capacidade de ser deletado no futuro ou reescrito sem gerar efeito cascata para dezenas de outros módulos. Tenha baixo acoplamento.
- Cumpra o princípio do **DRY (*Don't Repeat Yourself*)**: Percebeu que uma regra lógica ou uma estilística complexa se repete em três lugares do app? Considere seriamente extrair para um utilitário central.
