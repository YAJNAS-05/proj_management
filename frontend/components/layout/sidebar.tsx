import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, FolderKanban, Clock, BarChart3, Users, Zap, LogOut } from 'lucide-react'
import { Avatar } from '~/components/ui'
import { useTimerStore } from '@/store/timer-store'
import { useAuth } from '@/hooks/use-auth'
import { useProjects } from '@/hooks/use-projects'
import { formatElapsed } from '@/utils'
import { cn } from '~/lib/utils'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard'    },
  { to: '/projects',  icon: FolderKanban,   label: 'Projects'     },
  { to: '/time',      icon: Clock,           label: 'Time Tracker' },
  { to: '/reports',   icon: BarChart3,       label: 'Reports'      },
]

function NavItem({ to, icon: Icon, label }: { to: string; icon: React.ElementType; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => cn(
        'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all',
        isActive ? 'bg-brand-500/15 text-brand-400' : 'text-slate-400 hover:text-white hover:bg-white/5'
      )}
    >
      <Icon className="w-4 h-4 shrink-0" />
      {label}
    </NavLink>
  )
}

export function Sidebar() {
  const { user, logout } = useAuth()
  const { data: projects = [] } = useProjects()
  const { activeSession, elapsed } = useTimerStore()
  const navigate = useNavigate()

  const isAdmin = user?.role && ['SUPER_ADMIN', 'ORG_ADMIN'].includes(user.role)

  return (
    <aside className="w-60 shrink-0 bg-[#0c0c0e] border-r border-surface-border flex flex-col">
      {/* Brand */}
      <div className="px-4 py-4 border-b border-surface-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-bold text-white tracking-tight">PMS</div>
            <div className="text-[10px] text-slate-500">Enterprise</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {NAV.map(item => <NavItem key={item.to} {...item} />)}
        {isAdmin && <NavItem to="/admin" icon={Users} label="Admin" />}

        {/* Recent projects */}
        {projects.length > 0 && (
          <div className="pt-4">
            <div className="px-3 mb-1.5 text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
              Recent Projects
            </div>
            {projects.slice(0, 6).map(p => (
              <NavLink
                key={p.id}
                to={`/projects/${p.id}`}
                className={({ isActive }) => cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs transition-all',
                  isActive ? 'bg-brand-500/15 text-brand-400' : 'text-slate-500 hover:text-white hover:bg-white/5'
                )}
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color ?? '#6366f1' }} />
                <span className="truncate">{p.name}</span>
              </NavLink>
            ))}
          </div>
        )}
      </nav>

      {/* Timer mini-badge */}
      {activeSession && (
        <div className="mx-3 mb-2 px-3 py-2 bg-brand-500/10 border border-brand-500/20 rounded-lg">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="w-1.5 h-1.5 bg-brand-500 rounded-full animate-pulse" />
            <span className="text-[10px] text-brand-400 font-medium">Timer running</span>
          </div>
          <div className="font-mono text-sm text-white tabular-nums">{formatElapsed(elapsed)}</div>
        </div>
      )}

      {/* User */}
      <div className="px-2 py-3 border-t border-surface-border">
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-white/5 cursor-pointer group">
          <Avatar name={user?.fullName ?? 'U'} size="sm" />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-white truncate">{user?.fullName}</div>
            <div className="text-[10px] text-slate-500">{user?.role?.replace('_', ' ')}</div>
          </div>
          <button
            onClick={() => { logout(); navigate('/login') }}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-slate-500 hover:text-red-400"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  )
}
