import { request as httpsRequest } from 'node:https'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import type {
  CourseDetail,
  CourseSummary,
  CourseTabCounts,
} from '../src/types/api'

const courses: CourseSummary[] = [
  {
    id: 'security-101',
    title: '信息安全基础课程',
    description: '用于验证课程中心交互的合成课程简介。',
    coverUrl: null,
    category: '信息安全',
    difficulty: '入门',
    instructorName: '林老师',
    durationMinutes: 60,
    learnerCount: 18,
    isFavorite: false,
    createdAt: '2026-12-01T00:00:00Z',
    enrollmentStatus: null,
  },
  {
    id: 'software-api',
    title: '软件开发与 API 设计',
    description: '软件开发和 API 设计的合成课程简介。',
    coverUrl: null,
    category: '软件开发',
    difficulty: '进阶',
    instructorName: '陈老师',
    durationMinutes: 90,
    learnerCount: 24,
    isFavorite: false,
    createdAt: '2026-11-30T00:00:00Z',
    enrollmentStatus: null,
  },
  {
    id: 'ai-python',
    title: 'AI 开发能力实践',
    description: 'AI 开发能力的合成课程简介。',
    coverUrl: null,
    category: 'AI 开发能力',
    difficulty: '高阶',
    instructorName: '周老师',
    durationMinutes: 120,
    learnerCount: 12,
    isFavorite: false,
    createdAt: '2026-11-29T00:00:00Z',
    enrollmentStatus: null,
  },
]

async function mockCourseApi(page: Page) {
  let isFavorite = false
  let isEnrolled = false
  let directoryFailuresRemaining = 0
  let myCoursesFailuresRemaining = 0
  let directoryDelay = 0

  await page.route('**/api/auth/me', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        data: { id: 'synthetic-student', displayName: '测试学员', roles: ['student'] },
      }),
    }),
  )

  await page.route('**/api/antiforgery', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'Set-Cookie': 'XSRF-TOKEN=synthetic-token; Path=/; SameSite=Lax' },
      body: JSON.stringify({ data: { requestToken: 'synthetic-token' } }),
    }),
  )

  await page.route('**/api/courses**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const path = url.pathname

    if (path.endsWith('/enrollment') && request.method() === 'POST') {
      isEnrolled = true
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: {
            courseId: 'security-101',
            enrollmentStatus: '学习中',
            enrolledAt: '2026-12-01T00:00:00Z',
            completedAt: null,
          },
        }),
      })
      return
    }

    if (path.endsWith('/favorite') && request.method() === 'PUT') {
      isFavorite = (request.postDataJSON() as { isFavorite: boolean }).isFavorite
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: { isFavorite } }),
      })
      return
    }

    if (path === '/api/courses') {
      if (directoryDelay > 0) {
        await new Promise((resolve) => setTimeout(resolve, directoryDelay))
        directoryDelay = 0
      }
      if (directoryFailuresRemaining > 0) {
        directoryFailuresRemaining -= 1
        await route.fulfill({
          status: 503,
          contentType: 'application/problem+json',
          body: JSON.stringify({
            status: 503,
            title: '服务暂不可用',
            detail: '请稍后重试。',
          }),
        })
        return
      }

      const keyword = url.searchParams.get('keyword')?.trim().toLocaleLowerCase()
      const category = url.searchParams.get('category')
      const difficulty = url.searchParams.get('difficulty')
      let items = courses
        .map((course) => ({
          ...course,
          isFavorite: course.id === 'security-101' && isFavorite,
          enrollmentStatus:
            course.id === 'security-101' && isEnrolled ? '学习中' : null,
        }))
        .filter((course) => {
          const matchesCategory =
            !category ||
            (category === 'info' && course.category === '信息安全') ||
            (category === 'software' && course.category === '软件开发') ||
            (category === 'ai' && course.category === 'AI 开发能力')
          const matchesDifficulty =
            !difficulty ||
            (difficulty === 'basic' && course.difficulty === '入门') ||
            (difficulty === 'mid' && course.difficulty === '进阶') ||
            (difficulty === 'advanced' && course.difficulty === '高阶')
          const matchesKeyword =
            !keyword ||
            `${course.title} ${course.instructorName}`
              .toLocaleLowerCase()
              .includes(keyword)
          return matchesCategory && matchesDifficulty && matchesKeyword
        })
      if (keyword === 'no-match') items = []

      const pageNumber = Number(url.searchParams.get('page') ?? 1)
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: {
            items,
            page: pageNumber,
            size: 12,
            total: items.length || (category === 'info' ? 13 : 3),
            totalPages: category === 'info' ? 2 : 1,
            categoryCounts: { all: 24, info: 8, software: 8, ai: 8 },
          },
        }),
      })
      return
    }

    const courseId = path.split('/').at(-1)
    if (courseId !== 'security-101') {
      await route.fulfill({
        status: 404,
        contentType: 'application/problem+json',
        body: JSON.stringify({ status: 404, title: '未找到课程' }),
      })
      return
    }

    const detail: CourseDetail = {
      ...courses[0]!,
      isFavorite,
      enrollmentStatus: isEnrolled ? '学习中' : null,
      description: '用于验证课程中心交互的合成课程简介。',
      chapters: [
        {
          id: 'chapter-1',
          title: '安全基础',
          sortOrder: 1,
          durationMinutes: 60,
          children: [
            {
              id: 'lesson-1',
              title: '账号安全',
              sortOrder: 1,
              durationMinutes: 60,
              children: [],
            },
          ],
        },
      ],
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ data: detail }),
    })
  })

  await page.route('**/api/me/courses**', async (route) => {
    const url = new URL(route.request().url())
    if (myCoursesFailuresRemaining > 0) {
      myCoursesFailuresRemaining -= 1
      await route.fulfill({
        status: 503,
        contentType: 'application/problem+json',
        body: JSON.stringify({
          status: 503,
          title: '服务暂不可用',
          detail: '请稍后重试。',
        }),
      })
      return
    }

    const tab = url.searchParams.get('tab') ?? 'studying'
    const keyword = url.searchParams.get('keyword')?.trim().toLocaleLowerCase()
    let items = courses.filter((course) => {
      if (tab === 'favorite') return course.id === 'security-101' && isFavorite
      if (tab === 'completed') return course.id === 'software-api'
      return course.id === 'security-101' && isEnrolled
    })
    if (keyword) {
      items = items.filter((course) =>
        `${course.title} ${course.instructorName}`
          .toLocaleLowerCase()
          .includes(keyword),
      )
    }
    const tabCounts: CourseTabCounts = { studying: 3, completed: 2, favorite: 5 }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        data: {
          items,
          page: Number(url.searchParams.get('page') ?? 1),
          size: 12,
          total: items.length,
          totalPages: items.length ? 1 : 0,
          tabCounts,
        },
      }),
    })
  })

  return {
    failNextDirectory: () => {
      directoryFailuresRemaining = 2
    },
    failNextMyCourses: () => {
      myCoursesFailuresRemaining = 1
    },
    delayNextDirectory: (milliseconds: number) => {
      directoryDelay = milliseconds
    },
  }
}

test('restores directory filters, loading and empty states, and remains usable on mobile', async ({
  page,
}) => {
  const api = await mockCourseApi(page)
  api.delayNextDirectory(200)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/app/courses?category=info&page=2')

  await expect(page.getByRole('status')).toContainText('正在加载')
  await expect(
    page.getByRole('heading', { name: '全部课程' }),
  ).toBeVisible()
  await expect(
    page.getByRole('group', { name: '课程分类' }).getByRole('button', {
      name: /信息安全 8/,
    }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(page).toHaveURL(/category=info/)
  await expect(page).toHaveURL(/page=2/)

  const softwareFilter = page
    .getByRole('group', { name: '课程分类' })
    .getByRole('button', { name: /软件开发 8/ })
  await softwareFilter.focus()
  await expect(softwareFilter).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/category=software/)
  await expect(page).not.toHaveURL(/page=/)

  await page.getByRole('button', { name: 'AI 开发能力' }).click()
  await page
    .getByRole('searchbox', { name: '搜索课程名或讲师' })
    .fill('no-match')
  const noMatchHeading = page.getByRole('heading', {
    name: '没有符合条件的课程',
  })
  await expect(noMatchHeading).toBeVisible()
  await noMatchHeading
    .locator('xpath=..')
    .getByRole('button', { name: '清除筛选条件' })
    .click()
  await expect(page.getByText('信息安全基础课程')).toBeVisible()

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true)
})

test('opens chapter details and performs favorite and enrollment writes without a fake learning link', async ({
  page,
}) => {
  await mockCourseApi(page)
  await page.goto('/app/courses/security-101')

  await expect(
    page.getByRole('heading', { name: '信息安全基础课程', level: 1 }),
  ).toBeVisible()
  const chapter = page.getByRole('button', { name: /安全基础/ })
  await expect(chapter).toHaveAttribute('aria-expanded', 'false')
  await chapter.focus()
  await page.keyboard.press('Enter')
  await expect(chapter).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByText(/账号安全/)).toBeVisible()

  await page.getByRole('button', { name: '收藏课程' }).click()
  await expect(
    page.getByRole('button', { name: '取消收藏课程' }),
  ).toBeVisible()
  await page.getByRole('button', { name: '立即报名' }).click()
  await expect(
    page.getByRole('button', { name: '已报名 · 学习中' }),
  ).toBeDisabled()
  await expect(page.getByText('在线学习功能本期暂未开放')).toBeVisible()
  await expect(page.getByRole('link', { name: /开始学习|继续学习/ })).toHaveCount(
    0,
  )
})

test('keeps quick search out of the URL and recovers from my-course request errors', async ({
  page,
}) => {
  const api = await mockCourseApi(page)
  await page.goto('/app/courses')
  await page.getByRole('button', { name: '收藏《信息安全基础课程》' }).click()
  await expect(
    page.getByRole('button', { name: '取消收藏《信息安全基础课程》' }),
  ).toBeVisible()
  await page.getByRole('link', { name: '我的课程' }).click()

  await expect(page.getByRole('heading', { name: '我的课程' })).toBeVisible()
  await expect(page.getByRole('tab', { name: /学习中/ })).toContainText('3')
  await expect(page.getByRole('tab', { name: /已完成/ })).toContainText('2')
  await expect(page.getByRole('tab', { name: /已收藏/ })).toContainText('5')

  await page.getByRole('tab', { name: /已收藏/ }).click()
  await expect(page).toHaveURL(/tab=favorite/)
  const search = page.getByRole('searchbox', { name: '在当前课程中快速检索' })
  await search.fill('没有匹配')
  await expect(page.getByRole('heading', { name: '没有匹配的课程' })).toBeVisible()
  await expect(page).not.toHaveURL(/keyword=/)
  await page.getByRole('button', { name: '清空检索' }).click()
  await expect(page.getByText('信息安全基础课程')).toBeVisible()

  api.failNextMyCourses()
  await search.fill('信息安全')
  await expect(page.getByRole('alert')).toContainText('课程加载失败')
  await page.getByRole('button', { name: '重新加载' }).click()
  await expect(page.getByText('信息安全基础课程')).toBeVisible()
})

test('shows a recoverable directory error', async ({ page }) => {
  const api = await mockCourseApi(page)
  api.failNextDirectory()
  await page.goto('/app/courses')

  await expect(page.getByRole('alert')).toContainText('课程加载失败')
  await page.getByRole('button', { name: '重新加载' }).click()
  await expect(page.getByText('信息安全基础课程')).toBeVisible()
})

test('real isolated course flow uses Cookie, API and SQL Server', async ({
  browser,
}) => {
  test.skip(process.env.TRAININGSYSTEM_REAL_COURSE_E2E !== '1', 'Requires an isolated SQL Server fixture')
  const origin = process.env.TRAININGSYSTEM_REAL_COURSE_ORIGIN
  const username = process.env.TRAININGSYSTEM_REAL_COURSE_USER
  const password = process.env.TRAININGSYSTEM_REAL_COURSE_PASSWORD
  if (!origin || !username || !password || origin !== 'https://localhost:17452') {
    throw new Error('The isolated course E2E environment is incomplete.')
  }

  async function send(
    path: string,
    method: 'GET' | 'POST',
    headers: Record<string, string> = {},
    body?: string,
  ): Promise<{ status: number; cookies: string[]; body: string }> {
    return new Promise((resolve, reject) => {
      const request = httpsRequest(
        new URL(path, origin),
        { method, headers, rejectUnauthorized: false },
        (response) => {
          let text = ''
          response.setEncoding('utf8')
          response.on('data', (chunk: string) => { text += chunk })
          response.on('end', () => resolve({
            status: response.statusCode ?? 0,
            cookies: response.headers['set-cookie'] ?? [],
            body: text,
          }))
          response.on('error', () => reject(new Error('Isolated API response failed.')))
        },
      )
      request.on('error', () => reject(new Error('Isolated API request failed.')))
      if (body) request.write(body)
      request.end()
    })
  }

  const antiforgery = await send('/api/antiforgery', 'GET')
  if (antiforgery.status !== 200) throw new Error('Isolated antiforgery request failed.')
  const token: unknown = JSON.parse(antiforgery.body)
  if (
    typeof token !== 'object' || token === null || !('data' in token) ||
    typeof token.data !== 'object' || token.data === null ||
    !('requestToken' in token.data) || typeof token.data.requestToken !== 'string'
  ) {
    throw new Error('Isolated antiforgery response is invalid.')
  }
  const cookieHeader = antiforgery.cookies.map((cookie) => cookie.split(';')[0]).join('; ')
  const login = await send('/api/auth/login', 'POST', {
    'Content-Type': 'application/json',
    Cookie: cookieHeader,
    'X-XSRF-TOKEN': token.data.requestToken,
  }, JSON.stringify({ username, password, rememberMe: false }))
  if (login.status !== 200) throw new Error('Isolated authentication failed.')
  const authCookie = login.cookies.find((cookie) => cookie.startsWith('Training.Auth='))
  if (!authCookie) throw new Error('Isolated authentication cookie was not issued.')

  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 390, height: 844 },
  })
  try {
    const cookiePair = authCookie.split(';')[0]!
    const separator = cookiePair.indexOf('=')
    await context.addCookies([{
      name: cookiePair.slice(0, separator),
      value: cookiePair.slice(separator + 1),
      url: origin,
      httpOnly: true,
      secure: true,
    }])
    const page = await context.newPage()
    await page.goto(`${origin}/app/courses`)
    await expect(page.getByRole('heading', { name: '全部课程' })).toBeVisible()
    await expect(page.getByRole('button', { name: '第 2 页' })).toBeVisible()
    const screenshots = process.env.TRAININGSYSTEM_REAL_COURSE_SCREENSHOTS
    if (screenshots) {
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.screenshot({ path: join(screenshots, 'course-light.png') })
      await page.getByRole('button', { name: '切换到深色模式' }).click()
      await expect(page.locator('html')).toHaveClass(/dark/)
      await page.screenshot({ path: join(screenshots, 'course-dark.png') })
      await page.setViewportSize({ width: 390, height: 844 })
    }
    await page.getByRole('button', { name: '第 2 页' }).click()
    await expect(page).toHaveURL(/page=2/)
    await expect(page.getByText(/课程中心演示课程 21/)).toBeVisible()
    expect(await page.evaluate(() =>
      document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    )).toBe(true)

    await page.goto(`${origin}/app/courses/20020020-0000-4000-8000-000000000021`)
    await expect(page.getByRole('heading', { name: /课程中心演示课程 21/, level: 1 })).toBeVisible()
    const chapter = page.getByRole('button', { name: /第1章 核心知识/ })
    await chapter.focus()
    await page.keyboard.press('Enter')
    await expect(chapter).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByText('知识框架')).toBeVisible()
    await page.getByRole('button', { name: '收藏课程' }).click()
    await expect(page.getByRole('button', { name: '取消收藏课程' })).toBeVisible()
    await page.getByRole('button', { name: '立即报名' }).click()
    await expect(page.getByRole('button', { name: '已报名 · 学习中' })).toBeDisabled()
    await page.reload()
    await expect(page.getByRole('button', { name: '取消收藏课程' })).toBeVisible()
    await expect(page.getByRole('button', { name: '已报名 · 学习中' })).toBeDisabled()

    await page.getByRole('link', { name: '返回课程列表' }).click()
    await page.getByRole('link', { name: '我的课程' }).click()
    await expect(page.getByRole('tab', { name: /已完成/ })).toContainText('6')
    const search = page.getByRole('searchbox', { name: '在当前课程中快速检索' })
    await search.fill('演示课程 14')
    await expect(page.getByText(/课程中心演示课程 14/)).toBeVisible()
    await expect(page).not.toHaveURL(/keyword=/)
    await page.getByRole('tab', { name: /已收藏/ }).click()
    await expect(page.getByText(/课程中心演示课程 21/)).toBeVisible()
  } finally {
    await context.close()
  }
})
