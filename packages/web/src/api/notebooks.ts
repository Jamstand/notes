import client from './client';
import type { Notebook } from '@notes/shared';

export async function fetchNotebooks(): Promise<Notebook[]> {
  const { data } = await client.get<Notebook[]>('/notebooks');
  return data;
}

export async function createNotebook(title: string): Promise<Notebook> {
  const { data } = await client.post<Notebook>('/notebooks', { title });
  return data;
}

export async function updateNotebook(id: string, title: string): Promise<Notebook> {
  const { data } = await client.put<Notebook>(`/notebooks/${id}`, { title });
  return data;
}

export async function deleteNotebook(id: string): Promise<void> {
  await client.delete(`/notebooks/${id}`);
}
