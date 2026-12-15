import {
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CircleAlert,
  Clock3,
  Cpu,
  FileCheck2,
  GitBranch,
  Play,
  ShieldCheck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { AuthenticatedUser } from '@/types/api'

type CourseTone = 'chart-1' | 'chart-2' | 'chart-3'
type ChartTone = CourseTone | 'chart-4'

const courseToneClasses: Record<CourseTone, string> = {
  'chart-1': 'border-chart-1/20 bg-chart-1/10 text-chart-1',
  'chart-2': 'border-chart-2/20 bg-chart-2/10 text-chart-2',
  'chart-3': 'border-chart-3/20 bg-chart-3/10 text-chart-3',
}

const progressToneClasses: Record<ChartTone, string> = {
  'chart-1': 'bg-chart-1',
  'chart-2': 'bg-chart-2',
  'chart-3': 'bg-chart-3',
  'chart-4': 'bg-chart-4',
}

const courses: {
  category: string
  categoryClass: string
  color: CourseTone
  icon: LucideIcon
  title: string
  chapter: string
  remaining: string
  progress: number
}[] = [
  {
    category: '全员必修',
    categoryClass:
      'border-destructive/25 bg-destructive/10 text-destructive',
    color: 'chart-1',
    icon: ShieldCheck,
    title: '信息安全意识与数据合规',
    chapter: '第 4 章 · 数据分级与出境合规审核',
    remaining: '剩余约 42 分钟',
    progress: 68,
  },
  {
    category: '技术晋升通道',
    categoryClass: 'border-chart-2/25 bg-chart-2/10 text-chart-2',
    color: 'chart-2',
    icon: GitBranch,
    title: '微服务架构设计与 API 契约',
    chapter: '第 2 章 · 服务拆分与依赖治理最佳实践',
    remaining: '剩余约 1 小时 10 分',
    progress: 25,
  },
  {
    category: '前沿生产力',
    categoryClass: 'border-chart-3/25 bg-chart-3/10 text-chart-3',
    color: 'chart-3',
    icon: Cpu,
    title: 'AI 辅助编码实践：从提示词到可维护代码',
    chapter: '第 1 章 · 需求拆解与高保真提示词工程',
    remaining: '剩余约 55 分钟',
    progress: 40,
  },
]

const announcements = [
  {
    label: '置顶',
    title: '信息安全合规年度培训与全员考核安排',
    date: '2026-11-20 · 安全合规部',
  },
  {
    label: '通知',
    title: 'AI 编码助手规范与研发代码防泄漏基线',
    date: '2026-11-18 · 技术效能委员会',
  },
  {
    label: '计划',
    title: '2026 年第四季度 AI 工程能力培养计划公布',
    date: '2026-11-12 · 培训发展部',
  },
]

export function DashboardPage({ user }: { user: AuthenticatedUser }) {
  return (
    <div className="space-y-8 p-6 lg:p-8 xl:p-10">
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-xs md:flex-row md:items-center">
        <div>
          <div className="mb-2 inline-flex rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 text-xs font-semibold text-primary">
            静态示例数据
          </div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            下午好，{user.displayName}
            <span aria-hidden="true">👋</span>
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>
              本周还有 <strong className="font-semibold text-primary">3 门</strong>{' '}
              课程待完成
            </span>
            <span className="size-1 rounded-full bg-border" />
            <span>
              <strong className="font-semibold text-chart-4">1 场</strong>{' '}
              必修考核待参加
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <UnavailableButton variant="outline">
            <CalendarDays className="size-4" aria-hidden="true" />
            查看学习计划
          </UnavailableButton>
          <UnavailableButton variant="primary">
            <Play className="size-3" aria-hidden="true" />
            继续上次学习
          </UnavailableButton>
        </div>
      </section>

      <section
        aria-label="学习概览"
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <StatCard
          icon={<Clock3 className="size-4 text-chart-1" />}
          label="本周学习时长"
          value="3.5"
          unit="小时"
          note="环比上周 2.8h"
          target="周目标 6.0h"
          progress={58}
          tone="chart-1"
          badge="+24%"
          badgeClass="border-chart-2/30 bg-chart-2/10 text-chart-2"
        />
        <StatCard
          icon={<Check className="size-4 text-chart-3" />}
          label="本周完成课程"
          value="2"
          unit="/ 4 门"
          note="达标要求：3 门必修"
          target="还差 1 门"
          progress={50}
          tone="chart-3"
          badge="已完成 50%"
          badgeClass="bg-muted text-muted-foreground"
        />
        <StatCard
          icon={<FileCheck2 className="size-4 text-chart-4" />}
          label="待考认证"
          value="1"
          unit="场专业考核"
          note="截止日：11-30 23:59"
          target="限时 60 分钟"
          progress={80}
          tone="chart-4"
          badge="需本月内完成"
          badgeClass="border-chart-4/30 bg-chart-4/10 text-chart-4"
        />
      </section>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <section aria-labelledby="courses-heading" className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold" id="courses-heading">
                待学课程与进度
              </h2>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                3 门进行中
              </span>
            </div>
            <button
              aria-label="查看全部课程，暂不可用"
              className="flex items-center gap-1 text-xs font-semibold text-primary"
              disabled
              type="button"
            >
              查看全部课程
              <ArrowRight className="size-3" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-3.5">
            {courses.map((course) => {
              const CourseIcon = course.icon
              return (
                <article
                  className="flex flex-col justify-between gap-5 rounded-xl border border-border bg-card p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md md:flex-row md:items-center"
                  key={course.title}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`grid size-12 shrink-0 place-items-center rounded-xl border shadow-xs ${courseToneClasses[course.color]}`}
                    >
                      <CourseIcon className="size-6" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`shrink-0 whitespace-nowrap rounded border px-2 py-0.5 text-xs font-semibold ${course.categoryClass}`}
                        >
                          {course.category}
                        </span>
                        <h3 className="text-base font-semibold">
                          {course.title}
                        </h3>
                      </div>
                      <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>{course.chapter}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-chart-4">
                          {course.remaining}
                        </span>
                      </p>
                      <div className="flex w-64 max-w-full items-center gap-3 pt-1">
                        <ProgressBar
                          value={course.progress}
                          color={course.color}
                        />
                        <span className="text-xs font-semibold tabular-nums">
                          {course.progress}%
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center self-end md:self-center">
                    <UnavailableButton variant="primary" ariaLabel="继续学习，暂不可用">
                      <Play className="size-3" aria-hidden="true" />
                      继续学习
                    </UnavailableButton>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <aside aria-label="培训动态与考核" className="space-y-6 lg:col-span-4">
          <section className="rounded-xl border border-border bg-card p-5 shadow-xs">
            <div className="mb-3.5 flex items-center justify-between border-b border-border pb-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Bell className="size-4 text-primary" aria-hidden="true" />
                培训公告与动态
              </h2>
              <button
                aria-label="更多公告，暂不可用"
                className="text-xs font-medium text-muted-foreground"
                disabled
                type="button"
              >
                更多 →
              </button>
            </div>
            <ul className="space-y-3.5 text-xs">
              {announcements.map((announcement, index) => (
                <li key={announcement.title}>
                  <div className="flex items-start gap-2">
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 font-semibold ${index === 0 ? 'border border-destructive/25 bg-destructive/10 text-destructive' : 'bg-muted text-muted-foreground'}`}
                    >
                      {announcement.label}
                    </span>
                    <p className="font-medium leading-relaxed text-foreground">
                      {announcement.title}
                    </p>
                  </div>
                  <div className="mt-1 pl-9 text-xs text-muted-foreground">
                    {announcement.date}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl bg-sidebar p-5 text-sidebar-foreground shadow-md">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-sidebar-primary">
                <Clock3 className="size-3.5" aria-hidden="true" />
                考核提醒
              </span>
              <span className="rounded-full border border-chart-4/30 bg-chart-4/15 px-2 py-0.5 text-xs font-medium text-chart-4">
                还剩 8 天
              </span>
            </div>
            <h2 className="mb-1 text-base font-semibold">
              2026 年度信息安全与保密认证考核
            </h2>
            <p className="mb-4 text-xs leading-relaxed text-sidebar-foreground/75">
              题型：单选、多选与情景分析题（总分 100 分，80 分及格）
            </p>
            <div className="flex items-center justify-between gap-2 border-t border-sidebar-border pt-3">
              <span className="text-xs text-sidebar-foreground/75">
                截止：11-30 23:59
              </span>
              <UnavailableButton
                ariaLabel="进入考场，暂不可用"
                variant="card"
              >
                进入考场
                <ArrowRight className="size-3" aria-hidden="true" />
              </UnavailableButton>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  unit,
  note,
  target,
  progress,
  tone,
  badge,
  badgeClass,
}: {
  icon: ReactNode
  label: string
  value: string
  unit: string
  note: string
  target: string
  progress: number
  tone: ChartTone
  badge: string
  badgeClass: string
}) {
  return (
    <article className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
          {icon}
          {label}
        </span>
        <span
          className={`rounded-full border px-2 py-0.5 text-xs font-medium ${badgeClass}`}
        >
          {badge}
        </span>
      </div>
      <div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-semibold tabular-nums">{value}</span>
          <span className="text-sm font-medium text-muted-foreground">{unit}</span>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            {label === '待考认证' && (
              <CircleAlert className="size-3 text-chart-4" aria-hidden="true" />
            )}
            {note}
          </span>
          <span>{target}</span>
        </div>
        <div className="mt-1.5">
          <ProgressBar value={progress} color={tone} compact />
        </div>
      </div>
    </article>
  )
}

function ProgressBar({
  value,
  color,
  compact = false,
}: {
  value: number
  color: ChartTone
  compact?: boolean
}) {
  return (
    <div
      aria-label={`完成度 ${value}%`}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={value}
      className={`w-full overflow-hidden rounded-full bg-muted ${compact ? 'h-1.5' : 'h-2 flex-1'}`}
      role="progressbar"
    >
      <div
        className={`h-full rounded-full ${progressToneClasses[color]}`}
        style={{ width: `${value}%` }}
      />
    </div>
  )
}

function UnavailableButton({
  children,
  variant,
  ariaLabel,
}: {
  children: ReactNode
  variant: 'outline' | 'primary' | 'card'
  ariaLabel?: string
}) {
  const variantClass = {
    outline:
      'border border-border bg-card text-foreground shadow-xs hover:bg-accent',
    primary: 'bg-primary text-primary-foreground shadow-sm hover:opacity-90',
    card: 'bg-card text-foreground shadow-sm hover:bg-accent',
  }[variant]

  return (
    <button
      aria-label={ariaLabel}
      className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-opacity disabled:cursor-not-allowed disabled:opacity-60 ${variantClass}`}
      disabled
      title="暂不可用"
      type="button"
    >
      {children}
      <span className="sr-only">暂不可用</span>
    </button>
  )
}
