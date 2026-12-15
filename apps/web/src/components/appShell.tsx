import { useEffect, useState, type ReactNode } from 'react'
import {
  Bell,
  BookOpen,
  ChevronRight,
  FileCheck2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  UserRound,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { NavLink, useLocation, useNavigate } from 'react-router'
import { useAuthenticatedUser } from '@/app/auth-context'
import { logout } from '@/lib/auth'
import { useTheme } from '@/components/theme-context'
import type { AuthenticatedUser } from '@/types/api'

const SIDEBAR_STORAGE_KEY = 'ts-demo-sidebar-collapsed'

interface NavigationItem {
  label: string
  icon: LucideIcon
  path?: string
  available: boolean
}

const learningItems: NavigationItem[] = [
  { label: '工作台', icon: LayoutDashboard, path: '/dashboard', available: true },
  { label: '课程中心', icon: BookOpen, path: '/courses', available: true },
  { label: '在线学习', icon: GraduationCap, available: false },
  { label: '在线考试', icon: FileCheck2, available: false },
]

const personalItems: NavigationItem[] = [
  { label: '学习笔记', icon: NotebookPen, available: false },
  { label: '个人中心', icon: UserRound, available: false },
]

export function AppShell({
  children,
  user: providedUser,
}: {
  children: ReactNode
  user?: AuthenticatedUser
}) {
  const contextUser = useAuthenticatedUser()
  const user = providedUser ?? contextUser
  const location = useLocation()
  const navigate = useNavigate()
  const { preference, resolvedTheme, toggleTheme } = useTheme()
  const [isNarrowViewport, setIsNarrowViewport] = useState(
    () => window.innerWidth < 768,
  )
  const [isMobileNavigationOpen, setIsMobileNavigationOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true',
  )
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState(false)
  if (!user) {
    throw new Error('Authenticated user is required for the application shell.')
  }

  useEffect(() => {
    function updateViewport() {
      const isNarrow = window.innerWidth < 768
      setIsNarrowViewport(isNarrow)
      if (!isNarrow) {
        setIsMobileNavigationOpen(false)
      }
    }

    window.addEventListener('resize', updateViewport)
    return () => window.removeEventListener('resize', updateViewport)
  }, [])

  useEffect(() => {
    if (!isMobileNavigationOpen) {
      return
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsMobileNavigationOpen(false)
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isMobileNavigationOpen])

  function toggleSidebar() {
    setCollapsed((current) => {
      const next = !current
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next))
      return next
    })
  }

  function toggleNavigation() {
    if (isNarrowViewport) {
      setIsMobileNavigationOpen((current) => !current)
      return
    }

    toggleSidebar()
  }

  function closeMobileNavigation() {
    setIsMobileNavigationOpen(false)
  }

  async function handleLogout() {
    setIsLoggingOut(true)
    setLogoutError(false)
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch {
      setLogoutError(true)
    } finally {
      setIsLoggingOut(false)
    }
  }

  const sidebarWidth = collapsed ? 'w-20' : 'w-72'
  const isCourseDetail = /^\/courses\/[^/]+/.test(location.pathname)
  const isCoursePage = location.pathname === '/courses' || isCourseDetail
  const isMyCourses =
    location.pathname === '/courses' &&
    new URLSearchParams(location.search).has('tab')

  return (
    <div
      className={`fixed inset-0 grid min-h-[480px] grid-rows-[64px_minmax(0,1fr)] overflow-hidden bg-background max-md:grid-cols-[minmax(0,1fr)] ${collapsed ? 'grid-cols-[80px_minmax(0,1fr)]' : 'grid-cols-[288px_minmax(0,1fr)]'}`}
    >
      <header className="col-span-1 flex min-w-0 border-b border-border bg-card md:col-span-2">
        <div
          className={`flex h-16 shrink-0 items-center justify-between border-r border-sidebar-divider bg-sidebar-surface px-6 text-sidebar-foreground transition-[width] duration-300 max-md:w-20 max-md:px-4 ${isNarrowViewport ? 'w-20' : sidebarWidth}`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
              <GraduationCap className="size-5" aria-hidden="true" />
            </span>
            {!collapsed && !isNarrowViewport && (
              <div className="min-w-0">
                <div className="truncate text-base font-semibold">
                  企业培训中心
                </div>
                <span className="text-xs text-sidebar-foreground/65">
                  企业版
                </span>
              </div>
            )}
          </div>
          <button
            aria-controls="student-primary-navigation"
            aria-expanded={
              isNarrowViewport ? isMobileNavigationOpen : !collapsed
            }
            aria-label={
              isNarrowViewport
                ? isMobileNavigationOpen
                  ? '关闭导航菜单'
                  : '打开导航菜单'
                : collapsed
                  ? '展开侧边栏'
                  : '折叠侧边栏'
            }
            className="grid size-8 shrink-0 place-items-center rounded-lg text-sidebar-foreground hover:bg-sidebar-accent"
            onClick={toggleNavigation}
            type="button"
          >
            {isNarrowViewport ? (
              isMobileNavigationOpen ? (
                <X className="size-4" aria-hidden="true" />
              ) : (
                <Menu className="size-4" aria-hidden="true" />
              )
            ) : collapsed ? (
              <PanelLeftOpen className="size-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-between gap-4 pr-6">
          <div className="flex min-w-0 items-center gap-2 pl-6 text-sm">
            <span className="text-muted-foreground">首页</span>
            <ChevronRight className="size-3 text-muted-foreground/60" />
            {isCoursePage ? (
              <>
                <NavLink className="text-muted-foreground hover:text-foreground" to="/courses">
                  课程中心
                </NavLink>
                {(isCourseDetail || isMyCourses) && (
                  <>
                    <ChevronRight className="size-3 text-muted-foreground/60" />
                    <span className="truncate font-medium text-foreground">
                      {isCourseDetail ? '课程详情' : '我的课程'}
                    </span>
                  </>
                )}
              </>
            ) : (
              <span className="truncate font-medium text-foreground">工作台</span>
            )}
          </div>

          <div className="mx-6 hidden min-w-0 max-w-2xl flex-1 xl:block">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                aria-label="全局搜索，暂不可用"
                className="h-10 w-full rounded-lg border border-input bg-muted py-2 pl-9 pr-20 text-sm text-muted-foreground outline-none"
                disabled
                placeholder="搜索课程、公告或学习内容"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-border bg-card px-1.5 py-0.5 text-xs text-muted-foreground">
                暂不可用
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden rounded-lg border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground xl:inline-flex">
              静态示例
            </span>
            <button
              aria-label="通知，暂不可用"
              className="relative grid size-9 place-items-center rounded-lg text-muted-foreground"
              disabled
              title="暂不可用"
              type="button"
            >
              <Bell className="size-4" aria-hidden="true" />
            </button>
            <button
              aria-label={
                preference === 'dark'
                  ? '切换到浅色模式'
                  : preference === 'light'
                    ? '跟随系统主题'
                    : '切换到深色模式'
              }
              className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              onClick={toggleTheme}
              type="button"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="size-4" aria-hidden="true" />
              ) : (
                <Moon className="size-4" aria-hidden="true" />
              )}
            </button>
            <span className="mx-1 h-6 w-px bg-border" />
            <div className="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-1.5">
              <span className="grid size-8 place-items-center rounded-full bg-brand-logo-gradient text-sm font-semibold text-white">
                {user.displayName.slice(0, 1)}
              </span>
              <span className="hidden max-w-32 sm:block">
                <span className="block truncate text-sm font-medium">
                  {user.displayName}
                </span>
                <span className="block text-xs text-muted-foreground">学员</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      {isNarrowViewport && isMobileNavigationOpen && (
        <button
          aria-label="关闭导航遮罩"
          className="fixed inset-0 z-30 bg-black/40"
          onClick={closeMobileNavigation}
          type="button"
        />
      )}

      <aside
        aria-label="主导航"
        aria-hidden={isNarrowViewport && !isMobileNavigationOpen}
        className={`flex min-h-0 flex-col bg-sidebar-surface text-sidebar-foreground transition-[width] duration-300 ${isNarrowViewport ? `fixed inset-y-0 left-0 z-40 w-72 transform transition-transform ${isMobileNavigationOpen ? 'translate-x-0' : '-translate-x-full'}` : sidebarWidth}`}
        id="student-primary-navigation"
        inert={isNarrowViewport && !isMobileNavigationOpen}
      >
        {isNarrowViewport && (
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-sidebar-divider px-4">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <GraduationCap className="size-5" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold">企业培训中心</span>
            </div>
            <button
              aria-label="关闭导航菜单"
              className="grid size-8 place-items-center rounded-lg hover:bg-sidebar-accent"
              onClick={closeMobileNavigation}
              type="button"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
        <nav className="min-h-0 flex-1 space-y-6 overflow-hidden p-4">
          <NavGroup
            collapsed={isNarrowViewport ? false : collapsed}
            items={learningItems}
            label="学习业务"
            onNavigate={closeMobileNavigation}
          />
          <NavGroup
            collapsed={isNarrowViewport ? false : collapsed}
            items={personalItems}
            label="个人沉淀"
            onNavigate={closeMobileNavigation}
          />
        </nav>
        <div className="border-t border-sidebar-divider p-4">
          {logoutError && (
            <p className="mb-3 text-sm text-sidebar-destructive" role="alert">
              退出登录失败，请稍后重试。
            </p>
          )}
          <button
            aria-label="退出登录"
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium text-sidebar-destructive transition-colors hover:bg-sidebar-destructive/10 hover:text-sidebar-destructive-hover disabled:opacity-60 ${collapsed ? 'justify-center px-0' : ''}`}
            disabled={isLoggingOut}
            onClick={handleLogout}
            title={collapsed ? '退出登录' : undefined}
            type="button"
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            {!collapsed && (
              <span className="truncate">
                {isLoggingOut ? '正在退出…' : '退出登录'}
              </span>
            )}
          </button>
        </div>
      </aside>

      <div className="min-h-0 min-w-0">
        <main className="h-full min-h-0 overflow-y-auto bg-background">
          {children}
        </main>
      </div>
    </div>
  )
}

function NavGroup({
  collapsed,
  items,
  label,
  onNavigate,
}: {
  collapsed: boolean
  items: NavigationItem[]
  label: string
  onNavigate: () => void
}) {
  return (
    <section aria-label={label}>
      {!collapsed && (
        <h2 className="mb-2 truncate px-3 text-xs font-semibold text-sidebar-foreground/55">
          {label}
        </h2>
      )}
      <div className="space-y-1">
        {items.map(({ available, icon: Icon, label: itemLabel, path }) =>
          available && path ? (
            <NavLink
              aria-label={itemLabel}
              className={({ isActive }) =>
                `relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium transition-colors ${collapsed ? 'justify-center px-0' : ''} ${isActive ? 'bg-sidebar-primary/10 text-sidebar-primary ring-1 ring-inset ring-sidebar-primary/25' : 'text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'}`
              }
              key={itemLabel}
              onClick={onNavigate}
              title={collapsed ? itemLabel : undefined}
              to={path}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute bottom-1.5 left-0 top-1.5 w-1 rounded-r-full bg-sidebar-primary" />
                  )}
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  {!collapsed && <span className="truncate">{itemLabel}</span>}
                </>
              )}
            </NavLink>
          ) : (
            <button
              aria-label={`${itemLabel}，暂不可用`}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium text-sidebar-foreground/65 ${collapsed ? 'justify-center px-0' : ''}`}
              disabled
              key={itemLabel}
              title={`${itemLabel}，暂不可用`}
              type="button"
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {!collapsed && (
                <span className="flex min-w-0 flex-1 items-center justify-between gap-1">
                  <span className="truncate">{itemLabel}</span>
                  <span className="text-xs font-normal text-sidebar-foreground/50">
                    暂不可用
                  </span>
                </span>
              )}
            </button>
          ),
        )}
      </div>
    </section>
  )
}
