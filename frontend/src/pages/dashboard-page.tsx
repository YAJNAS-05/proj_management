import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { FolderKanban, Clock, TrendingUp, CheckCircle2, ArrowRight } from 'lucide-react'
import { projectsApi, timerApi } from '@/api'
import { useAuthStore } from '@/store/auth-store'
import { PROJECT_STATUS_CONFIG } from '@/constants'
import { formatDate, formatDuration, greeting } from '@/utils'
import { StatCard, Card } from '~/components/ui'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const { data: projects = [] } = useQuery({ queryKey: ['projects'], queryFn: projectsApi.list })
  const { data: myTimers = [] } = useQuery({ queryKey: ['timer', 'my'], queryFn: timerApi.my })

  const activeProjects  = projects.filter(p => p.status === 'ACTIVE').length
  const totalSeconds    = myTimers.reduce((a, t) => a + t.totalDurationSeconds, 0)
  const billableSeconds = myTimers.filter(t => t.billable).reduce((a, t) => a + t.totalDurationSeconds, 0)

  return (
    <div className="p-6 max-w-7xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">
          {greeting()}, <span className="text-indigo-400">{user?.fullName?.split(' ')[0]}</span> 👋
        </h1>
        <p className="text-sm text-slate-500 mt-1">Here's what's happening in your workspace</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Active Projects" value={activeProjects} sub={`${projects.length} total`} icon={<FolderKanban />} iconColor="text-indigo-400 bg-indigo-500/15" />
        <StatCard label="Time Tracked" value={formatDuration(totalSeconds)} sub={`${myTimers.length} sessions`} icon={<Clock />} iconColor="text-emerald-400 bg-emerald-500/15" />
        <StatCard label="Billable Hours" value={formatDuration(billableSeconds)} sub="this period" icon={<TrendingUp />} iconColor="text-amber-400 bg-amber-500/15" />
        <StatCard label="Timer Sessions" value={myTimers.length} sub="all time" icon={<CheckCircle2 />} iconColor="text-blue-400 bg-blue-500/15" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white">Recent Projects</h2>
            <Link to="/projects" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></Link>
          </div>
          {projects.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm"><FolderKanban className="w-8 h-8 mx-auto mb-2 opacity-30" />No projects yet</div>
          ) : (
            <div className="space-y-1">
              {projects.slice(0, 6).map(p => {
                const sc = PROJECT_STATUS_CONFIG[p.status]
                return (
                  <Link key={p.id} to={`/projects/${p.id}`} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white/5 transition-colors group">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color || '#6366f1' }} />
                    <span className="flex-1 text-sm text-white font-medium truncate group-hover:text-indigo-400 transition-colors">{p.name}</span>
                    {p.dueDate && <span className="text-xs text-slate-500">{formatDate(p.dueDate, 'MMM d')}</span>}
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${sc.bg} ${sc.color}`}>{sc.label}</span>
                  </Link>
                )
              })}
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white">Recent Time Entries</h2>
            <Link to="/time" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></Link>
          </div>
          {myTimers.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm"><Clock className="w-8 h-8 mx-auto mb-2 opacity-30" />No time entries yet</div>
          ) : (
            <div className="space-y-1">
              {myTimers.slice(0, 6).map(s => (
                <div key={s.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-[#0f0f11] border border-[#1e1e26]">
                  <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${s.state === 'RUNNING' ? 'bg-indigo-500 animate-pulse' : s.state === 'PAUSED' ? 'bg-amber-400' : 'bg-slate-600'}`} />
                  <span className="flex-1 text-sm text-white truncate">{s.task?.title ?? 'Unknown task'}</span>
                  {s.billable && <span className="text-[10px] text-emerald-400">Billable</span>}
                  <span className="font-mono text-sm text-slate-300 tabular-nums">{formatDuration(s.totalDurationSeconds)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
