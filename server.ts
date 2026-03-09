import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // In-memory storage for configuration
  let config = {
    operators: [
      { id: '1', name: 'Joseildo Humbergues', active: true },
      { id: '2', name: 'João Victor', active: true },
      { id: '3', name: 'Ronald Fernandes', active: true },
      { id: '4', name: 'Samuel Serafim', active: true }
    ],
    pauseReasons: [
      { id: '1', name: 'Refeição/Descanso', sector: 'Todos', active: true },
      { id: '2', name: 'Manutenção', sector: 'Todos', active: true },
      { id: '3', name: 'Falta de Material', sector: 'Todos', active: true },
      { id: '4', name: 'Banheiro', sector: 'Todos', active: true },
      { id: '5', name: 'Reunião/Treinamento', sector: 'Todos', active: true },
      { id: '6', name: 'Outros', sector: 'Todos', active: true }
    ],
    products: [
      { id: '1', name: 'Camiseta Básica', active: true },
      { id: '2', name: 'Regata', active: true },
      { id: '3', name: 'Polo', active: true },
      { id: '4', name: 'Moletom', active: true }
    ],
    printCategories: [
      { id: '1', name: 'Roupa Superior', active: true },
      { id: '2', name: 'Roupa Inferior', active: true },
      { id: '3', name: 'Acessórios', active: true }
    ],
    printMacroZonas: [
      { id: '1', categoryId: '1', name: 'Frente', active: true },
      { id: '2', categoryId: '1', name: 'Costas', active: true },
      { id: '3', categoryId: '1', name: 'Manga', active: true },
      { id: '4', categoryId: '1', name: 'Gola', active: true },
      { id: '5', categoryId: '2', name: 'Perna Esquerda', active: true },
      { id: '6', categoryId: '2', name: 'Perna Direita', active: true },
      { id: '7', categoryId: '3', name: 'Painel Central', active: true }
    ],
    printLocations: [
      { id: '1', categoria: 'Roupa Superior', zona_macro: 'Frente', detalhe: 'Centralizado', active: true },
      { id: '2', categoria: 'Roupa Superior', zona_macro: 'Costas', active: true },
      { id: '3', categoria: 'Roupa Superior', zona_macro: 'Manga', detalhe: 'Esquerda', active: true },
      { id: '4', categoria: 'Roupa Superior', zona_macro: 'Manga', detalhe: 'Direita', active: true },
      { id: '5', categoria: 'Roupa Superior', zona_macro: 'Frente', detalhe: 'Peito Esquerdo', active: true },
      { id: '6', categoria: 'Roupa Inferior', zona_macro: 'Perna Esquerda', active: true },
      { id: '7', categoria: 'Acessórios', zona_macro: 'Painel Central', active: true }
    ],
    machines: [
      { id: '1', name: 'Carrossel Principal', sector: 'SERIGRAFIA', active: true },
      { id: '2', name: 'Mesa de Corte 1', sector: 'CORTE', active: true }
    ],
    sizes: [
      { id: '1', name: 'Adulto Padrão', grid: ['PP', 'P', 'M', 'G', 'GG', 'XGG'], active: true },
      { id: '2', name: 'Infantil/Juvenil', grid: ['2', '4', '6', '8', '10', '12', '14', '16'], active: true }
    ],
    applications: [
      { id: '1', name: 'Etiqueta Interna', active: true },
      { id: '2', name: 'TAG', active: true },
      { id: '3', name: 'DTF', active: true },
      { id: '4', name: 'Botão', active: true }
    ],
    fabricColorCategories: [
      { id: '1', name: 'Cores Claras', active: true },
      { id: '2', name: 'Cores Escuras', active: true }
    ],
    fabricColors: [
      { id: '1', name: 'Branco', hex: '#FFFFFF', active: true },
      { id: '2', name: 'Preto', hex: '#000000', active: true },
      { id: '3', name: 'Azul', hex: '#0000FF', active: true },
      { id: '4', name: 'Vermelho', hex: '#FF0000', active: true }
    ],
    fabricColorVariations: [
      { id: '1', colorId: '1', name: 'Gelo', hex: '#F0F8FF', active: true },
      { id: '2', colorId: '1', name: 'Neve', hex: '#FFFAFA', active: true },
      { id: '3', colorId: '3', name: 'Marinho', hex: '#000080', active: true },
      { id: '4', colorId: '3', name: 'Royal', hex: '#4169E1', active: true }
    ]
  };

  app.use(express.json());

  // API Routes
  app.get('/api/config', (req, res) => {
    res.json(config);
  });

  app.get('/api/config/operators', (req, res) => {
    res.json(config.operators);
  });

  app.post('/api/config/operators', (req, res) => {
    const { name, sector } = req.body;
    const newOperator = { id: Date.now().toString(), name, sector, active: true };
    config.operators.push(newOperator);
    res.json(newOperator);
  });

  app.put('/api/config/operators/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const index = config.operators.findIndex(op => op.id === id);

    if (index !== -1) {
      config.operators[index] = { ...config.operators[index], ...updates };
      res.json(config.operators[index]);
    } else {
      res.status(404).json({ error: 'Operator not found' });
    }
  });

  app.delete('/api/config/operators/:id', (req, res) => {
    const { id } = req.params;
    config.operators = config.operators.filter(op => op.id !== id);
    res.json({ success: true });
  });

  app.get('/api/config/pause-reasons', (req, res) => {
    res.json(config.pauseReasons);
  });

  app.post('/api/config/pause-reasons', (req, res) => {
    const { name, sector } = req.body;
    const newReason = {
      id: Date.now().toString(),
      name,
      sector: sector || 'Todos',
      active: true
    };
    config.pauseReasons.push(newReason);
    res.json(newReason);
  });

  app.put('/api/config/pause-reasons/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const index = config.pauseReasons.findIndex(r => r.id === id);

    if (index !== -1) {
      config.pauseReasons[index] = { ...config.pauseReasons[index], ...updates };
      res.json(config.pauseReasons[index]);
    } else {
      res.status(404).json({ error: 'Pause reason not found' });
    }
  });

  app.delete('/api/config/pause-reasons/:id', (req, res) => {
    const { id } = req.params;
    config.pauseReasons = config.pauseReasons.filter(r => r.id !== id);
    res.json({ success: true });
  });

  // --- Products Routes ---
  app.get('/api/config/products', (req, res) => {
    res.json(config.products);
  });

  app.post('/api/config/products', (req, res) => {
    const { name, sku, line, category, moldParts } = req.body;
    const newProduct = {
      id: Date.now().toString(),
      name,
      sku,
      line,
      category,
      moldParts,
      active: true
    };
    config.products.push(newProduct);
    res.json(newProduct);
  });

  app.put('/api/config/products/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const index = config.products.findIndex(p => p.id === id);
    if (index !== -1) {
      config.products[index] = { ...config.products[index], ...updates };
      res.json(config.products[index]);
    } else {
      res.status(404).json({ error: 'Product not found' });
    }
  });

  app.delete('/api/config/products/:id', (req, res) => {
    const { id } = req.params;
    config.products = config.products.filter(p => p.id !== id);
    res.json({ success: true });
  });

  // --- Print Categories Routes ---
  app.get('/api/config/print-categories', (req, res) => {
    res.json(config.printCategories);
  });

  app.post('/api/config/print-categories', (req, res) => {
    const { name } = req.body;
    const newCategory = { id: Date.now().toString(), name, active: true };
    config.printCategories.push(newCategory);
    res.json(newCategory);
  });

  app.put('/api/config/print-categories/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const index = config.printCategories.findIndex(c => c.id === id);
    if (index !== -1) {
      config.printCategories[index] = { ...config.printCategories[index], ...updates };
      res.json(config.printCategories[index]);
    } else {
      res.status(404).json({ error: 'Category not found' });
    }
  });

  app.delete('/api/config/print-categories/:id', (req, res) => {
    const { id } = req.params;
    config.printCategories = config.printCategories.filter(c => c.id !== id);
    // Também poderia deletar as zonas em cascata, mas para simplificar:
    res.json({ success: true });
  });

  // --- Print Macro Zonas Routes ---
  app.get('/api/config/print-macro-zonas', (req, res) => {
    res.json(config.printMacroZonas);
  });

  app.post('/api/config/print-macro-zonas', (req, res) => {
    const { categoryId, name } = req.body;
    const newZona = { id: Date.now().toString(), categoryId, name, active: true };
    config.printMacroZonas.push(newZona);
    res.json(newZona);
  });

  app.put('/api/config/print-macro-zonas/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const index = config.printMacroZonas.findIndex(z => z.id === id);
    if (index !== -1) {
      config.printMacroZonas[index] = { ...config.printMacroZonas[index], ...updates };
      res.json(config.printMacroZonas[index]);
    } else {
      res.status(404).json({ error: 'Macro zona not found' });
    }
  });

  app.delete('/api/config/print-macro-zonas/:id', (req, res) => {
    const { id } = req.params;
    config.printMacroZonas = config.printMacroZonas.filter(z => z.id !== id);
    res.json({ success: true });
  });

  // --- Print Locations (Final Composer) Routes ---
  app.get('/api/config/print-locations', (req, res) => {
    res.json(config.printLocations);
  });

  app.post('/api/config/print-locations', (req, res) => {
    const { categoria, zona_macro, detalhe } = req.body;
    const newLocation = { id: Date.now().toString(), categoria, zona_macro, detalhe, active: true };
    config.printLocations.push(newLocation);
    res.json(newLocation);
  });

  app.put('/api/config/print-locations/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const index = config.printLocations.findIndex(l => l.id === id);

    if (index !== -1) {
      config.printLocations[index] = { ...config.printLocations[index], ...updates };
      res.json(config.printLocations[index]);
    } else {
      res.status(404).json({ error: 'Print location not found' });
    }
  });

  app.delete('/api/config/print-locations/:id', (req, res) => {
    const { id } = req.params;
    config.printLocations = config.printLocations.filter(l => l.id !== id);
    res.json({ success: true });
  });

  // --- Machines Routes ---
  app.get('/api/config/machines', (req, res) => {
    res.json(config.machines);
  });

  app.post('/api/config/machines', (req, res) => {
    const { name, sector } = req.body;
    const newMachine = { id: Date.now().toString(), name, sector: sector || 'OUTROS', active: true };
    config.machines.push(newMachine);
    res.json(newMachine);
  });

  app.put('/api/config/machines/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const index = config.machines.findIndex(m => m.id === id);
    if (index !== -1) {
      config.machines[index] = { ...config.machines[index], ...updates };
      res.json(config.machines[index]);
    } else {
      res.status(404).json({ error: 'Machine not found' });
    }
  });

  app.delete('/api/config/machines/:id', (req, res) => {
    const { id } = req.params;
    config.machines = config.machines.filter(m => m.id !== id);
    res.json({ success: true });
  });

  // --- Sizes Routes ---
  app.get('/api/config/sizes', (req, res) => {
    res.json(config.sizes);
  });

  app.post('/api/config/sizes', (req, res) => {
    const { name, grid } = req.body;
    const newSize = { id: Date.now().toString(), name, grid: grid || [], active: true };
    config.sizes.push(newSize);
    res.json(newSize);
  });

  app.delete('/api/config/sizes/:id', (req, res) => {
    const { id } = req.params;
    config.sizes = config.sizes.filter(s => s.id !== id);
    res.json({ success: true });
  });

  // --- Applications Routes ---
  app.get('/api/config/applications', (req, res) => {
    res.json(config.applications);
  });

  app.post('/api/config/applications', (req, res) => {
    const { name } = req.body;
    const newApp = { id: Date.now().toString(), name, active: true };
    config.applications.push(newApp);
    res.json(newApp);
  });

  app.delete('/api/config/applications/:id', (req, res) => {
    const { id } = req.params;
    config.applications = config.applications.filter(a => a.id !== id);
    res.json({ success: true });
  });

  // --- Fabric Color Categories Routes ---
  app.get('/api/config/fabric-color-categories', (req, res) => {
    res.json(config.fabricColorCategories);
  });

  app.post('/api/config/fabric-color-categories', (req, res) => {
    const { name } = req.body;
    const newCategory = { id: Date.now().toString(), name, active: true };
    config.fabricColorCategories.push(newCategory);
    res.json(newCategory);
  });

  app.put('/api/config/fabric-color-categories/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const index = config.fabricColorCategories.findIndex(c => c.id === id);
    if (index !== -1) {
      config.fabricColorCategories[index] = { ...config.fabricColorCategories[index], ...updates };
      res.json(config.fabricColorCategories[index]);
    } else {
      res.status(404).json({ error: 'Category not found' });
    }
  });

  app.delete('/api/config/fabric-color-categories/:id', (req, res) => {
    const { id } = req.params;
    config.fabricColorCategories = config.fabricColorCategories.filter(c => c.id !== id);
    res.json({ success: true });
  });

  // --- Fabric Colors Routes ---
  app.get('/api/config/fabric-colors', (req, res) => {
    res.json(config.fabricColors);
  });

  app.post('/api/config/fabric-colors', (req, res) => {
    const { name, hex } = req.body;
    const newColor = { id: Date.now().toString(), name, hex, active: true };
    config.fabricColors.push(newColor);
    res.json(newColor);
  });

  app.put('/api/config/fabric-colors/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const index = config.fabricColors.findIndex(c => c.id === id);
    if (index !== -1) {
      config.fabricColors[index] = { ...config.fabricColors[index], ...updates };
      res.json(config.fabricColors[index]);
    } else {
      res.status(404).json({ error: 'Color not found' });
    }
  });

  app.delete('/api/config/fabric-colors/:id', (req, res) => {
    const { id } = req.params;
    config.fabricColors = config.fabricColors.filter(c => c.id !== id);
    res.json({ success: true });
  });

  // --- Fabric Color Variations Routes ---
  app.get('/api/config/fabric-color-variations', (req, res) => {
    res.json(config.fabricColorVariations);
  });

  app.post('/api/config/fabric-color-variations', (req, res) => {
    const { colorId, name, hex } = req.body;
    const newVar = { id: Date.now().toString(), colorId, name, hex, active: true };
    config.fabricColorVariations.push(newVar);
    res.json(newVar);
  });

  app.put('/api/config/fabric-color-variations/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const index = config.fabricColorVariations.findIndex(v => v.id === id);
    if (index !== -1) {
      config.fabricColorVariations[index] = { ...config.fabricColorVariations[index], ...updates };
      res.json(config.fabricColorVariations[index]);
    } else {
      res.status(404).json({ error: 'Variation not found' });
    }
  });

  app.delete('/api/config/fabric-color-variations/:id', (req, res) => {
    const { id } = req.params;
    config.fabricColorVariations = config.fabricColorVariations.filter(v => v.id !== id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files from the dist directory in production
    app.use(express.static(path.join(__dirname, 'dist')));

    // Fallback to index.html for SPA routing
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
