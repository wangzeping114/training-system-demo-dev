import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { AppShell } from '@/components/appShell'
import { ThemeProvider } from '@/components/theme-provider'
import type { AuthenticatedUser } from '@/types/api'

const user: AuthenticatedUser = {
  id: 'student-id',
  displayName: '测试学员',
  roles: ['student'],
}

function renderShell() {
  const router = createMemoryRouter(
    [
      {
        path: '/dashboard',
        element: (
          <ThemeProvider>
            <AppShell user={user}>
              <p>工作台内容</p>
            </AppShell>
          </ThemeProvider>
        ),
      },
      {
        path: '/courses',
        element: (
          <ThemeProvider>
            <AppShell user={user}>
              <p>课程中心内容</p>
            </AppShell>
          </ThemeProvider>
        ),
      },
    ],
    { initialEntries: ['/dashboard'] },
  )

  return { router, ...render(<RouterProvider router={router} />) }
}

describe('AppShell', () => {
  it('persists collapsed navigation and theme preferences', async () => {
    const userEventInstance = userEvent.setup()
    localStorage.clear()
    renderShell()

    const sidebar = screen.getByRole('complementary', { name: '主导航' })
    expect(sidebar).toHaveClass('w-72')

    await userEventInstance.click(
      screen.getByRole('button', { name: '折叠侧边栏' }),
    )
    expect(sidebar).toHaveClass('w-20')
    expect(localStorage.getItem('ts-demo-sidebar-collapsed')).toBe('true')

    await userEventInstance.click(
      screen.getByRole('button', { name: '切换到深色模式' }),
    )
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem('ts-demo-theme')).toBe('dark')

    await userEventInstance.click(
      screen.getByRole('button', { name: '切换到浅色模式' }),
    )
    expect(localStorage.getItem('ts-demo-theme')).toBe('light')
    await userEventInstance.click(
      screen.getByRole('button', { name: '跟随系统主题' }),
    )
    expect(localStorage.getItem('ts-demo-theme')).toBe('system')
  })

  it('opens the course center while keeping unfinished business navigation unavailable', async () => {
    const userEventInstance = userEvent.setup()
    renderShell()

    const coursesLink = screen.getByRole('link', { name: '课程中心' })
    expect(coursesLink).toHaveAttribute('href', '/courses')
    expect(
      screen.getByRole('button', { name: '在线考试，暂不可用' }),
    ).toBeDisabled()
    expect(screen.getByText('工作台内容')).toBeVisible()

    await userEventInstance.click(coursesLink)
    expect(await screen.findByText('课程中心内容')).toBeVisible()
  })

  it('supports collapsing the sidebar with the keyboard', async () => {
    const userEventInstance = userEvent.setup()
    localStorage.clear()
    renderShell()

    await userEventInstance.tab()
    expect(
      screen.getByRole('button', { name: '折叠侧边栏' }),
    ).toHaveFocus()
    await userEventInstance.keyboard('{Enter}')

    expect(screen.getByRole('complementary', { name: '主导航' })).toHaveClass(
      'w-20',
    )
  })
})
