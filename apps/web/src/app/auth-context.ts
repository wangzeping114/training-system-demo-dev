import { createContext, useContext } from 'react'
import type { AuthenticatedUser } from '@/types/api'

export const AuthenticatedUserContext = createContext<AuthenticatedUser | null>(
  null,
)

export function useAuthenticatedUser(): AuthenticatedUser | null {
  return useContext(AuthenticatedUserContext)
}

export function useRequiredAuthenticatedUser(): AuthenticatedUser {
  const user = useAuthenticatedUser()
  if (!user) {
    throw new Error('AuthenticatedUserContext is not available.')
  }
  return user
}
