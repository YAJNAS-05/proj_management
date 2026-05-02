import { Link } from 'react-router-dom'
import { Clock, DollarSign } from 'lucide-react'
import { Button } from '~/components/ui'
import { StatCard, Card } from '~/components/ui'
import { useMyTimers } from '@/hooks/use-timer'
import { useTimerStore } from '@/store/timer-store'
import { usePauseTimer, useStopTimer } from '@/hooks/use-timer'
import { formatDate, formatDuration, formatElapsed } from '@/utils'
import { Pause, Square } from 'lucide-react'

export default function TimeTrackerPage() {
  const { activeSession, elapsed } = useTimerStore()
  const { data: sessions = [], isLoading } = useMyTimers()
  const pause = usePauseTimer()
  const stop  = useStopTimer()

  const now       = new Date()
  const weekStart = new Date(now); weekStart.setDate(now.getDate() - now.getDay())
  const weekSecs  = sessions.filter(s => s.createdAt && new Date(s.createdAt) >= weekStart)
                            .reduce((a, s) => a + s.totalDurationSeconds, 0)
  const billSecs  = sessions.filter(s => s.billable).reduce((a, s) => a + s.totalDurationSeconds, 0)
  const totalSecs = sessions.reduce((a, s) => a + s.totalDurationSeconds, 0)

  // Group by date
  const grouped: Record<string, typeof sessions> = {}
  for (const s of sessions) {
    const key = formatDate(s.createdAt, 'yyyy-MM-dd')
    if (!grouped[key]) grouped[key] = []
    grouped[key].push(s)
  }

  return (
    <div className="p-6 max-w-5xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Time Tracker</h1>
        <p className="text-sm text-slate-500 mt-0.5">Track time across all your tasks</p>
      </div>

      {/* Active timer banner */}
      {activeSession && (
        <div className="card p-5 mb-5 border-indigo-500/30 bg-indigo-500/5 rounded-xl border">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
                <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Active</span>
              </div>
              <h3 className="text-white font-medium">{activeSession.task?.title ?? 'Unnamed task'}</h3>
              {activeSession.notes && <p className="text-xs text-slate-500 mt-0.5">{activeSession.notes}</p>}
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-3xl font-bold text-white tabular-nums">
                {formatElapsed(elapsed)}
              </span>
              <div className="flex gap-1.5">
                <Button size="sm" onClick={() => pause.mutate()} loading={pause.isPending}>
                  <Pause className="w-3.5 h-3.5" /> Pause
                </Button>
                <Button variant="danger" size="sm" onClick={() => stop.mutate()} loading={stop.isPending}>
                  <Square className="w-3.5 h-3.5" /> Stop
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard label="This Week"  value={formatDuration(weekSecs)}  icon={<Clock />}      iconColor="text-indigo-400 bg-indigo-500/15" />
        <StatCard label="Billable"   value={formatDuration(billSecs)}  icon={<DollarSign />} iconColor="text-emerald-400 bg-emerald-500/15" />
        <StatCard label="All Time"   value={formatDuration(totalSecs)} icon={<Clock />}      iconColor="text-blue-400 bg-blue-500/15" />
      </div>

      {/* Session list */}
      <Card padding={false} className="overflow-hidden">
        <div className="px-5 py-4 border-b border-[#2a2a35] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Time Entries</h2>
          <span className="text-xs text-slate-500">{sessions.length} total</span>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-slate-500 text-sm">Loading...</div>
        ) : sessions.length === 0 ? (
          <div className="py-16 text-center">
            <Clock className="w-10 h-10 mx-auto text-slate-600 mb-3" />
            <p className="text-sm text-slate-500">No time entries yet</p>
            <p className="text-xs text-slate-600 mt-1">Start a timer on any task to track time</p>
          </div>
        ) : (
          Object.entries(grouped)
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([date, daySessions]) => (
              <div key={date}>
                <div className="px-5 py-2 bg-[#0c0c0e] border-b border-[#1e1e26] flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">
                    {formatDate(`${date}T00:00:00`, 'EEEE, MMMM d')}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    {formatDuration(daySessions.reduce((a, s) => a + s.totalDurationSeconds, 0))}
                  </span>
                </div>
                {daySessions.map(session => (
                  <div key={session.id} className="flex items-center gap-4 px-5 py-3 border-b border-[#1e1e26] hover:bg-white/[0.02] transition-colors">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      session.state === 'RUNNING' ? 'bg-indigo-500 animate-pulse' :
                      session.state === 'PAUSED'  ? 'bg-amber-400' : 'bg-slate-600'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-white font-medium truncate">
                        {session.task ? (
                          <Link to={`/tasks/${session.task.id}`} className="hover:text-indigo-400 transition-colors">
                            {session.task.title}
                          </Link>
                        ) : 'Unknown task'}
                      </div>
                      {session.notes && <div className="text-xs text-slate-500 truncate">{session.notes}</div>}
                    </div>
                    <div className="flex items-center gap-3 text-xs flex-shrink-0">
                      {session.billable && (
                        <span className="flex items-center gap-0.5 text-emerald-400">
                          <DollarSign className="w-3 h-3" /> Billable
                        </span>
                      )}
                      <span className="text-slate-500">
                        {session.startedAt ? formatDate(session.startedAt, 'HH:mm') : '—'}
                      </span>
                      <span className="font-mono text-white tabular-nums">
                        {formatDuration(session.totalDurationSeconds)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ))
        )}
      </Card>
    </div>
  )
}
