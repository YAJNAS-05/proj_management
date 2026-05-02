import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from '@/store/auth-store'
import AppLayout from '~/components/layout/app-layout'
import LoginPage      from '@/pages/login-page'
import RegisterPage   from '@/pages/register-page'
import DashboardPage  from '@/pages/dashboard-page'
import ProjectsPage   from '@/pages/projects-page'
import ProjectDetail  from '@/pages/project-detail-page'
import TaskDetail     from '@/pages/task-detail-page'
import TimelinePage   from '@/pages/timeline-page'
import TimeTracker    from '@/pages/time-tracker-page'
import ReportsPage    from '@/pages/reports-page'
import AdminPage      from '@/pages/admin-page'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000, refetchOnWindowFocus: false },
  },
})

function Protected({ children }: { children: React.ReactNode }) {
  const ok = useAuthStore(s => s.isAuthenticated)
  return ok ? <>{children}</> : <Navigate to="/login" replace />
}

function Public({ children }: { children: React.ReactNode }) {
  const ok = useAuthStore(s => s.isAuthenticated)
  return !ok ? <>{children}</> : <Navigate to="/dashboard" replace />
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login"    element={<Public><LoginPage /></Public>} />
          <Route path="/register" element={<Public><RegisterPage /></Public>} />

          <Route path="/" element={<Protected><AppLayout /></Protected>}>
            <Route index                        element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard"             element={<DashboardPage />} />
            <Route path="projects"              element={<ProjectsPage />} />
            <Route path="projects/:id"          element={<ProjectDetail />} />
            <Route path="projects/:id/timeline" element={<TimelinePage />} />
            <Route path="tasks/:id"             element={<TaskDetail />} />
            <Route path="time"                  element={<TimeTracker />} />
            <Route path="reports"               element={<ReportsPage />} />
            <Route path="admin"                 element={<AdminPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#16161a', border: '1px solid #2a2a35',
            color: '#fff', fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '13px',
          },
          success: { iconTheme: { primary: '#6366f1', secondary: '#fff' } },
        }}
      />
    </QueryClientProvider>
  )
}
