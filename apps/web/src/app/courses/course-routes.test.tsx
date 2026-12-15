import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthGuard } from '@/app/auth-guard'
import { CourseDetailPage } from '@/app/courses/course-detail'
import { getCurrentUser } from '@/lib/auth'
import { getCourse } from '@/lib/courses'
import type { AuthenticatedUser, CourseDetail } from '@/types/api'

vi.mock('@/lib/auth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/auth')>()),
  getCurrentUser: vi.fn(),
}))

vi.mock('@/lib/courses', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/courses')>()),
  getCourse: vi.fn(),
}))

const user: AuthenticatedUser = {
  id: 'synthetic-student',
  displayName: '测试学员',
  roles: ['student'],
}

const course: CourseDetail = {
  id: 'security-101',
  title: '信息安全基础课程',
  description: '路由测试用合成课程简介。',
  coverUrl: null,
  category: '信息安全',
  difficulty: '入门',
  instructorName: '合成讲师',
  durationMinutes: 60,
  learnerCount: 1,
  isFavorite: false,
  createdAt: '2026-12-01T00:00:00Z',
  enrollmentStatus: null,
  chapters: [],
}

afterEach(() => {
  vi.clearAllMocks()
})

describe('course routes', () => {
  it('renders the course detail behind the authenticated route guard', async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(user)
    vi.mocked(getCourse).mockResolvedValue(course)
    const router = createMemoryRouter(
      [
        {
          path: '/courses/:courseId',
          element: (
            <AuthGuard>
              <CourseDetailPage />
            </AuthGuard>
          ),
        },
      ],
      { initialEntries: ['/courses/security-101'] },
    )
    render(<RouterProvider router={router} />)

    expect(
      await screen.findByRole('heading', { name: course.title, level: 1 }),
    ).toBeVisible()
    expect(getCurrentUser).toHaveBeenCalledOnce()
    expect(getCourse).toHaveBeenCalledWith(course.id)
  })
})
