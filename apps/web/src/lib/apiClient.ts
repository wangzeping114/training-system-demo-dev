import type { ApiResponse, AntiforgeryToken } from '@/types/api'

interface ProblemDetails {
  title?: string
  detail?: string
}

export class ApiError extends Error {
  readonly status: number
  readonly title: string

  constructor(
    status: number,
    title: string,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.title = title
  }
}

let antiforgeryToken: string | null = null

async function toApiError(response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null)
  const details =
    typeof body === 'object' && body !== null
      ? (body as ProblemDetails)
      : {}

  return new ApiError(
    response.status,
    details.title ?? '请求失败',
    details.detail ?? '请求未能完成，请稍后重试。',
  )
}

async function readData<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw await toApiError(response)
  }

  const result = (await response.json()) as ApiResponse<T>
  return result.data
}

export async function refreshAntiforgeryToken(): Promise<void> {
  antiforgeryToken = null
  const response = await fetch('/api/antiforgery', {
    credentials: 'include',
    headers: { Accept: 'application/json' },
  })
  const result = await readData<AntiforgeryToken>(response)
  antiforgeryToken = result.requestToken
}

async function getAntiforgeryToken(): Promise<string> {
  if (!antiforgeryToken) {
    await refreshAntiforgeryToken()
  }
  if (!antiforgeryToken) {
    throw new Error('防伪令牌获取失败。')
  }
  return antiforgeryToken
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const method = (init.method ?? 'GET').toUpperCase()
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')

  if (init.body && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    headers.set('X-XSRF-TOKEN', await getAntiforgeryToken())
  }

  const response = await fetch(`/api${path}`, {
    ...init,
    method,
    headers,
    credentials: 'include',
  })
  return readData<T>(response)
}

export function clearAntiforgeryToken(): void {
  antiforgeryToken = null
}
