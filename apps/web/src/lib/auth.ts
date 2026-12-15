import { apiRequest, refreshAntiforgeryToken } from '@/lib/apiClient'
import type { AuthenticatedUser, LoginRequest } from '@/types/api'

export async function login(
  credentials: LoginRequest,
): Promise<AuthenticatedUser> {
  const user = await apiRequest<AuthenticatedUser>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
  await refreshAntiforgeryToken()
  return user
}

export function getCurrentUser(): Promise<AuthenticatedUser> {
  return apiRequest<AuthenticatedUser>('/auth/me')
}

export async function logout(): Promise<void> {
  await apiRequest<null>('/auth/logout', { method: 'POST' })
  await refreshAntiforgeryToken()
}

export function getSafeRedirect(redirect: string | null): string {
  if (
    !redirect ||
    !redirect.startsWith('/') ||
    redirect.startsWith('//') ||
    redirect.includes('\\') ||
    [...redirect].some((character) => character.charCodeAt(0) < 32)
  ) {
    return '/dashboard'
  }

  const target = new URL(redirect, window.location.origin)
  if (target.origin !== window.location.origin) {
    return '/dashboard'
  }

  let decodedPath = target.pathname
  try {
    decodeURIComponent(redirect)
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const nextPath = decodeURIComponent(decodedPath)
      if (nextPath === decodedPath) break
      decodedPath = nextPath
    }
  } catch {
    return '/dashboard'
  }

  if (
    decodedPath.startsWith('//') ||
    decodedPath.includes('\\') ||
    /^\/login(?:\/|$)/i.test(decodedPath) ||
    /^\/app(?:\/|$)/i.test(decodedPath)
  ) {
    return '/dashboard'
  }

  return `${target.pathname}${target.search}${target.hash}`
}
