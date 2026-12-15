import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppShell } from '@/components/appShell'
import { ThemeProvider } from '@/components/theme-provider'
import { logout } from '@/lib/auth'
import type { AuthenticatedUser } from '@/types/api'

vi.mock('@/lib/auth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/auth')>()),
  logout: vi.fn(),
}))

const mockLogout = vi.mocked(logout)
const user: AuthenticatedUser = {
  id: 'student-id',
  displayName: '测试学员',
  roles: ['student'],
}

function renderApp() {
  const router = createMemoryRouter(
    [
      {
        path: '/dashboard',
        element: (
          <ThemeProvider>
            <AppShell user={user}>
              <p>已登录工作台</p>
            </AppShell>
          </ThemeProvider>
        ),
      },
      { path: '/login', element: <p>登录页面</p> },
    ],
    { initialEntries: ['/dashboard'] },
  )
  return { router, ...render(<RouterProvider router={router} />) }
}

beforeEach(() => {
  mockLogout.mockReset()
})

describe('logout', () => {
  it('navigates to login only after the server confirms logout', async () => {
    const userEventInstance = userEvent.setup()
    mockLogout.mockResolvedValue()
    const { router } = renderApp()

    await userEventInstance.click(screen.getByRole('button', { name: '退出登录' }))

    expect(await screen.findByText('登录页面')).toBeVisible()
    expect(router.state.location.pathname).toBe('/login')
  })

  it('keeps the session UI visible when logout fails', async () => {
    const userEventInstance = userEvent.setup()
    mockLogout.mockRejectedValue(new Error('request failed'))
    renderApp()

    await userEventInstance.click(screen.getByRole('button', { name: '退出登录' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      '退出登录失败，请稍后重试。',
    )
    expect(screen.getByText('已登录工作台')).toBeVisible()
  })
})
