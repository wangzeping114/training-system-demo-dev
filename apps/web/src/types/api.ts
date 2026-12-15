export interface ApiResponse<T> {
  data: T
}

export interface AuthenticatedUser {
  id: string
  displayName: string
  roles: string[]
}

export interface LoginRequest {
  username: string
  password: string
  rememberMe: boolean
}

export interface AntiforgeryToken {
  requestToken: string
}

export type CourseCategoryFilter = 'info' | 'software' | 'ai'
export type CourseDifficultyFilter = 'basic' | 'mid' | 'advanced'
export type CourseSortOrder = 'newest' | 'popular'
export type CourseCollectionTab = 'studying' | 'completed' | 'favorite'
export type CourseEnrollmentStatus = '学习中' | '已完成'
export type CourseCategoryLabel = '信息安全' | '软件开发' | 'AI 开发能力'
export type CourseDifficultyLabel = '入门' | '进阶' | '高阶'

export interface CourseDirectoryQuery {
  keyword?: string
  category?: CourseCategoryFilter
  difficulty?: CourseDifficultyFilter
  sort?: CourseSortOrder
  page?: number
  size?: number
}

export interface MyCoursesQuery {
  tab: CourseCollectionTab
  keyword?: string
  page?: number
  size?: number
}

export interface CourseSummary {
  id: string
  title: string
  description: string
  coverUrl: string | null
  category: CourseCategoryLabel
  difficulty: CourseDifficultyLabel
  instructorName: string
  durationMinutes: number
  learnerCount: number
  isFavorite: boolean
  createdAt: string
  enrollmentStatus: CourseEnrollmentStatus | null
}

export interface CourseChapter {
  id: string
  title: string
  sortOrder: number
  durationMinutes: number
  children: CourseChapter[]
}

export interface CourseDetail extends CourseSummary {
  description: string
  chapters: CourseChapter[]
}

export interface CourseCategoryCounts {
  all: number
  info: number
  software: number
  ai: number
}

export interface CourseTabCounts {
  studying: number
  completed: number
  favorite: number
}

export interface CourseDirectoryResponse {
  items: CourseSummary[]
  page: number
  size: number
  total: number
  totalPages: number
  categoryCounts: CourseCategoryCounts
}

export interface MyCoursesResponse {
  items: CourseSummary[]
  page: number
  size: number
  total: number
  totalPages: number
  tabCounts: CourseTabCounts
}

export interface CourseEnrollment {
  courseId: string
  enrollmentStatus: CourseEnrollmentStatus
  enrolledAt: string
  completedAt: string | null
}

export interface CourseFavorite {
  isFavorite: boolean
}
