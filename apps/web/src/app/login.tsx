import { useState, useRef, type FormEvent } from 'react'
import {
  ArrowRight,
  BookOpenCheck,
  Building2,
  Code2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  Moon,
  ShieldCheck,
  Sun,
  UserRound,
} from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import { useTheme } from '@/components/theme-context'
import { ApiError } from '@/lib/apiClient'
import { getSafeRedirect, login } from '@/lib/auth'
import type { LoginRequest } from '@/types/api'

type LoginField = 'username' | 'password'
type LoginErrors = Partial<Record<LoginField, string>>

export function LoginPage() {
  const navigate = useNavigate()
  const { resolvedTheme, toggleTheme } = useTheme()
  const [searchParams] = useSearchParams()
  const usernameRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [loginMethod, setLoginMethod] = useState<'password' | 'enterprise'>(
    'password',
  )
  const [errors, setErrors] = useState<LoginErrors>({})
  const [alert, setAlert] = useState<{ title: string; detail: string } | null>(
    null,
  )
  const [forgotNotice, setForgotNotice] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(field: LoginField, value: string) {
    if (field === 'username') setUsername(value)
    else setPassword(value)
    setErrors((current) => ({ ...current, [field]: undefined }))
    setAlert(null)
  }

  function validate(): LoginErrors {
    const nextErrors: LoginErrors = {}
    if (!username.trim()) nextErrors.username = '请输入账号'
    else if (username.length > 64) {
      nextErrors.username = '账号不能超过 64 个字符'
    }

    if (!password) nextErrors.password = '请输入密码'
    else if (password.length < 6) nextErrors.password = '密码至少 6 位'
    return nextErrors
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    setAlert(null)

    if (nextErrors.username) {
      usernameRef.current?.focus()
      return
    }
    if (nextErrors.password) {
      passwordRef.current?.focus()
      return
    }

    setIsSubmitting(true)
    try {
      const request: LoginRequest = {
        username: username.trim(),
        password,
        rememberMe,
      }
      await login(request)
      navigate(getSafeRedirect(searchParams.get('redirect')), { replace: true })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setAlert({
          title: '账号或密码不正确',
          detail: '请确认账号是否正确，或联系人力资源部重置密码',
        })
      } else if (error instanceof TypeError) {
        setAlert({
          title: '暂时无法连接服务器',
          detail: '暂时无法连接服务器，请稍后重试。',
        })
      } else {
        setAlert({
          title: '登录暂不可用',
          detail: '登录请求未能完成，请稍后重试。',
        })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-card lg:flex">
      <button
        aria-label="切换主题"
        className="fixed right-4 top-4 z-30 grid size-9 place-items-center rounded-md border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        onClick={toggleTheme}
        type="button"
      >
        {resolvedTheme === 'dark' ? (
          <Sun className="size-4" aria-hidden="true" />
        ) : (
          <Moon className="size-4" aria-hidden="true" />
        )}
      </button>
      <section className="relative hidden min-h-screen w-[56%] flex-col justify-between overflow-hidden p-10 text-white xl:w-[58%] lg:flex xl:p-14">
        <div className="absolute inset-0 bg-brand-panel" />
        <div className="absolute inset-0 bg-brand-grid opacity-20" />
        <div className="bg-brand-glow-blue blur-brand absolute -left-32 -top-32 size-96 rounded-full" />
        <div className="bg-brand-glow-indigo blur-brand absolute -right-36 top-1/3 size-[30rem] rounded-full" />
        <div className="bg-brand-glow-cyan blur-brand absolute -bottom-28 left-1/4 size-80 rounded-full" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <BrandMark className="size-11" />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight">
                  企业培训中心
                </span>
                <span className="rounded-full border border-blue-400/30 bg-blue-500/20 px-2 py-0.5 text-xs uppercase tracking-wide text-blue-200">
                  Enterprise
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-400">
                面向研发团队的内部学习与认证平台
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-2xl space-y-6">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">
            夯实工程能力，
            <span className="block bg-brand-title-gradient bg-clip-text text-transparent">
              驱动 AI 时代的人才跃迁
            </span>
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-slate-300">
            面向研发与产品团队，覆盖信息安全、软件工程与 AI
            开发三条主线，通过课程学习、实战沙箱与在线考核，加速核心岗位能力成长。
          </p>
          <div className="flex flex-wrap gap-3">
            <FeatureTag icon={<BookOpenCheck />} text="30+ 精品技术课程" />
            <FeatureTag icon={<GraduationCap />} text="AI 辅助编码实战考核" />
            <FeatureTag icon={<Code2 />} text="研发全链路技能矩阵" />
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          课程内容由信息安全、平台研发与 AI 工程团队共同建设，随季度迭代更新。
        </p>
      </section>

      <section className="flex min-h-screen w-full items-center justify-center bg-card px-6 py-10 sm:px-12 lg:w-[44%] lg:px-16">
        <div className="w-full max-w-[460px] space-y-6">
          <div className="flex items-center gap-2 lg:hidden">
            <BrandMark className="size-9" />
            <span className="text-base font-bold">企业培训中心</span>
          </div>

          <header className="space-y-4">
            <div className="grid size-11 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
              <LockKeyhole className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                欢迎登录企业培训中心
              </h1>
              <p className="mt-2 text-base text-muted-foreground">
                使用本地账号密码登录
              </p>
            </div>
          </header>

          <div className="grid grid-cols-2 rounded-lg bg-muted p-1 text-sm font-medium">
            <button
              aria-selected={loginMethod === 'password'}
              className={`rounded-md px-3 py-2 transition-shadow ${loginMethod === 'password' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setLoginMethod('password')}
              role="tab"
              type="button"
            >
              账号密码登录
            </button>
            <button
              aria-selected={loginMethod === 'enterprise'}
              className={`rounded-md px-3 py-2 transition-shadow ${loginMethod === 'enterprise' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setLoginMethod('enterprise')}
              role="tab"
              type="button"
            >
              企业微信
            </button>
          </div>

          {loginMethod === 'password' ? (
            <form className="space-y-4" onSubmit={handleSubmit} noValidate>
              {alert && (
                <div
                  className="rounded-lg border border-destructive/25 bg-destructive/10 p-3 text-sm text-destructive"
                  role="alert"
                >
                  <p className="font-semibold">{alert.title}</p>
                  <p className="mt-1">{alert.detail}</p>
                </div>
              )}
              {forgotNotice && (
                <div
                  className="rounded-lg border border-primary/15 bg-primary/5 p-3 text-sm text-foreground"
                  role="status"
                >
                  忘记密码功能暂未接入，请联系人力资源部。
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold" htmlFor="username">
                    登录账号
                  </label>
                  <span className="text-xs text-muted-foreground">
                    支持内部邮箱前缀
                  </span>
                </div>
                <div className="relative">
                  <UserRound
                    className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    ref={usernameRef}
                    autoComplete="username"
                    className={`h-11 w-full rounded-md border bg-background pl-9 pr-3 text-base outline-none transition focus-visible:ring-2 focus-visible:ring-ring ${errors.username ? 'border-destructive' : 'border-input'}`}
                    id="username"
                    maxLength={64}
                    aria-invalid={Boolean(errors.username)}
                    aria-describedby={errors.username ? 'username-error' : undefined}
                    onChange={(event) => updateField('username', event.target.value)}
                    value={username}
                    placeholder="请输入账号"
                  />
                </div>
                {errors.username && (
                  <p className="text-sm text-destructive" id="username-error">
                    {errors.username}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold" htmlFor="password">
                    登录密码
                  </label>
                  <button
                    className="text-xs font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                    onClick={() => setForgotNotice(true)}
                    type="button"
                  >
                    忘记密码？
                  </button>
                </div>
                <div className="relative">
                  <KeyRound
                    className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    ref={passwordRef}
                    autoComplete="current-password"
                    className={`h-11 w-full rounded-md border bg-background pl-9 pr-11 text-base outline-none transition focus-visible:ring-2 focus-visible:ring-ring ${errors.password ? 'border-destructive' : 'border-input'}`}
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'password-error' : undefined}
                    onChange={(event) => updateField('password', event.target.value)}
                    value={password}
                    placeholder="请输入您的账号密码"
                  />
                  <button
                    aria-label={showPassword ? '隐藏密码' : '显示密码'}
                    className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                    onClick={() => setShowPassword((visible) => !visible)}
                    type="button"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-sm text-destructive" id="password-error">
                    {errors.password}
                  </p>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-muted-foreground">
                <input
                  checked={rememberMe}
                  className="size-4 accent-primary"
                  onChange={(event) => setRememberMe(event.target.checked)}
                  type="checkbox"
                />
                在此工作站记住我（30 天免密）
              </label>

              <button
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-base font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    登录中…
                  </>
                ) : (
                  <>
                    立即登录
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </>
                )}
              </button>

              <div className="flex items-start gap-2 rounded-lg border border-primary/15 bg-primary/5 p-3 text-xs text-muted-foreground">
                <ShieldCheck
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <p>内部账号由人力资源及技术学院统一管理，请使用分配的账号登录。</p>
              </div>
            </form>
          ) : (
            <div className="rounded-xl border border-border bg-muted/50 p-8 text-center">
              <div className="mx-auto grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
                <Building2 className="size-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-base font-semibold">
                企业微信登录暂未接入
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                当前请使用本地账号密码登录，后续将支持企业身份认证。
              </p>
            </div>
          )}

          <footer className="border-t border-border pt-4 text-center text-xs text-muted-foreground">
            © 2026 企业培训中心 · 内部研发体系保障
          </footer>
        </div>
      </section>
    </main>
  )
}

function BrandMark({ className }: { className: string }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-xl border border-white/20 bg-brand-logo-gradient text-white shadow-lg shadow-blue-950/30 ${className}`}
    >
      <GraduationCap className="size-6" aria-hidden="true" />
    </span>
  )
}

function FeatureTag({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <span className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-100">
      <span className="size-4 [&>svg]:size-4">{icon}</span>
      {text}
    </span>
  )
}
