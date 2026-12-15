import { Component, type ReactNode } from 'react'
import { Link } from 'react-router'

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="grid min-h-screen place-items-center bg-background p-6">
          <section className="max-w-md space-y-4 text-center">
            <h1 className="text-2xl font-semibold">页面遇到问题</h1>
            <p className="text-muted-foreground">
              页面暂时无法显示，请返回工作台或重新加载。
            </p>
            <a
              className="inline-flex rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground"
              href="/app/dashboard"
            >
              返回工作台
            </a>
          </section>
        </main>
      )
    }
    return this.props.children
  }
}

export function RouteErrorPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-background p-6">
      <section className="max-w-md space-y-4 text-center">
        <h1 className="text-2xl font-semibold">页面暂时无法显示</h1>
        <p className="text-muted-foreground">
          请返回工作台，或稍后重试。
        </p>
        <Link
          className="inline-flex rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground"
          to="/dashboard"
        >
          返回工作台
        </Link>
      </section>
    </main>
  )
}

export function NotFoundPage() {
  return (
    <main className="grid min-h-full place-items-center bg-background p-6">
      <section className="max-w-md space-y-4 text-center">
        <p className="text-sm font-semibold text-primary">404</p>
        <h1 className="text-2xl font-semibold">页面不存在</h1>
        <p className="text-muted-foreground">
          该页面尚未开放或地址不正确。
        </p>
        <Link
          className="inline-flex rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground"
          to="/dashboard"
        >
          返回工作台
        </Link>
      </section>
    </main>
  )
}
