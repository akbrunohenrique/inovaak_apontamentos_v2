---
name: production-flow-patterns
description: Mapeamento dos padrões de fluxo de trabalho do negócio para arquitetura de código.
---

# Production Flow Patterns (Padrões de Negócio)

The system maps physical factory workflows into digital execution states. Do not deviate from these patterns unless explicitly required by a business rule change.

## 1. Corte (Container Flow)
**Concept**: One "Container Execution" can house many Sub-Operations.
- **Root State** (Session): Defined in `ExecutionHubStep.tsx`. Exists while a container is open.
- **State Transition Pattern**:
  `PLANNED` -> `RISCO` (Timing Risco Phase) -> `ENFESTO` (Timing Layers) -> `CORTE` (Timing Slicing phase).
- **Sub-Types**: `STANDARD` vs `SIMPLE_CUT`. Always respect this type to branch the rendering logic.
- **Reference Document**: See `LOGICA_PRODUCAO.md` section 2.

## 2. Serigrafia (Cyclic Flow)
**Concept**: "Rounds" inside a singular setup. High repetitiveness.
- **Root State**: `Setup` -> `Running` -> `Finished` / `PostInput`.
- **State Transition Pattern**:
  The operator locks in the details during Setup. Then starts a Timer (`RunningStep`). The Timer is stopped to log pieces and pauses exactly once per round. Then it immediately resets for the next round.
- **Observation**: Do NOT reset the main variables between rounds.
- **Reference Document**: See `LOGICA_PRODUCAO.md` section 1.

## 3. Acabamento (Rapid Sequential Flow)
**Concept**: Bundle-by-bundle processing with extreme speed.
- **Root State**: `Setup` -> `Running`.
- **State Transition Pattern**:
  Operator scans an OP and selects the bundle payload. Starts Timer. Stops Timer. FINISHED.
- **Key UX Detail**: As soon as a bundle finishes, the UI must quickly prompt for the NEXT bundle size and quantity, assuming the identical parent product. This requires persistent memory outside the exact `RunningStep` scope inside `AcabamentoModule`.
- **Reference Document**: See `LOGICA_PRODUCAO.md` section 3.

## Sync Policy
Records are NEVER synced until they are finalized. Once a state switches to `FINISHED`, invoke the `sheetService.sync...` functionality, show a loading spinner overlay, and push the record to the Google Sheet. Only display `HistoryView.tsx` records that are strictly synced (`isSynced: true`).
