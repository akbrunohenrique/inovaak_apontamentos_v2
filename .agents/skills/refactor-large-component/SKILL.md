---
name: refactor-large-component
description: Guide for decomposing large React components (>500 lines or >30KB) into smaller, maintainable chunks.
---

# Refactoring Large Components

## Objective
The APTTO project has several very large monolithic components (e.g., `RiscoStep.tsx`, `ColorsTab.tsx`, `SetupStep.tsx`, `CorteModule.tsx`). This skill provides a standardized approach to breaking them down into manageable pieces without breaking the existing behavior.

## When to Refactor
- File size > 30KB or total lines > 500.
- Component handles multiple distinct responsibilities (e.g., fetching data, complex validation, massive UI rendering).
- Modal implementations are declared inline inside the main layout.

## Standardization Strategy

### 1. Extract Modals and Independent UI Blocks
- Identify modal dialogs (e.g., confirmation modals, alert modals, or custom feature modals like `PauseModal`).
- Extract the modal into a separate file inside the same `components/` directory (e.g., `modules/corte/components/PauseModal.tsx`).
- Expose state via strict interfaces (`isOpen`, `onClose`, `onConfirm`).

### 2. Extract Pure Presentation Components
- Identify UI blocks that simply render data strings, numbers, or timers without modifying core state directly (e.g., `TimerDisplay.tsx`, `RiskConfigSummary.tsx`).
- Move them to separate files. Keep them stateless where possible, only reacting to `Props`.

### 3. Extract Complex Logic into Custom Hooks
- If a component has many `useState`, `useEffect`, and nested calculation functions, group related logic into a custom hook.
- Example: `const { elapsedTime, isPaused, start, pause, resume } = useTimer(initialTime, pauses);`
- Place these hooks in a `hooks/` folder.

### 4. Verify Types
- DO NOT use `any`. Rely entirely on the types defined in `src/types.ts`.
- Ensure extracted components have correctly exported `Props` interfaces.

## Real Example from Codebase
**Before (The Problem):**
A 1500-line file containing the timer interval logic, the pause modal UI, the cancel modal confirm logic, the main execution panel, and complex pause duration calculations.

**After (The Pattern):**
- `ActionStep.tsx` (Main Coordinator, lightweight)
- `<TimerDisplay />` (Handles only visual presentation of `Date.now() - startTime - pauses`)
- `<PauseModal />` (Handles UI and reason list)
- `<ConfirmModal />` (Shared system component)
