import { useQuery } from '@tanstack/react-query'
import { samplePayments } from '../../../sample/sampleData'

export function usePayments() {
  return useQuery({
    queryKey: ['payments'],
    queryFn: async () => samplePayments, // TODO (phase 4): GET /me/payments
  })
}
