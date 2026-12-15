import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MyCoursesPage } from '@/app/courses/my-courses'
import { getMyCourses } from '@/lib/courses'
import type {
  CourseSummary,
  MyCoursesResponse,
} from '@/types/api'

vi.mock('@/lib/courses', () => ({
  COURSE_CATEGORY_LABELS: {
    info: '信息安全',
    software: '软件开发',
    ai: 'AI 开发能力',
  },
  COURSE_DIFFICULTY_LABELS: {
    basic: '入门',
    mid: '进阶',
    advanced: '高阶',
  },
  getMyCourses: vi.fn(),
  setCourseFavorite: vi.fn(),
}))

const course: CourseSummary = {
  id: 'course-1',
  title: '安全培训课程',
  description: '用于验证我的课程的合成简介。',
  coverUrl: null,
  category: '信息安全',
  difficulty: '入门',
  instructorName: '合成讲师',
  durationMinutes: 45,
  learnerCount: 6,
  isFavorite: false,
  createdAt: '2026-12-01T00:00:00Z',
  enrollmentStatus: '学习中',
}

function myCoursesResult(
  items: CourseSummary[] = [course],
  overrides: Partial<MyCoursesResponse> = {},
): MyCoursesResponse {
  return {
    items,
    page: 1,
    size: 12,
    total: items.length,
    totalPages: items.length ? 1 : 0,
    tabCounts: { studying: 3, completed: 2, favorite: 5 },
    ...overrides,
  }
}

function renderMyCourses(initialEntry = '/courses?tab=studying') {
  const router = createMemoryRouter(
    [{ path: '/courses', element: <MyCoursesPage /> }],
    { initialEntries: [initialEntry] },
  )
  return { router, ...render(<RouterProvider router={router} />) }
}

afterEach(() => {
  vi.resetAllMocks()
})

describe('MyCoursesPage', () => {
  it('shows full tab counts and requests the selected tab without losing overlap', async () => {
    vi.mocked(getMyCourses)
      .mockResolvedValueOnce(myCoursesResult())
      .mockResolvedValueOnce(
        myCoursesResult([{ ...course, isFavorite: true }]),
      )
    const user = userEvent.setup()
    const { router } = renderMyCourses()

    expect(await screen.findByText('安全培训课程')).toBeVisible()
    expect(screen.getByRole('tab', { name: /学习中/ })).toHaveTextContent('3')
    expect(screen.getByRole('tab', { name: /已完成/ })).toHaveTextContent('2')
    expect(screen.getByRole('tab', { name: /已收藏/ })).toHaveTextContent('5')

    await user.click(screen.getByRole('tab', { name: /已收藏/ }))
    expect(await screen.findByRole('tab', { name: /已收藏/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(router.state.location.search).toContain('tab=favorite')
    expect(getMyCourses).toHaveBeenLastCalledWith({
      tab: 'favorite',
      page: 1,
      size: 12,
    })
  })

  it('debounces current-tab search without adding the keyword to the URL', async () => {
    vi.mocked(getMyCourses)
      .mockResolvedValueOnce(myCoursesResult())
      .mockResolvedValueOnce(myCoursesResult())
    const user = userEvent.setup()
    const { router } = renderMyCourses('/courses?tab=favorite')

    await screen.findByText('安全培训课程')
    await user.type(
      screen.getByRole('searchbox', { name: '在当前课程中快速检索' }),
      '合成讲师',
    )
    await waitFor(
      () =>
        expect(getMyCourses).toHaveBeenLastCalledWith({
          tab: 'favorite',
          keyword: '合成讲师',
          page: 1,
          size: 12,
        }),
      { timeout: 1500 },
    )
    expect(router.state.location.search).toBe('?tab=favorite')
  })

  it('ignores a stale response after changing tabs', async () => {
    let resolveStudying!: (result: MyCoursesResponse) => void
    vi.mocked(getMyCourses)
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolveStudying = resolve
        }),
      )
      .mockResolvedValueOnce(
        myCoursesResult([{ ...course, id: 'favorite-course', title: '收藏课程' }]),
      )
    const user = userEvent.setup()
    renderMyCourses()

    await user.click(await screen.findByRole('tab', { name: /已收藏/ }))
    expect(await screen.findByText('收藏课程')).toBeVisible()
    resolveStudying(
      myCoursesResult([{ ...course, title: '过期学习中课程' }]),
    )
    await waitFor(() => {
      expect(screen.queryByText('过期学习中课程')).not.toBeInTheDocument()
      expect(screen.getByText('收藏课程')).toBeVisible()
    })
  })

  it('distinguishes empty search from an empty tab and recovers from errors', async () => {
    vi.mocked(getMyCourses)
      .mockResolvedValueOnce(myCoursesResult())
      .mockResolvedValueOnce(myCoursesResult([], { total: 0, totalPages: 0 }))
      .mockResolvedValueOnce(myCoursesResult())
      .mockRejectedValueOnce(new Error('network unavailable'))
      .mockResolvedValueOnce(myCoursesResult())
    const user = userEvent.setup()
    const { router } = renderMyCourses()

    await screen.findByText('安全培训课程')
    const search = screen.getByRole('searchbox', { name: '在当前课程中快速检索' })
    await user.type(search, 'no-match')
    expect(await screen.findByRole('heading', { name: '没有匹配的课程' })).toBeVisible()
    expect(router.state.location.search).not.toContain('keyword=')
    await user.click(screen.getByRole('button', { name: '清空检索' }))
    expect(await screen.findByText('安全培训课程')).toBeVisible()

    await user.click(screen.getByRole('tab', { name: /已完成/ }))
    expect(await screen.findByRole('alert')).toHaveTextContent('课程加载失败')
    await user.click(screen.getByRole('button', { name: '重新加载' }))
    expect(await screen.findByText('安全培训课程')).toBeVisible()
  })
})
