---
name: sync-google-sheets
description: Standards for modifying Google Sheets payload generation and integrations.
---

# Google Sheets Synchronization Standards

External data persistence heavily relies on a Google Apps Script Webhook.

## File Location
`services/sheetService.ts`

## Modifying Existing Columns
If you need to add a new column to the spreadsheet output (e.g., adding `Lote_Fio` to the Corte output):
1. **Find the Payload Array Builder**: Locate the specific sync function (e.g., `syncCorteToGoogleSheet()`).
2. **Modify the Payload Object**: Add the property directly to the `payload` JSON structure. Do NOT guess the property order, Apps Script handles the column discovery if it matches the defined schema on their end.
   `loteFio: record.loteFio || 'N/A'`
3. **Be Defensive**: Because `record` might be from an older execution structure (local storage), always include fallback empty values like `record.property || ''`.

## Modifying Existing History Fetch 
If a new column needs to be parsed ON LOAD (so the app knows about past records):
1. In `sheetService.ts`, locate the fetch mechanism (e.g., `fetchCorteHistory()`).
2. Map the incoming property (which will match the exact Google Sheets column header Name) to the `types.ts` type definition format.
   *Example:* `loteFio: String(row['LOTE DE FIO'] || row.loteFio || '')`
3. Notice that we usually check both the exact column name `row['EXACT COLUMN NAME']` and a `row.camelCase` version in case of script changes mapping JSON.

## Adding a New Module Data Flow
If a 4th module is added (e.g., Costura):
1. Import the Execution Record type from `types.ts` to `sheetService.ts`.
2. Create: `export const syncCosturaToGoogleSheet = async (record: CosturaRecord) => { ... }`
3. Map every data point manually in an object wrapper.
4. Pass the action flag inside `sendToScript({ action: 'UPSERT_COSTURA', data: object })`.
5. NOTE: This requires identical Apps Script deployment modifications on the Google side.
