---
name: new-module-component
description: Template for new Step components inside modules
---

# Creating New Module Components

## Architecture 
In APTTO, each module (e.g., `AcabamentoModule.tsx`, `CorteModule.tsx`) coordinates smaller components called `Steps` (e.g., `SetupStep.tsx`, `RunningStep.tsx`, `CorteStep.tsx`). 

## Step Component Template

When adding a new phase or feature to a module's flow, follow this template structure:

```tsx
import React, { useState } from 'react';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
// Import relevant types from types.ts
import { ProductionData } from '../../../types';

interface NewFeatureStepProps {
  sessionData: ProductionData;
  onNext: (data: Partial<ProductionData>) => void;
  onCancel: () => void;
}

export const NewFeatureStep: React.FC<NewFeatureStepProps> = ({
  sessionData,
  onNext,
  onCancel
}) => {
  // 1. Initial State
  const [localState, setLocalState] = useState('');
  
  // 2. Handlers
  const handleProceed = () => {
    // validation
    onNext({ /* ... */ });
  };

  // 3. Render
  // ALWAYS wrap the root output in an animating fading div with standard margin
  return (
    <div className="max-w-4xl mx-auto pb-24 animate-in fade-in slide-in-from-bottom-4">
      {/* Header Area */}
      <div className="flex justify-between items-center mb-8 pl-16 md:pl-0">
        <div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-white">Form Title</h2>
          <p className="text-slate-500 font-medium">Description or current context</p>
        </div>
      </div>

      {/* Main Container Form */}
      <div className="bg-white dark:bg-slate-950 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-8">
        
        {/* Content goes here */}

        {/* Action Buttons Row */}
        <div className="mt-8 flex justify-end gap-4 border-t pt-6 border-slate-100 dark:border-slate-800">
          <Button variant="secondary" onClick={onCancel}>
            Voltar
          </Button>
          <Button onClick={handleProceed} disabled={!localState}>
            Avançar
          </Button>
        </div>
      </div>
    </div>
  );
};
```

## Integration Checklist
1. Export the component from its `components/` subfolder.
2. Import it into the parent `*Module.tsx`.
3. Add a new explicit state matching the step to the module's `status` type (e.g., `'NEW_FEATURE'`).
4. Mount it using a conditional block logic mapping it to that status.
