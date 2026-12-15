import { useEffect, useState } from 'react'
import {
  BookOpen,
  Check,
  GraduationCap,
  Search,
  Star,
  X,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { CourseCard } from '@/app/courses/course-card'
import { CoursePagination } from '@/app/courses/course-pagination'
import { CourseSectionTabs } from '@/app/courses/course-list'
import { getMyCourses, setCourseFavorite } from '@/lib/courses'
import type {
  CourseCollectionTab,
  CourseSummary,
  MyCoursesResponse,
} from '@/types/api'

const pageSize = 12
const tabs: readonly CourseCollectionTab[] = [
  'studying',
  'completed',
  'favorite',
]
const tabLabels: Record<CourseCollectionTab, string> = {
  studying: '学习中',
  completed: '已完成',
  favorite: '已收藏',
}

type MyCoursesLoadState =
  | { key: string; status: 'loading' }
  | { key: string; status: 'error' }
  | { key: string; status: 'success'; result: MyCoursesResponse }

export function MyCoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const rawTab = searchParams.get('tab')
  const tab = tabs.find((value) => value === rawTab) ?? 'studying'
  const [searchText, setSearchText] = useState('')
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [loadState, setLoadState] = useState<MyCoursesLoadState>({
    key: '',
    status: 'loading',
  })
  const [favoritePendingId, setFavoritePendingId] = useState<string | null>(null)
  const [favoriteError, setFavoriteError] = useState(false)
  const [favoriteMessage, setFavoriteMessage] = useState('')
  const requestKey = JSON.stringify([tab, keyword, page, reloadKey])
  const currentLoadState = loadState.key === requestKey ? loadState : null
  const result =
    currentLoadState?.status === 'success' ? currentLoadState.result : null
  const loading =
    currentLoadState === null || currentLoadState.status === 'loading'
  const error = currentLoadState?.status === 'error'

  useEffect(() => {
    if (rawTab && !tabs.some((value) => value === rawTab)) {
      const next = new URLSearchParams(searchParams)
      next.set('tab', 'studying')
      setSearchParams(next, { replace: true })
    }
  }, [rawTab, searchParams, setSearchParams])

  useEffect(() => {
    const normalized = searchText.trim()
    const timer = window.setTimeout(() => {
      setKeyword(normalized)
      setPage(1)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchText, tab])

  useEffect(() => {
    let active = true
    void getMyCourses({
      tab,
      keyword: keyword || undefined,
      page,
      size: pageSize,
    }).then(
      (response) => {
        if (!active) return
        setLoadState({ key: requestKey, status: 'success', result: response })
        if (response.page !== page) setPage(response.page)
      },
      () => {
        if (!active) return
        setLoadState({ key: requestKey, status: 'error' })
      },
    )
    return () => {
      active = false
    }
  }, [keyword, page, requestKey, tab, reloadKey])

  function changeTab(nextTab: CourseCollectionTab) {
    setSearchText('')
    setKeyword('')
    setPage(1)
    const next = new URLSearchParams(searchParams)
    next.set('tab', nextTab)
    setSearchParams(next)
  }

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

  const tabCounts = result?.tabCounts

  return (
    <div className="min-w-0 space-y-7 p-5 sm:p-6 lg:p-8 xl:p-10">
      <CourseSectionTabs active="mine" />

      <section className="rounded-2xl border border-chart-1/15 bg-accent p-5">
        <h1 className="text-xl font-semibold">我的课程</h1>
        <p className="mt-1 max-w-4xl text-sm leading-relaxed text-muted-foreground">
          按学员关系分类统计，数量统计全部课程，不随检索与分页变化。
        </p>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          aria-label="我的课程分类"
          className="flex flex-wrap items-center gap-2 sm:gap-4"
          role="tablist"
        >
          {tabs.map((value) => (
            <MyCourseTab
              count={tabCounts?.[value]}
              key={value}
              onSelect={() => changeTab(value)}
              selected={tab === value}
              tab={value}
            />
          ))}
        </div>
        <label className="relative flex w-full items-center sm:w-64">
          <Search
            aria-hidden="true"
            className="absolute left-3 size-4 text-muted-foreground"
          />
          <input
            aria-label="在当前课程中快速检索"
            className="h-10 w-full rounded-lg border border-transparent bg-muted py-1.5 pl-9 pr-9 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring"
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="在已选课程中快速检索…"
            type="search"
            value={searchText}
          />
          {searchText && (
            <button
              aria-label="清空搜索框"
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setSearchText('')}
              type="button"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          )}
        </label>
      </div>

      <section
        aria-labelledby={`my-courses-tab-${tab}`}
        className="min-w-0"
        id={`my-courses-panel-${tab}`}
        role="tabpanel"
        tabIndex={0}
      >
        {loading ? (
          <div
            aria-label="我的课程加载中"
            className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
          >
            <p className="sr-only" role="status">
              正在加载我的课程…
            </p>
            {Array.from({ length: 3 }, (_, index) => (
              <div
                aria-hidden="true"
                className="h-72 animate-pulse rounded-2xl border border-border bg-muted"
                key={index}
              />
            ))}
          </div>
        ) : error || !result ? (
          <div className="grid justify-items-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
            <p className="text-sm text-destructive" role="alert">
              课程加载失败，请稍后重试。
            </p>
            <button
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setReloadKey((current) => current + 1)}
              type="button"
            >
              重新加载
            </button>
          </div>
        ) : result.items.length === 0 ? (
          <MyCoursesEmptyState
            hasKeyword={Boolean(keyword)}
            onClearSearch={() => {
              setSearchText('')
              setKeyword('')
              setPage(1)
            }}
            tab={tab}
          />
        ) : (
          <>
            <div className="space-y-5">
              {favoriteError && (
                <p className="text-sm text-destructive" role="alert">
                  收藏操作失败，请重试。
                </p>
              )}
              {favoriteMessage && (
                <p className="sr-only" role="status">
                  {favoriteMessage}
                </p>
              )}
              <div className="grid min-w-0 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {result.items.map((course) => (
                  <CourseCard
                    course={course}
                    favoritePending={favoritePendingId === course.id}
                    key={course.id}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>
              <CoursePagination
                onPageChange={setPage}
                page={result.page}
                size={result.size}
                total={result.total}
                totalPages={result.totalPages}
              />
            </div>
          </>
        )}
      </section>
      <output hidden id="my-courses-url-state">
        {searchParams.toString()}
      </output>
    </div>
  )
}

function MyCourseTab({
  count,
  onSelect,
  selected,
  tab,
}: {
  count?: number
  onSelect: () => void
  selected: boolean
  tab: CourseCollectionTab
}) {
  const Icon =
    tab === 'studying' ? GraduationCap : tab === 'completed' ? Check : Star

  return (
    <button
      aria-controls={`my-courses-panel-${tab}`}
      aria-selected={selected}
      className={`relative inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-4 ${selected ? 'bg-card text-primary shadow-xs' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}
      id={`my-courses-tab-${tab}`}
      onClick={onSelect}
      role="tab"
      type="button"
    >
      <Icon aria-hidden="true" className="size-4" />
      {tabLabels[tab]}
      <span
        className={`rounded-full px-2 py-0.5 text-xs ${selected ? 'bg-primary text-primary-foreground shadow-[0_0_10px_var(--primary)]' : 'bg-muted text-foreground'}`}
      >
        {count ?? '—'}
      </span>
      {selected && (
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-primary"
        />
      )}
    </button>
  )
}

function MyCoursesEmptyState({
  hasKeyword,
  onClearSearch,
  tab,
}: {
  hasKeyword: boolean
  onClearSearch: () => void
  tab: CourseCollectionTab
}) {
  if (hasKeyword) {
    return (
      <div className="grid justify-items-center gap-3 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
        <BookOpen aria-hidden="true" className="size-6 text-muted-foreground" />
        <h2 className="text-base font-semibold">没有匹配的课程</h2>
        <p className="text-sm text-muted-foreground">
          换个关键词，或清空检索条件再试。
        </p>
        <button
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={onClearSearch}
          type="button"
        >
          清空检索
        </button>
      </div>
    )
  }

  const emptyText: Record<CourseCollectionTab, string> = {
    studying: '还没有报名课程',
    completed: '暂无已完成的课程',
    favorite: '还没有收藏课程',
  }

  return (
    <div className="grid justify-items-center gap-3 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
      <BookOpen aria-hidden="true" className="size-6 text-muted-foreground" />
      <h2 className="text-base font-semibold">{emptyText[tab]}</h2>
      {tab === 'studying' && (
        <Link
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          to="/courses"
        >
          去挑课程
        </Link>
      )}
    </div>
  )
}
