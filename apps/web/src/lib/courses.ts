import { apiRequest } from '@/lib/apiClient'
import type {
  CourseCategoryFilter,
  CourseCategoryLabel,
  CourseDetail,
  CourseDifficultyFilter,
  CourseDifficultyLabel,
  CourseDirectoryQuery,
  CourseDirectoryResponse,
  CourseEnrollment,
  CourseFavorite,
  MyCoursesQuery,
  MyCoursesResponse,
} from '@/types/api'

export const COURSE_CATEGORY_LABELS = {
  info: '信息安全',
  software: '软件开发',
  ai: 'AI 开发能力',
} satisfies Record<CourseCategoryFilter, CourseCategoryLabel>

export const COURSE_DIFFICULTY_LABELS = {
  basic: '入门',
  mid: '进阶',
  advanced: '高阶',
} satisfies Record<CourseDifficultyFilter, CourseDifficultyLabel>

function buildQuery(
  values: Record<string, string | number | undefined>,
): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== '') {
      search.set(key, String(value))
    }
  }
  const query = search.toString()
  return query ? `?${query}` : ''
}

export function getCourses(
  query: CourseDirectoryQuery,
): Promise<CourseDirectoryResponse> {
  return apiRequest<CourseDirectoryResponse>(
    `/courses${buildQuery({
      keyword: query.keyword,
      category: query.category,
      difficulty: query.difficulty,
      sort: query.sort,
      page: query.page,
      size: query.size,
    })}`,
  )
}

export function getCourse(courseId: string): Promise<CourseDetail> {
  return apiRequest<CourseDetail>(`/courses/${encodeURIComponent(courseId)}`)
}

export function getMyCourses(query: MyCoursesQuery): Promise<MyCoursesResponse> {
  return apiRequest<MyCoursesResponse>(
    `/me/courses${buildQuery({
      tab: query.tab,
      keyword: query.keyword,
      page: query.page,
      size: query.size,
    })}`,
  )
}

export function enrollInCourse(courseId: string): Promise<CourseEnrollment> {
  return apiRequest<CourseEnrollment>(
    `/courses/${encodeURIComponent(courseId)}/enrollment`,
    { method: 'POST' },
  )
}

export function setCourseFavorite(
  courseId: string,
  isFavorite: boolean,
): Promise<CourseFavorite> {
  return apiRequest<CourseFavorite>(
    `/courses/${encodeURIComponent(courseId)}/favorite`,
    {
      method: 'PUT',
      body: JSON.stringify({ isFavorite }),
    },
  )
}
