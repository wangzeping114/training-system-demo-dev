import { ChevronLeft, ChevronRight } from 'lucide-react'

export function CoursePagination({
  page,
  size,
  total,
  totalPages,
  onPageChange,
}: {
  page: number
  size: number
  total: number
  totalPages: number
  onPageChange: (page: number) => void
}) {
  if (totalPages <= 0) return null

  const firstPage = Math.max(1, Math.min(page - 2, totalPages - 4))
  const lastPage = Math.min(totalPages, firstPage + 4)
  const pages = Array.from(
    { length: lastPage - firstPage + 1 },
    (_, index) => firstPage + index,
  )

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm text-muted-foreground">
        共 <span className="font-semibold text-foreground">{total}</span> 门课程
        <span className="mx-2 text-border">/</span>
        第 <span className="font-semibold text-foreground">{page}</span> /{' '}
        {totalPages} 页
        <span className="mx-2 text-border">/</span>
        每页 {size} 条
      </p>
      <nav aria-label="分页" className="flex flex-wrap items-center gap-1">
        <button
          aria-label="上一页"
          className="grid size-9 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          type="button"
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
        </button>
        {pages.map((pageNumber) => (
          <button
            aria-current={pageNumber === page ? 'page' : undefined}
            aria-label={`第 ${pageNumber} 页`}
            className={`grid size-9 place-items-center rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${pageNumber === page ? 'bg-primary font-semibold text-primary-foreground shadow-md' : 'border border-border text-foreground hover:bg-accent'}`}
            key={pageNumber}
            onClick={() => onPageChange(pageNumber)}
            type="button"
          >
            {pageNumber}
          </button>
        ))}
        <button
          aria-label="下一页"
          className="grid size-9 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          type="button"
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </button>
      </nav>
    </div>
  )
}
