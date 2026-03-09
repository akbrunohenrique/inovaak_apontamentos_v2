import { v4 as uuidv4 } from 'uuid';

export interface Operator {
  id: string;
  name: string;
  active: boolean;
  sector?: string;
}

export interface Product {
  id: string;
  name: string;
  sku?: string;
  line?: string;
  category?: string;
  moldParts?: string;
  active: boolean;
}

export interface PauseReasonConfig {
  id: string;
  name: string;
  sector: string;
  active?: boolean;
}

export interface PrintCategory {
  id: string;
  name: string;
  active: boolean;
}

export interface PrintMacroZona {
  id: string;
  categoryId: string;
  name: string;
  active: boolean;
}

export interface PrintLocation {
  id: string;
  categoria: string;
  zona_macro: string;
  detalhe?: string;
  active: boolean;
}

export interface FabricColorCategory {
  id: string;
  name: string;
  active: boolean;
}

export interface FabricColor {
  id: string;
  categoryId?: string;
  name: string;
  hex?: string;
  active: boolean;
}

export interface FabricColorVariation {
  id: string;
  colorId: string;
  name: string;
  hex?: string;
  active: boolean;
}

export const formatPrintLocation = (loc: PrintLocation | undefined | null): string => {
  if (!loc) return '';
  const parts = [loc.categoria, loc.zona_macro];
  if (loc.detalhe) parts.push(loc.detalhe);
  return parts.join(' > ');
};

export interface MachineInfo {
  id: string;
  name: string;
  sector?: string;
  active: boolean;
}

export interface SizeGrid {
  id: string;
  name: string;
  grid: string[];
  active: boolean;
}

export interface ApplicationInfo {
  id: string;
  name: string;
  active: boolean;
}

export interface Config {
  operators: Operator[];
  pauseReasons: PauseReasonConfig[];
  products: Product[];
  printCategories: PrintCategory[];
  printMacroZonas: PrintMacroZona[];
  printLocations: PrintLocation[];
  machines: MachineInfo[];
  sizes: SizeGrid[];
  applications: ApplicationInfo[];
  fabricColorCategories: FabricColorCategory[];
  fabricColors: FabricColor[];
  fabricColorVariations: FabricColorVariation[];
}

const API_URL = '/api/config';

export const getConfig = async (): Promise<Config> => {
  const response = await fetch(API_URL);
  if (!response.ok) {
    throw new Error('Failed to fetch config');
  }
  return response.json();
};

export const getOperators = async (): Promise<Operator[]> => {
  const response = await fetch(`${API_URL}/operators`);
  if (!response.ok) {
    throw new Error('Failed to fetch operators');
  }
  return response.json();
};

export const addOperator = async (name: string, sector?: string): Promise<Operator> => {
  const response = await fetch(`${API_URL}/operators`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, sector }),
  });
  if (!response.ok) {
    throw new Error('Failed to add operator');
  }
  return response.json();
};

export const updateOperator = async (id: string, updates: Partial<Operator>): Promise<Operator> => {
  const response = await fetch(`${API_URL}/operators/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) {
    throw new Error('Failed to update operator');
  }
  return response.json();
};

export const deleteOperator = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/operators/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete operator');
  }
};

export const getPauseReasons = async (): Promise<PauseReasonConfig[]> => {
  const response = await fetch(`${API_URL}/pause-reasons`);
  if (!response.ok) {
    throw new Error('Failed to fetch pause reasons');
  }
  return response.json();
};

export const addPauseReason = async (name: string, sector?: string): Promise<PauseReasonConfig> => {
  const response = await fetch(`${API_URL}/pause-reasons`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, sector }),
  });
  if (!response.ok) {
    throw new Error('Failed to add pause reason');
  }
  return response.json();
};

export const updatePauseReason = async (id: string, updates: Partial<PauseReasonConfig>): Promise<PauseReasonConfig> => {
  const response = await fetch(`${API_URL}/pause-reasons/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) {
    throw new Error('Failed to update pause reason');
  }
  return response.json();
};

export const deletePauseReason = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/pause-reasons/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete pause reason');
  }
};

// --- Products ---
export const getProducts = async (): Promise<Product[]> => {
  const response = await fetch(`${API_URL}/products`);
  if (!response.ok) {
    throw new Error('Failed to fetch products');
  }
  return response.json();
};

export const addProduct = async (
  name: string,
  sku?: string,
  line?: string,
  category?: string,
  moldParts?: string
): Promise<Product> => {
  const response = await fetch(`${API_URL}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, sku, line, category, moldParts }),
  });
  if (!response.ok) {
    throw new Error('Failed to add product');
  }
  return response.json();
};

export const updateProduct = async (id: string, updates: Partial<Product>): Promise<Product> => {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) {
    throw new Error('Failed to update product');
  }
  return response.json();
};

export const deleteProduct = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete product');
  }
};

// --- Print Categories ---
export const getPrintCategories = async (): Promise<PrintCategory[]> => {
  const response = await fetch(`${API_URL}/print-categories`);
  if (!response.ok) throw new Error('Failed to fetch print categories');
  return response.json();
};

export const addPrintCategory = async (name: string): Promise<PrintCategory> => {
  const response = await fetch(`${API_URL}/print-categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  if (!response.ok) throw new Error('Failed to add print category');
  return response.json();
};

export const updatePrintCategory = async (id: string, updates: Partial<PrintCategory>): Promise<PrintCategory> => {
  const response = await fetch(`${API_URL}/print-categories/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error('Failed to update print category');
  return response.json();
};

export const deletePrintCategory = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/print-categories/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete print category');
};

// --- Print Macro Zonas ---
export const getPrintMacroZonas = async (): Promise<PrintMacroZona[]> => {
  const response = await fetch(`${API_URL}/print-macro-zonas`);
  if (!response.ok) throw new Error('Failed to fetch print macro zonas');
  return response.json();
};

export const addPrintMacroZona = async (categoryId: string, name: string): Promise<PrintMacroZona> => {
  const response = await fetch(`${API_URL}/print-macro-zonas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ categoryId, name }),
  });
  if (!response.ok) throw new Error('Failed to add print macro zona');
  return response.json();
};

export const updatePrintMacroZona = async (id: string, updates: Partial<PrintMacroZona>): Promise<PrintMacroZona> => {
  const response = await fetch(`${API_URL}/print-macro-zonas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error('Failed to update print macro zona');
  return response.json();
};

export const deletePrintMacroZona = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/print-macro-zonas/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete print macro zona');
};

// --- Print Locations (Composer) ---
export const getPrintLocations = async (): Promise<PrintLocation[]> => {
  const response = await fetch(`${API_URL}/print-locations`);
  if (!response.ok) {
    throw new Error('Failed to fetch print locations');
  }
  return response.json();
};

export const addPrintLocation = async (
  categoria: string,
  zona_macro: string,
  detalhe?: string
): Promise<PrintLocation> => {
  const response = await fetch(`${API_URL}/print-locations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ categoria, zona_macro, detalhe }),
  });
  if (!response.ok) {
    throw new Error('Failed to add print location');
  }
  return response.json();
};

export const updatePrintLocation = async (id: string, updates: Partial<PrintLocation>): Promise<PrintLocation> => {
  const response = await fetch(`${API_URL}/print-locations/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) {
    throw new Error('Failed to update print location');
  }
  return response.json();
};

export const deletePrintLocation = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/print-locations/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete print location');
  }
};

// --- Machines ---
export const getMachines = async (): Promise<MachineInfo[]> => {
  const response = await fetch(`${API_URL}/machines`);
  if (!response.ok) throw new Error('Failed to fetch machines');
  return response.json();
};

export const addMachine = async (name: string, sector?: string): Promise<MachineInfo> => {
  const response = await fetch(`${API_URL}/machines`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, sector }),
  });
  if (!response.ok) throw new Error('Failed to add machine');
  return response.json();
};

export const updateMachine = async (id: string, updates: Partial<MachineInfo>): Promise<MachineInfo> => {
  const response = await fetch(`${API_URL}/machines/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error('Failed to update machine');
  return response.json();
};

export const deleteMachine = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/machines/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete machine');
};

// --- Sizes ---
export const getSizes = async (): Promise<SizeGrid[]> => {
  const response = await fetch(`${API_URL}/sizes`);
  if (!response.ok) throw new Error('Failed to fetch sizes');
  return response.json();
};

export const addSize = async (name: string, grid: string[]): Promise<SizeGrid> => {
  const response = await fetch(`${API_URL}/sizes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, grid }),
  });
  if (!response.ok) throw new Error('Failed to add size');
  return response.json();
};

export const deleteSize = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/sizes/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete size');
};

// --- Applications ---
export const getApplications = async (): Promise<ApplicationInfo[]> => {
  const response = await fetch(`${API_URL}/applications`);
  if (!response.ok) throw new Error('Failed to fetch applications');
  return response.json();
};

export const addApplication = async (name: string): Promise<ApplicationInfo> => {
  const response = await fetch(`${API_URL}/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  if (!response.ok) throw new Error('Failed to add application');
  return response.json();
};

export const deleteApplication = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/applications/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete application');
};

// --- Fabric Color Categories ---
export const getFabricColorCategories = async (): Promise<FabricColorCategory[]> => {
  const response = await fetch(`${API_URL}/fabric-color-categories`);
  if (!response.ok) throw new Error('Failed to fetch fabric color categories');
  return response.json();
};

export const addFabricColorCategory = async (name: string): Promise<FabricColorCategory> => {
  const response = await fetch(`${API_URL}/fabric-color-categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  if (!response.ok) throw new Error('Failed to add fabric color category');
  return response.json();
};

export const updateFabricColorCategory = async (id: string, updates: Partial<FabricColorCategory>): Promise<FabricColorCategory> => {
  const response = await fetch(`${API_URL}/fabric-color-categories/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error('Failed to update fabric color category');
  return response.json();
};

export const deleteFabricColorCategory = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/fabric-color-categories/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete fabric color category');
};

// --- Fabric Colors ---
export const getFabricColors = async (): Promise<FabricColor[]> => {
  const response = await fetch(`${API_URL}/fabric-colors`);
  if (!response.ok) throw new Error('Failed to fetch fabric colors');
  return response.json();
};

export const addFabricColor = async (name: string, hex?: string): Promise<FabricColor> => {
  const response = await fetch(`${API_URL}/fabric-colors`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, hex }),
  });
  if (!response.ok) throw new Error('Failed to add fabric color');
  return response.json();
};

export const updateFabricColor = async (id: string, updates: Partial<FabricColor>): Promise<FabricColor> => {
  const response = await fetch(`${API_URL}/fabric-colors/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error('Failed to update fabric color');
  return response.json();
};

export const deleteFabricColor = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/fabric-colors/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete fabric color');
};

// --- Fabric Color Variations ---
export const getFabricColorVariations = async (): Promise<FabricColorVariation[]> => {
  const response = await fetch(`${API_URL}/fabric-color-variations`);
  if (!response.ok) throw new Error('Failed to fetch fabric color variations');
  return response.json();
};

export const addFabricColorVariation = async (colorId: string, name: string, hex?: string): Promise<FabricColorVariation> => {
  const response = await fetch(`${API_URL}/fabric-color-variations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ colorId, name, hex }),
  });
  if (!response.ok) throw new Error('Failed to add fabric color variation');
  return response.json();
};

export const updateFabricColorVariation = async (id: string, updates: Partial<FabricColorVariation>): Promise<FabricColorVariation> => {
  const response = await fetch(`${API_URL}/fabric-color-variations/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error('Failed to update fabric color variation');
  return response.json();
};

export const deleteFabricColorVariation = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/fabric-color-variations/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete fabric color variation');
};
