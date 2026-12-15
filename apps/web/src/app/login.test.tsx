import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LoginPage } from '@/app/login'
import { AuthGuard } from '@/app/auth-guard'
import { ApiError } from '@/lib/apiClient'
import { getCurrentUser, login } from '@/lib/auth'
import { ThemeProvider } from '@/components/theme-provider'

vi.mock('@/lib/auth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/auth')>()),
  getCurrentUser: vi.fn(),
  login: vi.fn(),
}))

const mockLogin = vi.mocked(login)
const mockGetCurrentUser = vi.mocked(getCurrentUser)

function syntheticPassword() {
  const bytes = crypto.getRandomValues(new Uint8Array(24))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function renderLogin(path = '/login') {
  const router = createMemoryRouter(
    [
      { path: '/login', element: <LoginPage /> },
      {
        path: '/dashboard',
        element: (
          <AuthGuard>
            <p>工作台路由</p>
          </AuthGuard>
        ),
      },
      { path: '/profile', element: <p>个人中心路由</p> },
    ],
    { initialEntries: [path] },
  )

  return {
    router,
    ...render(
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>,
    ),
  }
}

beforeEach(() => {
  localStorage.removeItem('ts-demo-theme')
  mockLogin.mockReset()
  mockGetCurrentUser.mockReset()
  mockGetCurrentUser.mockResolvedValue({
    id: 'student-id',
    displayName: '测试学员',
    roles: ['student'],
  })
  mockLogin.mockResolvedValue({
    id: 'student-id',
    displayName: '测试学员',
    roles: ['student'],
  })
})

describe('LoginPage', () => {
  it('redirects an unauthenticated route to login with a safe return path', async () => {
    mockGetCurrentUser.mockRejectedValue(
      new ApiError(401, 'Unauthorized', 'unauthorized'),
    )
    renderLogin('/dashboard')

    expect(await screen.findByText('欢迎登录企业培训中心')).toBeVisible()
    expect(screen.queryByText('工作台路由')).not.toBeInTheDocument()
  })

  it('shows required errors and focuses the first invalid field', async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.click(screen.getByRole('button', { name: '立即登录' }))

    expect(await screen.findByText('请输入账号')).toBeVisible()
    expect(screen.getByText('请输入密码')).toBeVisible()
    expect(document.activeElement).toBe(screen.getByLabelText('登录账号'))
    expect(mockLogin).not.toHaveBeenCalled()
  })

  it('rejects usernames over 64 characters and passwords shorter than six', async () => {
    const user = userEvent.setup()
    renderLogin()
    fireEvent.change(screen.getByLabelText('登录账号'), {
      target: { value: 'u'.repeat(65) },
    })
    await user.type(screen.getByLabelText('登录密码'), '12345')
    await user.click(screen.getByRole('button', { name: '立即登录' }))

    expect(await screen.findByText('账号不能超过 64 个字符')).toBeVisible()
    expect(screen.getByText('密码至少 6 位')).toBeVisible()
    expect(document.activeElement).toBe(screen.getByLabelText('登录账号'))
  })

  it('clears field errors as the user edits them', async () => {
    const user = userEvent.setup()
    renderLogin()
    await user.click(screen.getByRole('button', { name: '立即登录' }))
    await user.type(screen.getByLabelText('登录账号'), 'student1')

    expect(screen.queryByText('请输入账号')).not.toBeInTheDocument()
  })

  it('submits the remember choice and navigates to a safe redirect', async () => {
    const user = userEvent.setup()
    const password = syntheticPassword()
    const { router } = renderLogin('/login?redirect=%2Fprofile')
    await user.type(screen.getByLabelText('登录账号'), 'student1')
    await user.type(screen.getByLabelText('登录密码'), password)
    expect(
      screen.getByLabelText('在此工作站记住我（30 天免密）'),
    ).not.toBeChecked()
    await user.click(screen.getByLabelText('在此工作站记住我（30 天免密）'))
    await user.click(screen.getByRole('button', { name: '立即登录' }))

    await waitFor(() => expect(mockLogin).toHaveBeenCalled())
    await waitFor(() => expect(router.state.location.pathname).toBe('/profile'))
    expect(mockLogin).toHaveBeenCalledWith({
      username: 'student1',
      password,
      rememberMe: true,
    })
  })

  it('shows one generic credential message for unauthorized login', async () => {
    const user = userEvent.setup()
    const password = syntheticPassword()
    mockLogin.mockRejectedValue(
      new ApiError(401, 'Unauthorized', 'unauthorized'),
    )
    renderLogin()
    await user.type(screen.getByLabelText('登录账号'), 'student1')
    await user.type(screen.getByLabelText('登录密码'), password)
    await user.click(screen.getByRole('button', { name: '立即登录' }))

    expect(await screen.findByText('账号或密码不正确')).toBeVisible()
    expect(
      screen.getByText('请确认账号是否正确，或联系人力资源部重置密码'),
    ).toBeVisible()
  })

  it('shows a recoverable network error and disables duplicate submission', async () => {
    const user = userEvent.setup()
    const password = syntheticPassword()
    let rejectLogin: (reason: Error) => void = () => undefined
    mockLogin.mockReturnValue(
      new Promise((_, reject) => {
        rejectLogin = reject
      }),
    )
    renderLogin()
    await user.type(screen.getByLabelText('登录账号'), 'student1')
    await user.type(screen.getByLabelText('登录密码'), password)
    await user.click(screen.getByRole('button', { name: '立即登录' }))

    expect(screen.getByRole('button', { name: '登录中…' })).toBeDisabled()
    rejectLogin(new TypeError('network unavailable'))
    expect(await screen.findByText('暂时无法连接服务器，请稍后重试。')).toBeVisible()
  })

  it('distinguishes server errors from invalid credentials and network failures', async () => {
    const user = userEvent.setup()
    const password = syntheticPassword()
    mockLogin.mockRejectedValue(
      new ApiError(500, 'Internal Server Error', 'server failed'),
    )
    renderLogin()
    await user.type(screen.getByLabelText('登录账号'), 'student1')
    await user.type(screen.getByLabelText('登录密码'), password)
    await user.click(screen.getByRole('button', { name: '立即登录' }))

    expect(await screen.findByText('登录暂不可用')).toBeVisible()
    expect(screen.getByText('登录请求未能完成，请稍后重试。')).toBeVisible()
    expect(screen.queryByText('账号或密码不正确')).not.toBeInTheDocument()
  })

  it('shows an explicit not-integrated message for external login and password recovery', async () => {
    const user = userEvent.setup()
    renderLogin()
    await user.click(screen.getByRole('tab', { name: '企业微信' }))
    expect(await screen.findByText('企业微信登录暂未接入')).toBeVisible()

    await user.click(screen.getByRole('tab', { name: '账号密码登录' }))
    await user.click(screen.getByRole('button', { name: '忘记密码？' }))
    expect(await screen.findByText('忘记密码功能暂未接入，请联系人力资源部。')).toBeVisible()
  })
})
