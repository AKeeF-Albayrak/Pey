import { useQuery } from '@tanstack/react-query'
import { sampleNotifications } from '../../../sample/sampleData'

export type Notification = { id: string; text: string; link: string; createdAt: string }

export function useNotifications() {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: async () => sampleNotifications, // TODO (phase 5): GET /me/notifications
  })
}
