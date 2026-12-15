import { ArrowRight, Clock3, Cpu, GitBranch, ShieldCheck, Star, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import type { CourseSummary } from '@/types/api'

const categoryStyles = {
  信息安全: {
    className: 'from-chart-1/55 via-chart-1/20',
    iconClass: 'text-chart-1',
    icon: ShieldCheck,
  },
  软件开发: {
    className: 'from-chart-2/55 via-chart-2/20',
    iconClass: 'text-chart-2',
    icon: GitBranch,
  },
  'AI 开发能力': {
    className: 'from-chart-3/55 via-chart-3/20',
    iconClass: 'text-chart-3',
    icon: Cpu,
  },
} as const

export function CourseCard({
  course,
  favoritePending = false,
  onToggleFavorite,
}: {
  course: CourseSummary
  favoritePending?: boolean
  onToggleFavorite?: (course: CourseSummary) => void
}) {
  const visual = categoryStyles[course.category]
  const Icon = visual.icon
  const detailsUrl = `/courses/${encodeURIComponent(course.id)}`

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all hover:-translate-y-1 hover:shadow-xl">
      <div className="relative">
        <Link
          aria-label={`查看详情：${course.title}`}
          className="block"
          to={detailsUrl}
        >
          <CourseCover course={course} icon={Icon} gradient={visual.className} />
        </Link>
        {onToggleFavorite && (
          <button
            aria-label={
              course.isFavorite
                ? `取消收藏《${course.title}》`
                : `收藏《${course.title}》`
            }
            aria-pressed={course.isFavorite}
            className="absolute right-3.5 top-3.5 grid size-8 place-items-center rounded-full bg-black/45 text-white/80 backdrop-blur-md transition-colors hover:text-chart-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-wait disabled:opacity-60"
            disabled={favoritePending}
            onClick={() => onToggleFavorite(course)}
            type="button"
          >
            <Star
              aria-hidden="true"
              className="size-4"
              fill={course.isFavorite ? 'currentColor' : 'none'}
            />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-3">
          <span className="inline-flex rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
            {course.difficulty}
          </span>
          <h2 className="line-clamp-2 text-xl font-semibold leading-snug group-hover:text-primary">
            <Link className="focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" to={detailsUrl}>
              {course.title}
            </Link>
          </h2>
          <p className="line-clamp-2 min-h-10 text-sm leading-relaxed text-muted-foreground">
            {course.description}
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <span className="inline-flex min-w-0 items-center gap-2">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-chart-1/10 text-chart-1">
                {course.instructorName.slice(0, 1)}
              </span>
              <span className="truncate">{course.instructorName}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock3 aria-hidden="true" className="size-3.5" />
              {formatCourseDuration(course.durationMinutes)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Users aria-hidden="true" className="size-3.5" />
              {course.learnerCount} 人学习
            </span>
            <Link
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              to={detailsUrl}
            >
              查看详情
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

export function CourseCover({
  course,
  icon: Icon,
  gradient,
  detail = false,
}: {
  course: Pick<CourseSummary, 'title' | 'category' | 'coverUrl'>
  icon: LucideIcon
  gradient: string
  detail?: boolean
}) {
  const categoryTone = categoryStyles[course.category]
  return (
    <div
      className={`relative isolate w-full overflow-hidden bg-sidebar ${detail ? 'aspect-[21/9]' : 'aspect-video'}`}
      style={{ backgroundColor: 'var(--cover-base, var(--sidebar))' }}
    >
      {course.coverUrl ? (
        <img alt="" className="absolute inset-0 size-full object-cover" loading="lazy" src={course.coverUrl} />
      ) : (
        <>
          <div
            aria-hidden="true"
            className={`absolute inset-0 bg-gradient-to-br ${gradient} to-transparent`}
          />
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full text-white opacity-[0.13]"
            preserveAspectRatio="xMidYMid slice"
            viewBox="0 0 320 180"
          >
            <path d="M0 30H320M0 60H320M0 90H320M0 120H320M0 150H320M40 0V180M80 0V180M120 0V180M160 0V180M200 0V180M240 0V180M280 0V180" fill="none" stroke="currentColor" strokeWidth="0.8" />
            <circle cx="160" cy="90" r="52" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <path d="m160 42 38 24v48l-38 24-38-24V66z" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          <div className="absolute inset-0 grid place-items-center">
            <span className="grid size-14 place-items-center rounded-2xl border border-white/20 bg-white/15 text-white shadow-lg backdrop-blur-md">
              <Icon aria-hidden="true" className="size-7" />
            </span>
          </div>
        </>
      )}
      <div className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-xl bg-black/45 px-3 py-1 text-xs text-white backdrop-blur-md">
        <span className="grid size-5 place-items-center rounded-md bg-white/10">
          <Icon aria-hidden="true" className={`size-3.5 ${categoryTone.iconClass}`} />
        </span>
        {course.category}
      </div>
      {detail && (
        <>
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/55 to-transparent" />
          <h1 className="absolute inset-x-0 bottom-0 z-10 p-6 text-2xl font-bold tracking-tight text-white drop-shadow-md">
            {course.title}
          </h1>
        </>
      )}
    </div>
  )
}

// Shared by course cards and the course detail view.
// eslint-disable-next-line react-refresh/only-export-components
export function formatCourseDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} 分钟`
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  return remainingMinutes === 0
    ? `${hours} 小时`
    : `${hours} 小时 ${remainingMinutes} 分钟`
}
