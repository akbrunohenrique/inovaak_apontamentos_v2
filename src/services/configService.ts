export interface Operator {
  id: string;
  name: string;
}

export interface Config {
  operators: Operator[];
  pauseReasons: string[];
}

export const getConfig = async (): Promise<Config> => {
  const response = await fetch('/api/config');
  if (!response.ok) throw new Error('Failed to fetch config');
  return response.json();
};

export const addOperator = async (name: string): Promise<Operator> => {
  const response = await fetch('/api/config/operators', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  if (!response.ok) throw new Error('Failed to add operator');
  return response.json();
};

export const deleteOperator = async (id: string): Promise<void> => {
  const response = await fetch(`/api/config/operators/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete operator');
};

export const addPauseReason = async (reason: string): Promise<void> => {
  const response = await fetch('/api/config/pause-reasons', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason }),
  });
  if (!response.ok) throw new Error('Failed to add pause reason');
};

export const deletePauseReason = async (reason: string): Promise<void> => {
  const response = await fetch(`/api/config/pause-reasons/${encodeURIComponent(reason)}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete pause reason');
};
