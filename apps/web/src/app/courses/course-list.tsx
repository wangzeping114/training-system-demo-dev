import { useCallback, useEffect, useRef, useState } from 'react'
import { BookOpen, GraduationCap, RotateCw } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { CourseCard } from '@/app/courses/course-card'
import { CourseFilters } from '@/app/courses/course-filters'
import { CoursePagination } from '@/app/courses/course-pagination'
import { setCourseFavorite, getCourses } from '@/lib/courses'
import type {
  CourseCategoryFilter,
  CourseDifficultyFilter,
  CourseDirectoryResponse,
  CourseSortOrder,
  CourseSummary,
} from '@/types/api'

const pageSize = 12
const categories: readonly CourseCategoryFilter[] = ['info', 'software', 'ai']
const difficulties: readonly CourseDifficultyFilter[] = ['basic', 'mid', 'advanced']

type SearchParamPatch = Partial<
  Record<'keyword' | 'category' | 'difficulty' | 'sort' | 'page', string | null>
>

type DirectoryLoadState =
  | { key: string; status: 'loading' }
  | { key: string; status: 'error' }
  | { key: string; status: 'success'; result: CourseDirectoryResponse }

export function CourseListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const rawCategory = searchParams.get('category')
  const rawDifficulty = searchParams.get('difficulty')
  const rawSort = searchParams.get('sort')
  const rawPage = searchParams.get('page')
  const rawKeyword = searchParams.get('keyword') ?? ''
  const category = categories.find((value) => value === rawCategory)
  const difficulty = difficulties.find((value) => value === rawDifficulty)
  const sort: CourseSortOrder =
    rawSort === 'popular' ? 'popular' : 'newest'
  const pageNumber = Number(rawPage)
  const page =
    rawPage && Number.isSafeInteger(pageNumber) && pageNumber > 0
      ? pageNumber
      : 1
  const keyword = rawKeyword.trim()
  const [searchDraft, setSearchDraft] = useState({ keyword, value: keyword })
  const searchText =
    searchDraft.keyword === keyword ? searchDraft.value : keyword
  const [reloadKey, setReloadKey] = useState(0)
  const [favoritePendingId, setFavoritePendingId] = useState<string | null>(null)
  const [favoriteError, setFavoriteError] = useState(false)
  const [favoriteMessage, setFavoriteMessage] = useState('')
  const requestKey = JSON.stringify({
    category,
    difficulty,
    keyword,
    page,
    reloadKey,
    sort,
  })
  const searchParamsSetter = useRef(setSearchParams)
  const [loadState, setLoadState] = useState<DirectoryLoadState>({
    key: '',
    status: 'loading',
  })
  const currentLoadState =
    loadState.key === requestKey ? loadState : null
  const result =
    currentLoadState?.status === 'success' ? currentLoadState.result : null
  const loading =
    currentLoadState === null || currentLoadState.status === 'loading'
  const error = currentLoadState?.status === 'error'

  useEffect(() => {
    searchParamsSetter.current = setSearchParams
  }, [setSearchParams])

  const updateParams = useCallback(
    (patch: SearchParamPatch, replace = false) => {
      searchParamsSetter.current((current) => {
        const next = new URLSearchParams(current)
        for (const [key, value] of Object.entries(patch)) {
          if (value === null || value === undefined || value === '') {
            next.delete(key)
          } else {
            next.set(key, value)
          }
        }
        return next
      }, { replace })
    },
    [],
  )

  useEffect(() => {
    const next = new URLSearchParams(searchParams)
    let changed = false
    if (rawCategory && !category) {
      next.delete('category')
      changed = true
    }
    if (rawDifficulty && !difficulty) {
      next.delete('difficulty')
      changed = true
    }
    if (rawSort && sort === 'newest') {
      next.delete('sort')
      changed = true
    }
    if (rawPage && page === 1) {
      next.delete('page')
      changed = true
    }
    if (rawKeyword && rawKeyword !== keyword) {
      next.set('keyword', keyword)
      changed = true
    }
    if (changed) setSearchParams(next, { replace: true })
  }, [
    category,
    difficulty,
    keyword,
    page,
    rawCategory,
    rawDifficulty,
    rawKeyword,
    rawPage,
    rawSort,
    searchParams,
    setSearchParams,
    sort,
  ])

  useEffect(() => {
    const normalized = searchText.trim()
    if (normalized === keyword) return
    const timer = window.setTimeout(() => {
      updateParams({ keyword: normalized || null, page: null })
    }, 300)
    return () => window.clearTimeout(timer)
  }, [keyword, searchText, updateParams])

  useEffect(() => {
    let active = true
    void getCourses({
      keyword: keyword || undefined,
      category,
      difficulty,
      sort: sort === 'newest' ? undefined : sort,
      page,
      size: pageSize,
    }).then(
      (response) => {
        if (!active) return
        setLoadState({ key: requestKey, status: 'success', result: response })
        if (response.page !== page) {
          updateParams({ page: response.page > 1 ? String(response.page) : null }, true)
        }
      },
      () => {
        if (!active) return
        setLoadState({ key: requestKey, status: 'error' })
      },
    )
    return () => {
      active = false
    }
  }, [category, difficulty, keyword, page, reloadKey, requestKey, sort, updateParams])

  async function toggleFavorite(course: CourseSummary) {
    setFavoritePendingId(course.id)
    setFavoriteError(false)
    setFavoriteMessage('')
    try {
      await setCourseFavorite(course.id, !course.isFavorite)
      setFavoriteMessage(
        course.isFavorite
          ? `已取消收藏《${course.title}》`
          : `已收藏《${course.title}》`,
      )
      setReloadKey((current) => current + 1)
    } catch {
      setFavoriteError(true)
    } finally {
      setFavoritePendingId(null)
    }
  }

  function clearFilters() {
    setSearchDraft({ keyword, value: '' })
    updateParams({
      keyword: null,
      category: null,
      difficulty: null,
      sort: null,
      page: null,
    })
  }

  const hasFilters = Boolean(keyword || category || difficulty)

  return (
    <div className="min-w-0 space-y-7 p-5 sm:p-6 lg:p-8 xl:p-10">
      <CourseSectionTabs active="all" />
      <section className="relative overflow-hidden rounded-2xl border border-chart-1/15 bg-accent p-5">
        <div
          aria-hidden="true"
          className="absolute -right-10 -top-14 size-48 rounded-full bg-chart-1/10 blur-3xl"
        />
        <p className="mb-1.5 inline-flex items-center gap-2 text-xs font-semibold text-chart-1">
          <span className="size-1.5 animate-pulse rounded-full bg-chart-1" />
          内部培训 · 课程目录
        </p>
        <h1 className="text-xl font-semibold">全部课程</h1>
        <p className="mt-1 max-w-4xl text-sm leading-relaxed text-muted-foreground">
          按信息安全、软件开发、AI 开发能力三条主线组织的内部培训课程。
        </p>
      </section>

      {loading ? (
        <LoadingState />
      ) : error || !result ? (
        <ErrorState onRetry={() => setReloadKey((current) => current + 1)} />
      ) : (
        <>
          <CourseFilters
            category={category}
            categoryCounts={result.categoryCounts}
            difficulty={difficulty}
            keyword={searchText}
            onCategoryChange={(value) =>
              updateParams({ category: value ?? null, page: null })
            }
            onClear={clearFilters}
            onDifficultyChange={(value) =>
              updateParams({ difficulty: value ?? null, page: null })
            }
            onKeywordChange={(value) => setSearchDraft({ keyword, value })}
            onSortChange={(value) =>
              updateParams({ sort: value === 'newest' ? null : value, page: null })
            }
            sort={sort}
          />

          <p aria-live="polite" className="text-xs text-muted-foreground">
            已匹配 <span className="font-semibold text-foreground">{result.total}</span>{' '}
            门课程
          </p>

          {favoriteError && (
            <p className="text-sm text-destructive" role="alert">
              收藏操作失败，请重试。
            </p>
          )}
          {favoriteMessage && (
            <p aria-live="polite" className="sr-only" role="status">
              {favoriteMessage}
            </p>
          )}

          {result.items.length === 0 ? (
            <EmptyState
              hasFilters={hasFilters}
              onClear={clearFilters}
              onRetry={() => setReloadKey((current) => current + 1)}
            />
          ) : (
            <>
              <section
                aria-label="课程列表"
                className="grid min-w-0 gap-5 md:grid-cols-2 xl:grid-cols-3"
              >
                {result.items.map((course) => (
                  <CourseCard
                    course={course}
                    favoritePending={favoritePendingId === course.id}
                    key={course.id}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </section>
              <CoursePagination
                onPageChange={(nextPage) =>
                  updateParams({ page: nextPage > 1 ? String(nextPage) : null })
                }
                page={result.page}
                size={result.size}
                total={result.total}
                totalPages={result.totalPages}
              />
            </>
          )}
        </>
      )}
      <output hidden id="url-state">
        {searchParams.toString()}
      </output>
    </div>
  )
}

export function CourseSectionTabs({ active }: { active: 'all' | 'mine' }) {
  return (
    <nav aria-label="课程中心视图" className="flex items-center gap-7">
      <Link
        aria-current={active === 'all' ? 'page' : undefined}
        className={`relative inline-flex items-center gap-2 pb-3.5 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active === 'all' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
        to="/courses"
      >
        <BookOpen aria-hidden="true" className="size-5" />
        全部课程
        {active === 'all' && (
          <span className="absolute -bottom-px left-0 right-0 h-[3px] rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" />
        )}
      </Link>
      <Link
        aria-current={active === 'mine' ? 'page' : undefined}
        className={`relative inline-flex items-center gap-2 pb-3.5 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active === 'mine' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
        to="/courses?tab=studying"
      >
        <GraduationCap aria-hidden="true" className="size-5" />
        我的课程
        {active === 'mine' && (
          <span className="absolute -bottom-px left-0 right-0 h-[3px] rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" />
        )}
      </Link>
    </nav>
  )
}

function LoadingState() {
  return (
    <section aria-label="课程加载中" className="space-y-5">
      <div className="rounded-2xl border border-border bg-card p-6">
        <p className="mb-4 text-sm text-muted-foreground" role="status">
          正在加载课程…
        </p>
        <div className="h-11 max-w-md animate-pulse rounded-xl bg-muted" />
        <div className="mt-5 h-10 animate-pulse rounded-xl bg-muted" />
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            aria-hidden="true"
            className="animate-pulse overflow-hidden rounded-2xl border border-border bg-card"
            key={index}
          >
            <div className="aspect-video bg-muted" />
            <div className="space-y-3 p-5">
              <div className="h-4 w-20 rounded bg-muted" />
              <div className="h-6 w-3/4 rounded bg-muted" />
              <div className="h-10 rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function EmptyState({
  hasFilters,
  onClear,
  onRetry,
}: {
  hasFilters: boolean
  onClear: () => void
  onRetry: () => void
}) {
  return (
    <section className="grid justify-items-center gap-3 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
        <BookOpen aria-hidden="true" className="size-5" />
      </span>
      <h2 className="text-base font-semibold">
        {hasFilters ? '没有符合条件的课程' : '课程中心暂无内容'}
      </h2>
      <p className="max-w-md text-sm text-muted-foreground">
        {hasFilters
          ? '请调整筛选条件，或清除条件后重新查看。'
          : '暂时没有可展示的课程，请稍后重新加载。'}
      </p>
      <button
        className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={hasFilters ? onClear : onRetry}
        type="button"
      >
        {hasFilters ? '清除筛选条件' : '重新加载'}
      </button>
    </section>
  )
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <section
      aria-label="课程加载失败"
      className="grid justify-items-center gap-3 rounded-2xl border border-destructive/20 bg-card px-6 py-12 text-center"
      role="alert"
    >
      <span className="grid size-12 place-items-center rounded-full bg-destructive/10 text-destructive">
        <RotateCw aria-hidden="true" className="size-5" />
      </span>
      <h2 className="text-base font-semibold">课程加载失败</h2>
      <p className="max-w-md text-sm text-muted-foreground">
        课程暂时无法加载，请检查网络连接后重试。
      </p>
      <button
        className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={onRetry}
        type="button"
      >
        重新加载
      </button>
    </section>
  )
}
