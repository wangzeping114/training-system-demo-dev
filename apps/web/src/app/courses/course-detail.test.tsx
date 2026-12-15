import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CourseDetailPage } from '@/app/courses/course-detail'
import { ApiError } from '@/lib/apiClient'
import {
  enrollInCourse,
  getCourse,
  setCourseFavorite,
} from '@/lib/courses'
import type { CourseDetail } from '@/types/api'

vi.mock('@/lib/courses', () => ({
  enrollInCourse: vi.fn(),
  getCourse: vi.fn(),
  setCourseFavorite: vi.fn(),
}))

const detail: CourseDetail = {
  id: 'security-101',
  title: '信息安全基础课程',
  description: '用于验证课程详情交互的合成课程简介。',
  coverUrl: null,
  category: '信息安全',
  difficulty: '入门',
  instructorName: '合成讲师',
  durationMinutes: 390,
  learnerCount: 18,
  isFavorite: false,
  createdAt: '2026-12-01T00:00:00Z',
  enrollmentStatus: null,
  chapters: [
    {
      id: 'chapter-1',
      title: '安全基础',
      sortOrder: 1,
      durationMinutes: 90,
      children: [
        {
          id: 'lesson-1',
          title: '账号安全',
          sortOrder: 1,
          durationMinutes: 45,
          children: [],
        },
      ],
    },
  ],
}

function renderCourseDetail() {
  const router = createMemoryRouter(
    [{ path: '/courses/:courseId', element: <CourseDetailPage /> }],
    { initialEntries: ['/courses/security-101'] },
  )
  return { router, ...render(<RouterProvider router={router} />) }
}

afterEach(() => {
  vi.resetAllMocks()
})

describe('CourseDetailPage', () => {
  it('shows course information and keyboard-operable two-level chapters', async () => {
    vi.mocked(getCourse).mockResolvedValue(detail)
    renderCourseDetail()

    expect(
      await screen.findByRole('heading', { name: detail.title, level: 1 }),
    ).toBeVisible()
    expect(screen.getByText(detail.description)).toBeVisible()
    expect(screen.getByText('18 人')).toBeVisible()
    expect(screen.getByRole('link', { name: '返回课程列表' })).toHaveAttribute(
      'href',
      '/courses',
    )

    const chapter = screen.getByRole('button', { name: /安全基础/ })
    expect(chapter).toHaveAttribute('aria-expanded', 'false')
    chapter.focus()
    expect(chapter).toHaveFocus()
    await userEvent.setup().keyboard('{Enter}')
    expect(chapter).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/节 1\.1：账号安全/)).toBeVisible()
    expect(screen.queryByRole('link', { name: /开始学习|继续学习/ })).toBeNull()
  })

  it('blocks duplicate enrollment while pending, refreshes state, and exposes no fake learning route', async () => {
    let resolveEnrollment!: (value: {
      courseId: string
      enrollmentStatus: '学习中'
      enrolledAt: string
      completedAt: null
    }) => void
    const pending = new Promise<{
      courseId: string
      enrollmentStatus: '学习中'
      enrolledAt: string
      completedAt: null
    }>((resolve) => {
      resolveEnrollment = resolve
    })
    vi.mocked(getCourse)
      .mockResolvedValueOnce(detail)
      .mockResolvedValueOnce({ ...detail, enrollmentStatus: '学习中' })
    vi.mocked(enrollInCourse).mockReturnValue(pending)
    const user = userEvent.setup()
    renderCourseDetail()

    const enrollButton = await screen.findByRole('button', { name: '立即报名' })
    await user.click(enrollButton)
    expect(enrollButton).toBeDisabled()
    expect(enrollButton).toHaveTextContent('报名中')
    await user.click(enrollButton)
    expect(enrollInCourse).toHaveBeenCalledTimes(1)
    resolveEnrollment({
      courseId: detail.id,
      enrollmentStatus: '学习中',
      enrolledAt: '2026-12-01T00:00:00Z',
      completedAt: null,
    })
    expect(
      await screen.findByRole('button', { name: '已报名 · 学习中' }),
    ).toBeDisabled()
    expect(await screen.findByText('在线学习功能本期暂未开放')).toBeVisible()
    expect(enrollInCourse).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(getCourse).toHaveBeenCalledTimes(2))
    expect(screen.queryByRole('link', { name: /开始学习|继续学习/ })).toBeNull()
  })

  it('allows a failed enrollment to be retried and refreshes the course state', async () => {
    vi.mocked(getCourse)
      .mockResolvedValueOnce(detail)
      .mockResolvedValueOnce({ ...detail, enrollmentStatus: '学习中' })
    vi.mocked(enrollInCourse)
      .mockRejectedValueOnce(new Error('request failed'))
      .mockResolvedValueOnce({
        courseId: detail.id,
        enrollmentStatus: '学习中',
        enrolledAt: '2026-12-01T00:00:00Z',
        completedAt: null,
      })
    const user = userEvent.setup()
    renderCourseDetail()

    await user.click(await screen.findByRole('button', { name: '立即报名' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('报名未能完成')
    await user.click(screen.getByRole('button', { name: '立即报名' }))
    expect(await screen.findByRole('button', { name: '已报名 · 学习中' })).toBeDisabled()
    expect(enrollInCourse).toHaveBeenCalledTimes(2)
    expect(getCourse).toHaveBeenCalledTimes(2)
  })

  it('refreshes the saved favorite state from the service', async () => {
    vi.mocked(getCourse)
      .mockResolvedValueOnce(detail)
      .mockResolvedValueOnce({ ...detail, isFavorite: true })
    vi.mocked(setCourseFavorite).mockResolvedValue({ isFavorite: true })
    const user = userEvent.setup()
    renderCourseDetail()

    await user.click(await screen.findByRole('button', { name: '收藏课程' }))
    expect(
      await screen.findByRole('button', { name: '取消收藏课程' }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(setCourseFavorite).toHaveBeenCalledWith(detail.id, true)
    expect(getCourse).toHaveBeenCalledTimes(2)
  })

  it.each([
    ['学习中', '已报名 · 学习中'],
    ['已完成', '已完成'],
  ] as const)(
    'does not offer enrollment for an existing %s course',
    async (status, buttonName) => {
      vi.mocked(getCourse).mockResolvedValue({
        ...detail,
        enrollmentStatus: status,
      })
      renderCourseDetail()

      expect(await screen.findByRole('button', { name: buttonName })).toBeDisabled()
      expect(enrollInCourse).not.toHaveBeenCalled()
      expect(screen.getByText('在线学习功能本期暂未开放')).toBeVisible()
      expect(screen.queryByRole('link', { name: /开始学习|继续学习/ })).toBeNull()
    },
  )

  it('shows a recoverable missing-course error and a route back to the directory', async () => {
    vi.mocked(getCourse)
      .mockRejectedValueOnce(new ApiError(404, '未找到课程', ''))
      .mockResolvedValueOnce(detail)
    renderCourseDetail()

    expect(await screen.findByRole('alert')).toHaveTextContent('未找到课程')
    expect(screen.getByRole('link', { name: '返回课程列表' })).toHaveAttribute(
      'href',
      '/courses',
    )
    await userEvent.setup().click(screen.getByRole('button', { name: '重新加载' }))
    expect(
      await screen.findByRole('heading', { name: detail.title, level: 1 }),
    ).toBeVisible()
  })
})
