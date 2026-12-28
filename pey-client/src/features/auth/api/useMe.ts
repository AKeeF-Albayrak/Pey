import { useQuery } from '@tanstack/react-query'
import { api } from '../../../shared/api/client'
import { useAuthStore } from '../../../stores/authStore'

// Mirrors MeResponse in the API.
export type Me = {
  id: string
  email: string
  emailConfirmed: boolean
  fullName: string
  roles: string[]
  createdAt: string
}

export function useMe() {
  const isLoggedIn = useAuthStore((state) => state.session !== null)

  return useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const response = await api.get<Me>('/me')
      return response.data
    },
    enabled: isLoggedIn, // A visitor has no profile; asking would only give a 401.
    // No staleTime: the profile is asked again when the user returns to this tab, so an email
    // confirmed in another tab is noticed here without a page refresh.
  })
}
