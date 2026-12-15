import {
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { Link, Navigate, Outlet, useLocation } from 'react-router'
import { AuthenticatedUserContext } from '@/app/auth-context'
import { ApiError, clearAntiforgeryToken } from '@/lib/apiClient'
import { getCurrentUser } from '@/lib/auth'
import type { AuthenticatedUser } from '@/types/api'

type AuthState =
  | { status: 'loading' }
  | { status: 'authenticated'; user: AuthenticatedUser }
  | { status: 'anonymous' }
  | { status: 'forbidden' }
  | { status: 'error' }

export function AuthGuard({ children }: { children?: ReactNode }) {
  const location = useLocation()
  const [attempt, setAttempt] = useState(0)
  const [authState, setAuthState] = useState<AuthState>({ status: 'loading' })

  useEffect(() => {
    let active = true
    getCurrentUser().then(
      (user) => {
        if (active) setAuthState({ status: 'authenticated', user })
      },
      (error: unknown) => {
        if (!active) return
        if (error instanceof ApiError && error.status === 401) {
          clearAntiforgeryToken()
          setAuthState({ status: 'anonymous' })
        } else if (error instanceof ApiError && error.status === 403) {
          setAuthState({ status: 'forbidden' })
        } else {
          setAuthState({ status: 'error' })
        }
      },
    )
    return () => {
      active = false
    }
  }, [attempt])

  if (authState.status === 'loading') {
    return (
      <main className="grid min-h-screen place-items-center text-muted-foreground">
        <p role="status">正在验证登录状态…</p>
      </main>
    )
  }

  if (authState.status === 'anonymous') {
    const redirect = `${location.pathname}${location.search}${location.hash}`
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(redirect)}`}
        replace
      />
    )
  }

  if (authState.status === 'error' || authState.status === 'forbidden') {
    return (
      <main className="grid min-h-screen place-items-center p-6">
        <div className="max-w-md space-y-3 text-center">
          <h1 className="text-xl font-semibold">
            {authState.status === 'forbidden' ? '无权访问' : '无法验证登录状态'}
          </h1>
          <p className="text-muted-foreground">
            {authState.status === 'forbidden'
              ? '当前账号没有访问此页面的权限。'
              : '请检查网络连接后重试。'}
          </p>
          {authState.status === 'forbidden' && (
            <p><Link className="text-primary underline" to="/login">重新登录</Link></p>
          )}
          <button
            className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground"
            onClick={() => {
              setAuthState({ status: 'loading' })
              setAttempt((current) => current + 1)
            }}
            type="button"
          >
            重新加载
          </button>
        </div>
      </main>
    )
  }

  return (
    <AuthenticatedUserContext.Provider value={authState.user}>
      {children ?? <Outlet />}
    </AuthenticatedUserContext.Provider>
  )
}
