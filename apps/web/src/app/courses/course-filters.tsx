import { ChevronDown, Cpu, GitBranch, LayoutGrid, Search, ShieldCheck, X } from 'lucide-react'
import { Select } from '@base-ui/react/select'
import { COURSE_CATEGORY_LABELS, COURSE_DIFFICULTY_LABELS } from '@/lib/courses'
import type {
  CourseCategoryFilter,
  CourseCategoryCounts,
  CourseDifficultyFilter,
  CourseSortOrder,
} from '@/types/api'

const categories: {
  value: CourseCategoryFilter | undefined
  label: string
  count: (counts: CourseCategoryCounts) => number
  icon: typeof LayoutGrid
  tone: 'chart-1' | 'chart-2' | 'chart-3' | 'muted'
}[] = [
  { value: undefined, label: '全部', count: (counts) => counts.all, icon: LayoutGrid, tone: 'muted' },
  { value: 'info', label: COURSE_CATEGORY_LABELS.info, count: (counts) => counts.info, icon: ShieldCheck, tone: 'chart-1' },
  { value: 'software', label: COURSE_CATEGORY_LABELS.software, count: (counts) => counts.software, icon: GitBranch, tone: 'chart-2' },
  { value: 'ai', label: COURSE_CATEGORY_LABELS.ai, count: (counts) => counts.ai, icon: Cpu, tone: 'chart-3' },
]

const difficulties: {
  value: CourseDifficultyFilter | undefined
  label: string
}[] = [
  { value: undefined, label: '全部' },
  { value: 'basic', label: COURSE_DIFFICULTY_LABELS.basic },
  { value: 'mid', label: COURSE_DIFFICULTY_LABELS.mid },
  { value: 'advanced', label: COURSE_DIFFICULTY_LABELS.advanced },
]

const categoryToneClasses = {
  'chart-1': 'bg-chart-1/12 text-chart-1',
  'chart-2': 'bg-chart-2/12 text-chart-2',
  'chart-3': 'bg-chart-3/12 text-chart-3',
  muted: 'bg-muted text-muted-foreground',
}

export function CourseFilters({
  keyword,
  category,
  difficulty,
  sort,
  categoryCounts,
  onKeywordChange,
  onCategoryChange,
  onDifficultyChange,
  onSortChange,
  onClear,
}: {
  keyword: string
  category?: CourseCategoryFilter
  difficulty?: CourseDifficultyFilter
  sort: CourseSortOrder
  categoryCounts: CourseCategoryCounts
  onKeywordChange: (value: string) => void
  onCategoryChange: (value?: CourseCategoryFilter) => void
  onDifficultyChange: (value?: CourseDifficultyFilter) => void
  onSortChange: (value: CourseSortOrder) => void
  onClear: () => void
}) {
  const hasFilters = Boolean(keyword || category || difficulty)

  return (
    <section
      aria-label="课程筛选"
      className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <label className="relative min-w-0 flex-1 lg:max-w-md">
          <span className="sr-only">搜索课程名或讲师</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            aria-label="搜索课程名或讲师"
            className="h-11 w-full rounded-xl border border-transparent bg-muted py-2 pl-11 pr-10 text-sm outline-none transition focus-visible:border-ring focus-visible:bg-card focus-visible:ring-2 focus-visible:ring-ring/40"
            onChange={(event) => onKeywordChange(event.currentTarget.value)}
            placeholder="搜索课程名或讲师"
            type="search"
            value={keyword}
          />
        </label>

        <div className="flex flex-wrap items-center gap-3 lg:ml-auto">
          <div
            aria-label="课程难度"
            className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl bg-muted p-1"
            role="group"
          >
            {difficulties.map((option) => (
              <button
                aria-pressed={difficulty === option.value}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${difficulty === option.value ? 'bg-primary font-semibold text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
                key={option.label}
                onClick={() => onDifficultyChange(option.value)}
                type="button"
              >
                {option.label}
              </button>
            ))}
          </div>

          <Select.Root<CourseSortOrder>
            onValueChange={(value) => {
              if (value) onSortChange(value)
            }}
            value={sort}
          >
            <Select.Trigger
              aria-label="排序方式"
              className="inline-flex h-11 min-w-32 items-center justify-between gap-3 rounded-xl bg-muted px-3.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Select.Value />
              <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground" />
            </Select.Trigger>
            <Select.Portal>
              <Select.Positioner alignItemWithTrigger={false} sideOffset={6}>
                <Select.Popup className="z-50 min-w-36 rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg outline-none">
                  <Select.List>
                    <Select.Item
                      className="flex cursor-default items-center rounded-lg px-3 py-2 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
                      value="newest"
                    >
                      最新发布
                    </Select.Item>
                    <Select.Item
                      className="flex cursor-default items-center rounded-lg px-3 py-2 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
                      value="popular"
                    >
                      最热
                    </Select.Item>
                  </Select.List>
                </Select.Popup>
              </Select.Positioner>
            </Select.Portal>
          </Select.Root>
        </div>
      </div>

      <div
        aria-label="课程分类"
        className="flex flex-wrap items-center gap-2"
        role="group"
      >
        {categories.map((option) => {
          const Icon = option.icon
          const selected = category === option.value
          return (
            <button
              aria-pressed={selected}
              className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-4 ${selected ? 'bg-accent text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
              key={option.label}
              onClick={() => onCategoryChange(option.value)}
              type="button"
            >
              <span className={`grid size-6 shrink-0 place-items-center rounded-lg ${categoryToneClasses[option.tone]}`}>
                <Icon aria-hidden="true" className="size-3.5" />
              </span>
              <span>{option.label}</span>
              <span className="rounded-full bg-card px-1.5 py-0.5 text-xs tabular-nums text-muted-foreground">
                {option.count(categoryCounts)}
              </span>
            </button>
          )
        })}
      </div>

      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">已选条件</span>
          {keyword && (
            <FilterChip label={`关键词：${keyword}`} onRemove={() => onKeywordChange('')} />
          )}
          {category && (
            <FilterChip
              label={COURSE_CATEGORY_LABELS[category]}
              onRemove={() => onCategoryChange(undefined)}
            />
          )}
          {difficulty && (
            <FilterChip
              label={COURSE_DIFFICULTY_LABELS[difficulty]}
              onRemove={() => onDifficultyChange(undefined)}
            />
          )}
          <button
            className="ml-auto rounded-md px-2 py-1 text-xs font-medium text-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={onClear}
            type="button"
          >
            清除筛选条件
          </button>
        </div>
      )}
    </section>
  )
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1 text-xs font-medium text-primary">
      {label}
      <button
        aria-label={`移除${label}`}
        className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={onRemove}
        type="button"
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    </span>
  )
}
