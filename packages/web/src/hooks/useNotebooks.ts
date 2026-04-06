import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as notebooksApi from '../api/notebooks';

export function useNotebooks() {
  return useQuery({ queryKey: ['notebooks'], queryFn: notebooksApi.fetchNotebooks });
}

export function useCreateNotebook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notebooksApi.createNotebook,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notebooks'] }),
  });
}

export function useUpdateNotebook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      notebooksApi.updateNotebook(id, title),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notebooks'] }),
  });
}

export function useDeleteNotebook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notebooksApi.deleteNotebook,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notebooks'] });
      qc.invalidateQueries({ queryKey: ['notes'] });
    },
  });
}
