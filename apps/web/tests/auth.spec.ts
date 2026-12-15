import { expect, test, type Page } from '@playwright/test'
import { randomBytes } from 'node:crypto'
import type { LoginRequest } from '../src/types/api'

interface LoginAttempt {
  username: string
  rememberMe: boolean
  xsrfToken: string | null
}

async function mockAuthenticationApi(page: Page) {
  const testPassword = randomBytes(24).toString('base64url')
  let authenticated = false
  let tokenSequence = 0
  let lastLogin: LoginAttempt | undefined

  await page.route('**/api/antiforgery', async (route) => {
    tokenSequence += 1
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: {
        'Set-Cookie': `XSRF-TOKEN=token-${tokenSequence}; Path=/; SameSite=Lax`,
      },
      body: JSON.stringify({
        data: { requestToken: `token-${tokenSequence}` },
      }),
    })
  })

  await page.route('**/api/auth/me', async (route) => {
    await route.fulfill(
      authenticated
        ? {
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              data: {
                id: 'student-id',
                displayName: '测试学员',
                roles: ['student'],
              },
            }),
          }
        : {
            status: 401,
            contentType: 'application/problem+json',
            body: JSON.stringify({
              status: 401,
              title: '未认证',
              detail: '请先登录。',
            }),
          },
    )
  })

  await page.route('**/api/auth/login', async (route) => {
    const request = route.request()
    const credentials = request.postDataJSON() as LoginRequest
    lastLogin = {
      username: credentials.username,
      rememberMe: credentials.rememberMe,
      xsrfToken: request.headers()['x-xsrf-token'] ?? null,
    }

    if (credentials.password !== testPassword) {
      await route.fulfill({
        status: 401,
        contentType: 'application/problem+json',
        body: JSON.stringify({
          status: 401,
          title: '登录失败',
          detail: '用户名或密码错误。',
        }),
      })
      return
    }

    authenticated = true
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: {
        'Set-Cookie': credentials.rememberMe
          ? 'Training.Auth=mock; Path=/; Expires=Wed, 01 Jan 2031 00:00:00 GMT; HttpOnly; SameSite=Lax'
          : 'Training.Auth=mock; Path=/; HttpOnly; SameSite=Lax',
      },
      body: JSON.stringify({
        data: {
          id: 'student-id',
          displayName: '测试学员',
          roles: ['student'],
        },
      }),
    })
  })

  await page.route('**/api/auth/logout', async (route) => {
    authenticated = false
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ data: null }),
    })
  })

  return {
    testPassword,
    getLastLogin: () => lastLogin,
  }
}

test('protects dashboard, logs in with antiforgery, and clears access on logout', async ({
  page,
}) => {
  const api = await mockAuthenticationApi(page)
  await page.setViewportSize({ width: 1113, height: 850 })
  await page.goto('/app/dashboard')

  await expect(
    page.getByRole('heading', { name: '欢迎登录企业培训中心' }),
  ).toBeVisible()
  expect(new URL(page.url()).searchParams.get('redirect')).toBe('/dashboard')

  await page.getByLabel('登录账号').fill('student1')
  await page.getByLabel('登录密码').fill(api.testPassword)
  await expect(
    page.getByLabel('在此工作站记住我（30 天免密）'),
  ).not.toBeChecked()
  await page.getByRole('button', { name: '立即登录' }).click()

  await expect(
    page.getByRole('heading', { name: '下午好，测试学员' }),
  ).toBeVisible()
  await expect(page.getByText('静态示例数据')).toBeVisible()
  await expect(
    page.getByRole('heading', { name: '待学课程与进度' }),
  ).toBeVisible()
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.documentElement.scrollHeight -
          document.documentElement.clientHeight,
      ),
    )
    .toBe(0)
  expect(
    await page
      .getByRole('main')
      .evaluate((main) => main.scrollHeight > main.clientHeight),
  ).toBe(true)
  expect(api.getLastLogin()).toEqual({
    username: 'student1',
    rememberMe: false,
    xsrfToken: 'token-1',
  })

  await page.getByRole('button', { name: '退出登录' }).click()
  await expect(
    page.getByRole('heading', { name: '欢迎登录企业培训中心' }),
  ).toBeVisible()
  await page.goto('/app/dashboard')
  await expect(
    page.getByRole('heading', { name: '欢迎登录企业培训中心' }),
  ).toBeVisible()
})

test('keeps remembered-login choice and shows a generic credential failure', async ({
  page,
}) => {
  const api = await mockAuthenticationApi(page)
  const incorrectPassword = randomBytes(24).toString('base64url')
  await page.goto('/app/login')

  await page.getByLabel('登录账号').fill('student1')
  await page.getByLabel('登录密码').fill(incorrectPassword)
  await page.getByLabel('在此工作站记住我（30 天免密）').check()
  await page.getByRole('button', { name: '立即登录' }).click()

  await expect(page.getByText('账号或密码不正确')).toBeVisible()
  expect(api.getLastLogin()).toMatchObject({
    rememberMe: true,
    xsrfToken: 'token-1',
  })
  await expect(page.getByText('用户名或密码错误。')).not.toBeVisible()
})

test('keeps dashboard full-width and uses an overlay navigation drawer on narrow screens', async ({
  page,
}) => {
  const api = await mockAuthenticationApi(page)
  await page.addInitScript(() =>
    localStorage.setItem('ts-demo-sidebar-collapsed', 'true'),
  )
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/app/dashboard')

  await page.getByLabel('登录账号').fill('student1')
  await page.getByLabel('登录密码').fill(api.testPassword)
  await page.getByRole('button', { name: '立即登录' }).click()
  await expect(
    page.getByRole('heading', { name: '下午好，测试学员' }),
  ).toBeVisible()

  const mainBox = await page.getByRole('main').boundingBox()
  expect(mainBox?.x).toBe(0)
  expect(mainBox?.width).toBe(390)

  const navigation = page.locator('#student-primary-navigation')
  await page.getByRole('button', { name: '打开导航菜单' }).click()
  await expect(navigation).toHaveAttribute('aria-hidden', 'false')
  expect((await navigation.boundingBox())?.width).toBeCloseTo(288)
  expect((await page.getByRole('main').boundingBox())?.width).toBe(390)
  await expect(
    navigation.getByRole('link', { name: '课程中心' }),
  ).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(navigation).toHaveAttribute('aria-hidden', 'true')

  await page.getByRole('button', { name: '打开导航菜单' }).click()
  await navigation.getByRole('button', { name: '关闭导航菜单' }).click()
  await expect(navigation).toHaveAttribute('aria-hidden', 'true')

  await page.getByRole('button', { name: '打开导航菜单' }).click()
  await page
    .getByRole('button', { name: '关闭导航遮罩' })
    .click({ position: { x: 350, y: 400 } })
  await expect(navigation).toHaveAttribute('aria-hidden', 'true')

  await page.getByRole('button', { name: '打开导航菜单' }).click()
  await navigation.getByRole('link', { name: '工作台' }).click()
  await expect(navigation).toHaveAttribute('aria-hidden', 'true')

  expect(
    await page.evaluate(
      () => document.documentElement.scrollHeight - document.documentElement.clientHeight,
    ),
  ).toBe(0)
})
