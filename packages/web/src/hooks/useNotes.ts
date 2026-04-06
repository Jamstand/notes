import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { NotesFilter } from '../api/notes';
import * as notesApi from '../api/notes';

export function useNotes(filter: NotesFilter = {}) {
  return useQuery({
    queryKey: ['notes', filter],
    queryFn: () => notesApi.fetchNotes(filter),
  });
}

export function useNote(id: string | undefined) {
  return useQuery({
    queryKey: ['note', id],
    queryFn: () => notesApi.fetchNote(id!),
    enabled: !!id,
  });
}

export function useCreateNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notesApi.createNote,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notes'] }),
  });
}

export function useUpdateNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof notesApi.updateNote>[1] }) =>
      notesApi.updateNote(id, payload),
    onSuccess: (note) => {
      qc.setQueryData(['note', note.id], note);
      qc.invalidateQueries({ queryKey: ['notes'] });
    },
  });
}

export function useTrashNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notesApi.trashNote,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notes'] }),
  });
}

export function useRestoreNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notesApi.restoreNote,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notes'] });
    },
  });
}

export function useDeleteNotePermanent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notesApi.deleteNotePermanent,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notes'] }),
  });
}

export function useUpdateNoteTags() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, tagIds }: { id: string; tagIds: string[] }) =>
      notesApi.updateNoteTags(id, tagIds),
    onSuccess: (note) => {
      qc.setQueryData(['note', note.id], note);
      qc.invalidateQueries({ queryKey: ['notes'] });
    },
  });
}
