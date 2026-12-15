import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
  useSearchParams,
} from 'react-router'
import { AuthGuard } from '@/app/auth-guard'
import { useRequiredAuthenticatedUser } from '@/app/auth-context'
import { DashboardPage } from '@/app/dashboard'
import { CourseDetailPage } from '@/app/courses/course-detail'
import { CourseListPage } from '@/app/courses/course-list'
import { MyCoursesPage } from '@/app/courses/my-courses'
import { ErrorBoundary, NotFoundPage, RouteErrorPage } from '@/app/errors'
import { LoginPage } from '@/app/login'
import { AppShell } from '@/components/appShell'
import { ThemeProvider } from '@/components/theme-provider'

const router = createBrowserRouter(
  [
    { path: '/login', element: <LoginPage /> },
    {
      element: (
        <AuthGuard>
          <AppShell>
            <Outlet />
          </AppShell>
        </AuthGuard>
      ),
      errorElement: <RouteErrorPage />,
      children: [
        { index: true, element: <Navigate to="/dashboard" replace /> },
        { path: '/dashboard', element: <DashboardRoute /> },
        { path: '/courses', element: <CoursesRoute /> },
        { path: '/courses/:courseId', element: <CourseDetailPage /> },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  { basename: '/app' },
)

function DashboardRoute() {
  const user = useRequiredAuthenticatedUser()
  return <DashboardPage user={user} />
}

function CoursesRoute() {
  const [searchParams] = useSearchParams()
  return searchParams.has('tab') ? <MyCoursesPage /> : <CourseListPage />
}

function App() {
  return (
    <ThemeProvider>
      <ErrorBoundary>
        <RouterProvider router={router} />
      </ErrorBoundary>
    </ThemeProvider>
  )
}

export default App
