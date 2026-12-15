import type { ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthGuard } from '@/app/auth-guard'
import { ErrorBoundary, NotFoundPage } from '@/app/errors'
import { ApiError } from '@/lib/apiClient'
import { getCurrentUser } from '@/lib/auth'

vi.mock('@/lib/auth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/auth')>()),
  getCurrentUser: vi.fn(),
}))

const mockGetCurrentUser = vi.mocked(getCurrentUser)

function CrashingChild(): ReactNode {
  throw new Error('private test detail')
}

beforeEach(() => {
  mockGetCurrentUser.mockReset()
})

describe('application fallbacks', () => {
  it('renders a not-found page with a dashboard return link', () => {
    const router = createMemoryRouter(
      [
        {
          path: '*',
          element: <NotFoundPage />,
        },
      ],
      { initialEntries: ['/missing'] },
    )
    render(<RouterProvider router={router} />)

    expect(screen.getByRole('heading', { name: '页面不存在' })).toBeVisible()
    expect(screen.getByRole('link', { name: '返回工作台' })).toHaveAttribute(
      'href',
      '/dashboard',
    )
  })

  it('contains render errors without exposing exception details', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <ErrorBoundary>
        <CrashingChild />
      </ErrorBoundary>,
    )

    expect(screen.getByRole('heading', { name: '页面遇到问题' })).toBeVisible()
    expect(screen.queryByText('private test detail')).not.toBeInTheDocument()
    errorSpy.mockRestore()
  })

  it('retries a failed current-user request', async () => {
    const user = userEvent.setup()
    mockGetCurrentUser
      .mockRejectedValueOnce(new ApiError(500, 'Error', 'service unavailable'))
      .mockResolvedValueOnce({
        id: 'student-id',
        displayName: '测试学员',
        roles: ['student'],
      })
    const router = createMemoryRouter(
      [
        {
          path: '/dashboard',
          element: (
            <AuthGuard>
              <p>已认证工作台</p>
            </AuthGuard>
          ),
        },
      ],
      { initialEntries: ['/dashboard'] },
    )
    render(<RouterProvider router={router} />)

    await user.click(await screen.findByRole('button', { name: '重新加载' }))

    expect(await screen.findByText('已认证工作台')).toBeVisible()
    expect(mockGetCurrentUser).toHaveBeenCalledTimes(2)
  })

  it('distinguishes insufficient permissions from a network failure', async () => {
    mockGetCurrentUser.mockRejectedValueOnce(
      new ApiError(403, '无权限', '当前用户没有访问此资源的权限。'),
    )
    const router = createMemoryRouter(
      [{ path: '/dashboard', element: <AuthGuard /> }],
      { initialEntries: ['/dashboard'] },
    )
    render(<RouterProvider router={router} />)

    expect(await screen.findByRole('heading', { name: '无权访问' })).toBeVisible()
    expect(screen.getByText('当前账号没有访问此页面的权限。')).toBeVisible()
    expect(screen.queryByText('请检查网络连接后重试。')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: '重新登录' })).toHaveAttribute(
      'href',
      '/login',
    )
  })
})
