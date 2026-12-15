import { afterEach, describe, expect, it, vi } from 'vitest'
import { clearAntiforgeryToken } from '@/lib/apiClient'
import { getSafeRedirect, login, logout } from '@/lib/auth'

function syntheticPassword() {
  const bytes = crypto.getRandomValues(new Uint8Array(24))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

afterEach(() => {
  clearAntiforgeryToken()
  vi.unstubAllGlobals()
})

describe('getSafeRedirect', () => {
  it('keeps safe application routes including query and hash', () => {
    expect(getSafeRedirect('/courses?page=2#current')).toBe(
      '/courses?page=2#current',
    )
  })

  it.each([
    'https://example.com',
    '//example.com/path',
    'javascript:alert(1)',
    '/login',
    '/login?redirect=/dashboard',
    '/%zz',
    '/%2525zz',
    '/app/dashboard',
    '/\\example.com',
    '',
    null,
  ])('falls back to the dashboard for unsafe redirect %s', (redirect) => {
    expect(getSafeRedirect(redirect)).toBe('/dashboard')
  })
})

describe('authentication antiforgery lifecycle', () => {
  it('uses a fresh token before login and refreshes it after identity changes', async () => {
    const password = syntheticPassword()
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({ data: { requestToken: 'anonymous-token' } }),
      )
      .mockResolvedValueOnce(
        Response.json({
          data: { id: 'student-id', displayName: '学员', roles: ['student'] },
        }),
      )
      .mockResolvedValueOnce(
        Response.json({ data: { requestToken: 'authenticated-token' } }),
      )
      .mockResolvedValueOnce(Response.json({ data: null }))
      .mockResolvedValueOnce(
        Response.json({ data: { requestToken: 'anonymous-again-token' } }),
      )
    vi.stubGlobal('fetch', fetchMock)

    await login({
      username: 'student1',
      password,
      rememberMe: false,
    })
    await logout()

    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/antiforgery')
    expect(
      new Headers(fetchMock.mock.calls[1]?.[1]?.headers).get('X-XSRF-TOKEN'),
    ).toBe('anonymous-token')
    expect(fetchMock.mock.calls[2]?.[0]).toBe('/api/antiforgery')
    expect(
      new Headers(fetchMock.mock.calls[3]?.[1]?.headers).get('X-XSRF-TOKEN'),
    ).toBe('authenticated-token')
    expect(fetchMock.mock.calls[4]?.[0]).toBe('/api/antiforgery')
  })
})
