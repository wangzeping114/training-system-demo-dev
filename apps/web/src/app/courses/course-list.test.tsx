import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CourseListPage } from '@/app/courses/course-list'
import { getCourses } from '@/lib/courses'
import type {
  CourseDirectoryResponse,
  CourseSummary,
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
  getCourses: vi.fn(),
  setCourseFavorite: vi.fn(),
}))

const course: CourseSummary = {
  id: 'course-1',
  title: '安全培训课程',
  description: '安全培训合成简介。',
  coverUrl: null,
  category: '信息安全',
  difficulty: '入门',
  instructorName: '合成讲师',
  durationMinutes: 45,
  learnerCount: 6,
  isFavorite: false,
  createdAt: '2026-12-01T00:00:00Z',
  enrollmentStatus: null,
}

function directoryResult(
  overrides: Partial<CourseDirectoryResponse> = {},
): CourseDirectoryResponse {
  return {
    items: [course],
    page: 1,
    size: 12,
    total: 1,
    totalPages: 1,
    categoryCounts: { all: 24, info: 8, software: 8, ai: 8 },
    ...overrides,
  }
}

function renderCourseList(initialEntry = '/courses') {
  const router = createMemoryRouter(
    [{ path: '/courses', element: <CourseListPage /> }],
    { initialEntries: [initialEntry] },
  )
  return { router, ...render(<RouterProvider router={router} />) }
}

afterEach(() => {
  vi.resetAllMocks()
})

describe('CourseListPage', () => {
  it('restores combined URL filters, clamps an out-of-range page, and keeps full category counts', async () => {
    vi.mocked(getCourses).mockResolvedValueOnce(
      directoryResult({ page: 2, total: 13, totalPages: 2 }),
    ).mockResolvedValueOnce(directoryResult({ page: 2, total: 13, totalPages: 2 }))
    const { router } = renderCourseList(
      '/courses?keyword=secure&category=info&difficulty=basic&sort=popular&page=9',
    )

    await waitFor(() => {
      expect(getCourses).toHaveBeenCalledWith({
        keyword: 'secure',
        category: 'info',
        difficulty: 'basic',
        sort: 'popular',
        page: 9,
        size: 12,
      })
    })
    expect(await screen.findByText('安全培训课程')).toBeVisible()
    expect(router.state.location.search).toContain('page=2')
    expect(screen.getByRole('group', { name: '课程分类' })).toHaveTextContent(
      '24',
    )
    expect(
      screen.getByRole('button', { name: /信息安全.*8/ }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(
      within(screen.getByRole('group', { name: '课程难度' })).getByRole(
        'button',
        { name: '入门' },
      ),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('resets paging when a filter changes and supports keyboard selection', async () => {
    vi.mocked(getCourses)
      .mockResolvedValueOnce(
        directoryResult({ page: 2, total: 13, totalPages: 2 }),
      )
      .mockResolvedValueOnce(directoryResult({ page: 1, total: 1, totalPages: 1 }))
    const user = userEvent.setup()
    const { router } = renderCourseList('/courses?category=info&page=2')

    const software = await screen.findByRole('button', {
      name: /软件开发.*8/,
    })
    software.focus()
    expect(software).toHaveFocus()
    await user.keyboard('{Enter}')

    await waitFor(() => expect(getCourses).toHaveBeenCalledTimes(2))
    expect(getCourses).toHaveBeenLastCalledWith({
      category: 'software',
      page: 1,
      size: 12,
    })
    expect(router.state.location.search).toContain('category=software')
    expect(router.state.location.search).not.toContain('page=')
  })

  it('shows loading, empty, and recoverable error states without stale cards', async () => {
    vi.mocked(getCourses).mockImplementationOnce(() => new Promise(() => {}))
    const loadingView = renderCourseList()
    expect(screen.getByRole('status')).toHaveTextContent('正在加载课程')
    loadingView.unmount()

    vi.mocked(getCourses).mockResolvedValueOnce(
      directoryResult({ items: [], total: 0, totalPages: 0 }),
    ).mockResolvedValueOnce(directoryResult())
    const emptyView = renderCourseList('/courses?category=ai')
    expect(await screen.findByText('没有符合条件的课程')).toBeVisible()
    expect(screen.queryByText('安全培训课程')).not.toBeInTheDocument()
    const emptyState = screen
      .getByRole('heading', { name: '没有符合条件的课程' })
      .closest('section')
    await userEvent.setup().click(
      within(emptyState!).getByRole('button', { name: '清除筛选条件' }),
    )
    expect(await screen.findByText('安全培训课程')).toBeVisible()
    emptyView.unmount()

    vi.mocked(getCourses)
      .mockRejectedValueOnce(new Error('network unavailable'))
      .mockResolvedValueOnce(directoryResult())
    renderCourseList()
    expect(await screen.findByRole('alert')).toHaveTextContent('课程加载失败')
    await userEvent.setup().click(screen.getByRole('button', { name: '重新加载' }))
    expect(await screen.findByText('安全培训课程')).toBeVisible()
  })

  it('keeps URL state in links and exposes keyboard-operable paging', async () => {
    vi.mocked(getCourses).mockResolvedValueOnce(
      directoryResult({ total: 13, totalPages: 2 }),
    ).mockResolvedValueOnce(
      directoryResult({ page: 2, total: 13, totalPages: 2 }),
    )
    const user = userEvent.setup()
    const { router } = renderCourseList('/courses?page=1')

    await screen.findByText('安全培训课程')
    const nextPage = screen.getByRole('button', { name: '下一页' })
    nextPage.focus()
    expect(nextPage).toHaveFocus()
    await user.keyboard('{Enter}')

    await waitFor(() => expect(router.state.location.search).toContain('page=2'))
    expect(screen.getByRole('button', { name: '第 2 页' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })
})
