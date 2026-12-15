import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, clearAntiforgeryToken } from '@/lib/apiClient'
import {
  COURSE_CATEGORY_LABELS,
  COURSE_DIFFICULTY_LABELS,
  enrollInCourse,
  getCourse,
  getCourses,
  getMyCourses,
  setCourseFavorite,
} from '@/lib/courses'

afterEach(() => {
  clearAntiforgeryToken()
  vi.unstubAllGlobals()
})

describe('course API client', () => {
  it('exposes stable URL values with the approved Chinese labels', () => {
    expect(COURSE_CATEGORY_LABELS).toEqual({
      info: '信息安全',
      software: '软件开发',
      ai: 'AI 开发能力',
    })
    expect(COURSE_DIFFICULTY_LABELS).toEqual({
      basic: '入门',
      mid: '进阶',
      advanced: '高阶',
    })
  })

  it('maps directory filters to the API and unwraps the shared response', async () => {
    const result = {
      items: [],
      page: 2,
      size: 12,
      total: 0,
      totalPages: 0,
      categoryCounts: { all: 0, info: 0, software: 0, ai: 0 },
    }
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ data: result }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(
      getCourses({
        keyword: '安全培训',
        category: 'software',
        difficulty: 'advanced',
        sort: 'popular',
        page: 2,
        size: 12,
      }),
    ).resolves.toEqual(result)

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      '/api/courses?keyword=%E5%AE%89%E5%85%A8%E5%9F%B9%E8%AE%AD&category=software&difficulty=advanced&sort=popular&page=2&size=12',
    )
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      method: 'GET',
      credentials: 'include',
    })
    expect(new Headers(fetchMock.mock.calls[0]?.[1]?.headers).has('X-XSRF-TOKEN')).toBe(
      false,
    )
  })

  it('requests a detail by an encoded course ID and preserves the response labels', async () => {
    const result = {
      id: 'course-id',
      title: '合成课程',
      category: '信息安全',
      difficulty: '入门',
      instructorName: '合成讲师',
      chapters: [],
    }
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ data: result }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(getCourse('course/id')).resolves.toEqual(result)
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/courses/course%2Fid')
  })

  it('maps the selected course tab and keyword to the personal courses API', async () => {
    const result = {
      items: [],
      page: 1,
      size: 12,
      total: 0,
      totalPages: 0,
      tabCounts: { studying: 0, completed: 0, favorite: 0 },
    }
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ data: result }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(
      getMyCourses({ tab: 'favorite', keyword: '前端', page: 1, size: 12 }),
    ).resolves.toEqual(result)

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      '/api/me/courses?tab=favorite&keyword=%E5%89%8D%E7%AB%AF&page=1&size=12',
    )
  })

  it('sends enrollment and favorite writes through the shared antiforgery client', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({ data: { requestToken: 'course-csrf-token' } }),
      )
      .mockResolvedValueOnce(
        Response.json({
          data: {
            courseId: 'course-id',
            enrollmentStatus: '学习中',
            enrolledAt: '2026-12-01T00:00:00Z',
            completedAt: null,
          },
        }),
      )
      .mockResolvedValueOnce(Response.json({ data: { isFavorite: true } }))
    vi.stubGlobal('fetch', fetchMock)

    await enrollInCourse('course-id')
    await setCourseFavorite('course-id', true)

    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/antiforgery')
    expect(fetchMock.mock.calls[1]?.[0]).toBe('/api/courses/course-id/enrollment')
    expect(fetchMock.mock.calls[1]?.[1]).toMatchObject({ method: 'POST' })
    expect(
      new Headers(fetchMock.mock.calls[1]?.[1]?.headers).get('X-XSRF-TOKEN'),
    ).toBe('course-csrf-token')
    expect(fetchMock.mock.calls[2]?.[0]).toBe('/api/courses/course-id/favorite')
    expect(fetchMock.mock.calls[2]?.[1]).toMatchObject({
      method: 'PUT',
      body: JSON.stringify({ isFavorite: true }),
    })
    expect(
      new Headers(fetchMock.mock.calls[2]?.[1]?.headers).get('X-XSRF-TOKEN'),
    ).toBe('course-csrf-token')
  })

  it('propagates API errors without returning a successful fallback', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      Response.json(
        { status: 503, title: '服务暂不可用', detail: '请稍后重试。' },
        { status: 503 },
      ),
    )
    vi.stubGlobal('fetch', fetchMock)

    const request = getCourses({})
    await expect(request).rejects.toBeInstanceOf(ApiError)
    await expect(request).rejects.toMatchObject({
      status: 503,
      title: '服务暂不可用',
      message: '请稍后重试。',
    })
  })
})
