import { useQuery } from '@tanstack/react-query';
import { getGeneralSettings } from './services';

export const useGeneralSettings = () =>
  useQuery({
    queryKey: ['settings', 'general'],
    queryFn: getGeneralSettings,
    staleTime: 1000 * 60 * 10, // 10 minutes cache
  });
