import client from './client';
import type { Note } from '@notes/shared';

export interface NotesFilter {
  notebookId?: string;
  tagId?: string;
  trashed?: boolean;
  pinned?: boolean;
}

export async function fetchNotes(filter: NotesFilter = {}): Promise<Note[]> {
  const params = new URLSearchParams();
  if (filter.notebookId) params.set('notebookId', filter.notebookId);
  if (filter.tagId) params.set('tagId', filter.tagId);
  if (filter.trashed) params.set('trashed', 'true');
  if (filter.pinned) params.set('pinned', 'true');
  const { data } = await client.get<Note[]>(`/notes?${params}`);
  return data;
}

export async function fetchNote(id: string): Promise<Note> {
  const { data } = await client.get<Note>(`/notes/${id}`);
  return data;
}

export async function createNote(payload: Partial<Note>): Promise<Note> {
  const { data } = await client.post<Note>('/notes', payload);
  return data;
}

export async function updateNote(id: string, payload: Partial<Note>): Promise<Note> {
  const { data } = await client.put<Note>(`/notes/${id}`, payload);
  return data;
}

export async function trashNote(id: string): Promise<Note> {
  const { data } = await client.delete<Note>(`/notes/${id}`);
  return data;
}

export async function restoreNote(id: string): Promise<Note> {
  const { data } = await client.put<Note>(`/notes/${id}/restore`);
  return data;
}

export async function deleteNotePermanent(id: string): Promise<void> {
  await client.delete(`/notes/${id}/permanent`);
}

export async function updateNoteTags(id: string, tagIds: string[]): Promise<Note> {
  const { data } = await client.put<Note>(`/notes/${id}/tags`, { tagIds });
  return data;
}

export async function searchNotes(q: string): Promise<Note[]> {
  const { data } = await client.get<Note[]>(`/search?q=${encodeURIComponent(q)}`);
  return data;
}
