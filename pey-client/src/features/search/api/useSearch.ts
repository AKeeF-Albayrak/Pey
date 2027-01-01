import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { searchSampleAuctions } from '../../../sample/sampleData'
import type { SearchFilters } from '../searchFilters'

export function useSearch(filters: SearchFilters) {
  return useQuery({
    queryKey: ['search', filters],
    queryFn: async () => searchSampleAuctions(filters), // TODO (phase 6): GET /search
    placeholderData: keepPreviousData,
  })
}
