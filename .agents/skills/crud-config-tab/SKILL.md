---
name: crud-config-tab
description: Template and standard operating procedure for creating a new CRUD tab in the Configuracao module.
---

# Creating a New Config Tab

The system manages dynamic master data (Operators, Machines, Sizes, etc.) through the Configuracao Module. When a new entity type needs a management UI, follow these steps perfectly.

## 1. Backend API (`server.ts`)
Add the required endpoints to the Express server using the in-memory array strategy (or DB implementation when present):
- `GET /api/config/[resource-name]`
- `POST /api/config/[resource-name]`
- `PUT /api/config/[resource-name]/:id`
- `DELETE /api/config/[resource-name]/:id`
Ensure UUIDs or `Date.now().toString()` are used for new IDs. Make sure to respond with the updated object structure.

## 2. API Service Intermediary (`services/configService.ts`)
- Define the TypeScript `Interface` for the resource and add it to the main `Config` interface.
- Add standard service functions matching the API: `get[Resource]s()`, `add[Resource]()`, `update[Resource]()`, `delete[Resource]()`.
- Manage fetch and promise resolution exactly like existing functions (e.g., `getOperators`).

## 3. Frontend React Component (`modules/configuracao/tabs/[ResourceName]Tab.tsx`)
Follow the existing standard from `OperatorsTab.tsx`:
1. **State Hooks:** Make sure you have `items`, `newItemProp` (one or multiple input states), `itemToEdit`, `itemToDelete`, `loading`.
2. **Lifecycle:** Fetch the configuration exactly once on mount using `useEffect(() => { fetchConfig(); }, [])`.
3. **UI Layout:**
   - **Header:** Include an appropriate Title.
   - **Form Bar:** Use the shared `<Input>` and `<Select>` components. Use standard styled `<Button>` for Add/Save and a small variant with an `<X>` icon for canceling edits.
   - **Grid List:** Present data using exactly the `.grid.grid-cols-12` method. 
   - **Row Actions:** Include Edit rounded button (`Pencil` icon) and Delete rounded button (`Trash2` icon) at the very right column.
4. **Delete Confirmation:** DO NOT confirm natively. ALWAYS use `<ConfirmModal>` from `../../../components/ConfirmModal` bound to the `itemToDelete` state.

## 4. Tab Registration
- Mount the new component inside `ConfiguracaoModule.tsx`.
- Map it into the main layout side-navigation by extending the internal tracking array.
