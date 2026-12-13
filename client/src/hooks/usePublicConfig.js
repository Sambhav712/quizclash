import { useQuery } from '@tanstack/react-query';
import { configApi } from '../services/configApi.js';

export function usePublicConfig() {
  return useQuery({
    queryKey: ['public-config'],
    queryFn: configApi.getPublicConfig,
    staleTime: 30_000,
  });
}

