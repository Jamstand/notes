import client from './client';
import type { Tag } from '@notes/shared';

export async function fetchTags(): Promise<Tag[]> {
  const { data } = await client.get<Tag[]>('/tags');
  return data;
}

export async function createTag(name: string): Promise<Tag> {
  const { data } = await client.post<Tag>('/tags', { name });
  return data;
}

export async function deleteTag(id: string): Promise<void> {
  await client.delete(`/tags/${id}`);
}
