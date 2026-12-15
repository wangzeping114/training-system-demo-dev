import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  Clock3,
  Cpu,
  GitBranch,
  Gauge,
  ListTree,
  Play,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { ApiError } from '@/lib/apiClient'
import { enrollInCourse, getCourse, setCourseFavorite } from '@/lib/courses'
import { formatCourseDuration, CourseCover } from '@/app/courses/course-card'
import type { CourseDetail } from '@/types/api'

const categoryVisuals = {
  信息安全: {
    icon: ShieldCheck,
    gradient: 'from-chart-1/55 via-chart-1/20',
  },
  软件开发: {
    icon: GitBranch,
    gradient: 'from-chart-2/55 via-chart-2/20',
  },
  'AI 开发能力': {
    icon: Cpu,
    gradient: 'from-chart-3/55 via-chart-3/20',
  },
} as const

type CourseLoadState =
  | { key: string; status: 'loading' }
  | { key: string; status: 'error'; message: string }
  | { key: string; status: 'success'; course: CourseDetail }

export function CourseDetailPage() {
  const { courseId } = useParams()
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = JSON.stringify([courseId, reloadKey])
  const [loadState, setLoadState] = useState<CourseLoadState>({
    key: '',
    status: 'loading',
  })
  const currentLoadState =
    loadState.key === requestKey ? loadState : null
  const course =
    currentLoadState?.status === 'success' ? currentLoadState.course : null
  const loading =
    Boolean(courseId) &&
    (currentLoadState === null || currentLoadState.status === 'loading')
  const error =
    currentLoadState?.status === 'error'
      ? currentLoadState.message
      : courseId
        ? null
        : '未找到课程'
  const [pendingAction, setPendingAction] = useState<'enroll' | 'favorite' | null>(
    null,
  )
  const [actionError, setActionError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState('')
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(
    () => new Set(),
  )

  useEffect(() => {
    let active = true
    if (!courseId) return

    void getCourse(courseId).then(
      (response) => {
        if (!active) return
        setLoadState({ key: requestKey, status: 'success', course: response })
      },
      (cause: unknown) => {
        if (!active) return
        setLoadState({
          key: requestKey,
          status: 'error',
          message:
            cause instanceof ApiError && cause.status === 404
              ? '未找到课程'
              : '课程加载失败，请稍后重试。',
        })
      },
    )

    return () => {
      active = false
    }
  }, [courseId, requestKey])

  async function refreshCourse() {
    if (!courseId) return
    const refreshed = await getCourse(courseId)
    setLoadState({ key: requestKey, status: 'success', course: refreshed })
  }

  async function handleEnrollment() {
    if (!course || !courseId || pendingAction) return
    setPendingAction('enroll')
    setActionError(null)
    setFeedback('')
    try {
      const enrollment = await enrollInCourse(courseId)
      setLoadState((current) =>
        current.key === requestKey && current.status === 'success'
          ? {
              ...current,
              course: {
                ...current.course,
                enrollmentStatus: enrollment.enrollmentStatus,
              },
            }
          : current,
      )
      setFeedback('报名成功，已加入「学习中」')
      try {
        await refreshCourse()
      } catch {
        setActionError('报名已成功，但课程详情刷新失败，请重新加载。')
      }
    } catch {
      setActionError('报名未能完成，请重试。')
    } finally {
      setPendingAction(null)
    }
  }

  async function handleFavorite() {
    if (!course || !courseId || pendingAction) return
    const nextFavorite = !course.isFavorite
    setPendingAction('favorite')
    setActionError(null)
    setFeedback('')
    try {
      const favorite = await setCourseFavorite(courseId, nextFavorite)
      setLoadState((current) =>
        current.key === requestKey && current.status === 'success'
          ? {
              ...current,
              course: { ...current.course, isFavorite: favorite.isFavorite },
            }
          : current,
      )
      setFeedback(
        nextFavorite
          ? `已收藏《${course.title}》`
          : `已取消收藏《${course.title}》`,
      )
      try {
        await refreshCourse()
      } catch {
        setActionError('收藏状态已更新，但课程详情刷新失败，请重新加载。')
      }
    } catch {
      setActionError('收藏操作失败，请重试。')
    } finally {
      setPendingAction(null)
    }
  }

  function toggleChapter(chapterId: string) {
    setExpandedChapters((current) => {
      const next = new Set(current)
      if (next.has(chapterId)) next.delete(chapterId)
      else next.add(chapterId)
      return next
    })
  }

  return (
    <div className="mx-auto min-w-0 max-w-7xl space-y-6 p-5 sm:p-6 lg:p-8 xl:p-10">
      <Link
        className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-accent/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        to="/courses"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        返回课程列表
      </Link>

      {loading ? (
        <section aria-label="课程详情加载中" className="space-y-5">
          <p className="text-sm text-muted-foreground" role="status">
            正在加载课程详情…
          </p>
          <div className="aspect-[21/9] animate-pulse rounded-2xl bg-muted" />
          <div className="h-40 animate-pulse rounded-2xl bg-muted" />
        </section>
      ) : error || !course ? (
        <section className="grid justify-items-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="text-sm text-destructive" role="alert">
            {error ?? '课程加载失败，请稍后重试。'}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setReloadKey((current) => current + 1)}
              type="button"
            >
              重新加载
            </button>
          </div>
        </section>
      ) : (
        <CourseDetailContent
          actionError={actionError}
          course={course}
          expandedChapters={expandedChapters}
          feedback={feedback}
          onEnroll={handleEnrollment}
          onFavorite={handleFavorite}
          onToggleChapter={toggleChapter}
          pendingAction={pendingAction}
        />
      )}
    </div>
  )
}

function CourseDetailContent({
  actionError,
  course,
  expandedChapters,
  feedback,
  onEnroll,
  onFavorite,
  onToggleChapter,
  pendingAction,
}: {
  actionError: string | null
  course: CourseDetail
  expandedChapters: Set<string>
  feedback: string
  onEnroll: () => void
  onFavorite: () => void
  onToggleChapter: (chapterId: string) => void
  pendingAction: 'enroll' | 'favorite' | null
}) {
  const visual = categoryVisuals[course.category]
  const Icon = visual.icon
  const lessonCount = course.chapters.reduce(
    (total, chapter) => total + chapter.children.length,
    0,
  )
  const isEnrolled = course.enrollmentStatus !== null

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-12">
      <div className="min-w-0 space-y-6 lg:col-span-8">
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <CourseCover course={course} detail gradient={visual.gradient} icon={Icon} />
        </div>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <SectionHeading icon={BookOpen} title="课程简介" />
          <p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
            {course.description}
          </p>
          <p className="text-sm text-muted-foreground">
            讲师：<span className="font-medium text-foreground">{course.instructorName}</span>
          </p>
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <SectionHeading icon={ListTree} title="章节大纲" />
          <p className="text-sm text-muted-foreground">
            共 {course.chapters.length} 章 · {lessonCount} 节 ·{' '}
            {formatCourseDuration(course.durationMinutes)}
          </p>
          <div className="space-y-3">
            {course.chapters.map((chapter, index) => {
              const expanded = expandedChapters.has(chapter.id)
              return (
                <div className="space-y-2" key={chapter.id}>
                  <button
                    aria-expanded={expanded}
                    className="flex w-full min-w-0 items-center gap-3 rounded-xl bg-muted p-3 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={() => onToggleChapter(chapter.id)}
                    type="button"
                  >
                    <span
                      className={`grid size-7 shrink-0 place-items-center rounded-lg text-xs font-semibold ${expanded ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground'}`}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-semibold">
                      {chapter.title}
                    </span>
                    <span className="hidden shrink-0 rounded-md bg-card px-2 py-1 text-xs text-muted-foreground sm:inline">
                      {chapter.children.length} 个课时 · 共 {chapter.durationMinutes} 分钟
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`size-4 shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {expanded && (
                    <ul className="space-y-2 pl-3 sm:pl-10">
                      {chapter.children.map((lesson, lessonIndex) => (
                        <li
                          className="flex min-w-0 items-center gap-3 rounded-lg border border-border bg-card p-3"
                          key={lesson.id}
                        >
                          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                            <Play aria-hidden="true" className="size-3 fill-current" />
                          </span>
                          <span className="min-w-0 flex-1 truncate text-sm">
                            节 {index + 1}.{lessonIndex + 1}：{lesson.title}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                            <Clock3 aria-hidden="true" className="size-3.5" />
                            {formatCourseDuration(lesson.durationMinutes)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      </div>

      <aside className="h-fit space-y-5 rounded-2xl border border-border bg-card p-5 shadow-xs lg:sticky lg:top-6 lg:col-span-4">
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-primary">
              {course.category}
            </span>
            <span className="rounded-md border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
              {course.difficulty}
            </span>
          </div>
          <h2 className="text-xl font-semibold">{course.title}</h2>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <CourseMetric icon={Clock3} label="总时长" value={formatDecimalHours(course.durationMinutes)} />
          <CourseMetric icon={Users} label="学习人数" value={`${course.learnerCount} 人`} />
          <CourseMetric icon={ListTree} label="章节" value={`${course.chapters.length} 章 · ${lessonCount} 节`} />
          <CourseMetric icon={Gauge} label="难度" value={course.difficulty} />
        </div>

        {actionError && (
          <p className="text-sm text-destructive" role="alert">
            {actionError}
          </p>
        )}
        {feedback && (
          <p className="text-sm text-primary" role="status">
            {feedback}
          </p>
        )}

        {isEnrolled ? (
          <button
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-muted px-4 py-3 text-sm font-semibold text-muted-foreground"
            disabled
            type="button"
          >
            <Check aria-hidden="true" className="size-4" />
            {course.enrollmentStatus === '已完成' ? '已完成' : '已报名 · 学习中'}
          </button>
        ) : (
          <button
            className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait disabled:opacity-60"
            disabled={pendingAction !== null}
            onClick={onEnroll}
            type="button"
          >
            {pendingAction === 'enroll' ? '报名中……' : '立即报名'}
          </button>
        )}
        <button
          aria-pressed={course.isFavorite}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-semibold transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait disabled:opacity-60"
          disabled={pendingAction !== null}
          onClick={onFavorite}
          type="button"
        >
          <Star
            aria-hidden="true"
            className="size-4 text-chart-4"
            fill={course.isFavorite ? 'currentColor' : 'none'}
          />
          {course.isFavorite ? '取消收藏课程' : '收藏课程'}
        </button>
        {isEnrolled && (
          <p className="rounded-lg bg-accent px-3 py-2.5 text-center text-xs leading-relaxed text-muted-foreground">
            在线学习功能本期暂未开放
          </p>
        )}
      </aside>
    </div>
  )
}

function SectionHeading({
  icon: Icon,
  title,
}: {
  icon: LucideIcon
  title: string
}) {
  return (
    <h2 className="flex items-center gap-3 text-xl font-semibold">
      <span className="grid size-9 place-items-center rounded-lg bg-muted text-primary">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      {title}
    </h2>
  )
}

function CourseMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value: string
}) {
  return (
    <div className="min-w-0 rounded-xl bg-muted p-3">
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>{label}</span>
        <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
      </div>
      <p className="mt-2 truncate text-lg font-semibold">{value}</p>
    </div>
  )
}

function formatDecimalHours(minutes: number): string {
  const hours = Number((minutes / 60).toFixed(1))
  return `${hours} 小时`
}
