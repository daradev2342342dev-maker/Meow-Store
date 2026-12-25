import { useQuery } from '@tanstack/react-query';
import api from './api';

export function useKhqrAvailability() {
  const { data, isError, isLoading } = useQuery({
    queryKey: ['khqr-availability'],
    queryFn: async () => {
      const { data } = await api.get('/payments/methods');
      return data.data.paymentMethods.some(method => method.id === 'cutluy' && method.active);
    },
    refetchInterval: 10000,
    refetchOnWindowFocus: true,
    retry: 1
  });
  return {
    available: data === true && !isError,
    notice: isLoading ? 'Checking KHQR availability…' : isError
      ? 'Unable to check KHQR availability.' : 'KHQR is temporarily closed.'
  };
}
