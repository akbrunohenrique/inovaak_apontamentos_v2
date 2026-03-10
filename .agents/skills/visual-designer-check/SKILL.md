---
name: visual-designer-check
description: Verificação de excelência visual, consistência, contrastes em Light/Dark mode e padronização visual.
---

# Verificação de Visual Designer (Visual Designer Check)

Esta skill orienta sobre os passos a seguir ao realizar a verificação visual de interfaces no projeto, assegurando o máximo de legibilidade, excelência e responsividade em múltiplos temas (Light/Dark mode) e dispositivos. É o guia definitivo para avaliar a estética das páginas da aplicação.

## 1. Verificação de Tema Duplo (Light & Dark Mode)
Para que as páginas da aplicação se destaquem como interfaces de alto padrão:
- **Ausência de Hardcoded Colors**: Não usar cores diretas não dinâmicas para texto ou fundo a não ser que sejam intencionais independente de tema (ex: texto branco sobre botões acionados azuis). 
- **Substituir o `text-white` não-prefixado**: Em fundos neutros, nunca use `text-white` sem que seja suportado por um fundo escuro forçado. O ideal para textos brancos no modo dark é usar `text-slate-900 dark:text-white` para assegurar que no modo light a cor seja lida.
- **Substituir o `text-slate-300`/`400` não-prefixado**: Títulos menores em fundos neutros devem usar preferencialmente `text-slate-600 dark:text-slate-400` mantendo a legibilidade visual.
- **Substituir o `bg-slate-800` não-prefixado**: Caixas e painéis em fundo cinza geralmente usam `bg-slate-100 dark:bg-slate-900` ou `bg-slate-200 dark:bg-slate-800`.
- Certifique-se de que os botões com hover state se comuniquem corretamente em ambos ambientes (ex: `hover:bg-slate-200 dark:hover:bg-slate-800`).

## 2. Feedback Visual e Interações Dinâmicas
Os elementos não devem parecer estáticos:
- **Hover Transitions**: Botões e cartões devem ter `transition-all` (ou similar) junto a alterações sutis como de contraste `hover:bg-brand-600` e de sombra/transformação `hover:shadow-lg hover:-translate-y-1`.
- **Animações (Micro-animations)**: Avalie classes de renderização animada como `animate-in`, `fade-in`, `slide-in-from-bottom`, e evite saltos layout em renders modais.
- **Estados Ativos**: Em grids, componentes e elementos comutáveis (toggle), não se baseie na falta de cor. Forneça borders, marcações (`ring`), cores de destaque claras (`bg-brand-500 text-slate-900`).

## 3. Coerência do Design System
Use a paleta da aplicação (`brand-500`, `slate-XXX` ou as específicas configuradas no tema global):
- Os botões principais ou CTAs devem seguir a cor da marca `bg-brand-500`.
- Verifique se a legibilidade do texto com brand atende padrões mínimos de contraste (se `brand-500` for amarelo vibrante, textos geralmente devem ser escuros: `text-slate-950`).
- Sem Cores Padrões Genéricas do Tailwind para semânticas únicas (Evitar \`red-500\` se não for destrutivo, mas no nosso caso botões de finalização de corte/setup usam `emerald` ou `amber` dependendo da ação se for semântica visual intencional).

## 4. Legibilidade Funcional e Espaçamento
- **Rounds (Arredontamento)**: Nos layouts modernos, os cantos das janelas, bordões de menus geralmente utilizam `rounded-xl`, `rounded-2xl` a fim de parecer um app sofisticado. Evite cantos puramente vivos sem estilo específico.
- **Paddings Internos**: Deixe a tela respirar (whitespace). Evite empilhar blocos colados. Cartões podem usar `p-4` a `p-6` para um espaçamento amplo.
- Verifique se o texto se sobressai nos inputs (caixas de marcação/seleção não podem se assemelhar estruturalmente aos fundos).

## 5. Auditoria Sistemática de Contraste (Procedimento)

Quando solicitado para melhorar contraste ou ao fazer verificação visual, siga este fluxo:

### 5.1 Busca Automatizada de Problemas
Execute `grep_search` com os padrões abaixo para encontrar classes sem variantes `dark:` que causam ilegibilidade no modo light:

```bash
# Textos claros sem variante dark (invisíveis em light mode)
grep "text-slate-300" --include="*.tsx"   # Nomes de produtos, labels
grep "text-slate-400" --include="*.tsx"   # Labels, subtítulos (sem dark:)
grep "text-brand-400" --include="*.tsx"   # Quantidades, valores (sem dark:)
grep "text-amber-400" --include="*.tsx"   # Indicadores x2 (sem dark:)

# Fundos escuros translúcidos sem variante light (ficam cinza sujo)
grep "bg-slate-800/30" --include="*.tsx"
grep "bg-slate-800/50" --include="*.tsx"
grep "bg-slate-700/50" --include="*.tsx"

# Divisores dark-only
grep "divide-slate-800" --include="*.tsx"  # Sem divide-slate-200 dark:
```

Para cada resultado, verifique se a classe **já tem um par `dark:`**. Se não tiver, é um problema de contraste.

### 5.2 Tabela de Correção Rápida

| Classe Problemática | Substituição Correta | Contexto |
|---|---|---|
| `text-slate-300` (sem `dark:`) | `text-slate-700 dark:text-slate-300` | Nomes de produtos, títulos secundários |
| `text-slate-400` (sem `dark:`) | `text-slate-600 dark:text-slate-400` | Labels, subtítulos, placeholders visuais |
| `text-brand-400` (sem `dark:`) | `text-brand-700 dark:text-brand-400` | Quantidades (x1, pç), valores numéricos |
| `text-brand-500` (sem `dark:`) | `text-brand-700 dark:text-brand-500` | Totais, valores de destaque |
| `text-amber-400` (sem `dark:`) | `text-amber-600 dark:text-amber-400` | Indicadores especiais (x2 tubular) |
| `bg-slate-800/30` | `bg-slate-200 dark:bg-slate-800/30` | Containers, painéis de visualização |
| `bg-slate-800/50` | `bg-slate-100 dark:bg-slate-800/50` ou `bg-slate-200 dark:bg-slate-800/50` | Containers de formulários, caixas de config |
| `bg-slate-700/50` | `bg-slate-600 dark:bg-slate-700` | Badges de tamanho (P, M, G) |
| `divide-slate-800` (sem `dark:`) | `divide-slate-200 dark:divide-slate-800` | Separadores de linhas em tabelas |

### 5.3 Regra Geral

> **Toda classe de cor que não inclui um prefixo `dark:` deve ser avaliada.**
> Se a classe foi criada pensando em fundo escuro (ex: `text-slate-300`), ela PRECISA de um par light (ex: `text-slate-700`).
> A combinação correta segue o padrão: **`{light-variant} dark:{dark-variant}`**.

### 5.4 Verificação Pós-Correção
Após aplicar as correções:
1. Recarregar a página no browser
2. Verificar visualmente que **todo texto é legível** sobre seu fundo em light mode
3. Alternar para dark mode e verificar que continua legível
4. Conferir que badges, tabelas, painéis e labels mantêm hierarquia visual clara
