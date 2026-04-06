import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as tagsApi from '../api/tags';

export function useTags() {
  return useQuery({ queryKey: ['tags'], queryFn: tagsApi.fetchTags });
}

export function useCreateTag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: tagsApi.createTag,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tags'] }),
  });
}

export function useDeleteTag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: tagsApi.deleteTag,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tags'] });
      qc.invalidateQueries({ queryKey: ['notes'] });
    },
  });
}
