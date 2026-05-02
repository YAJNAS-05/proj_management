import { Outlet } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { Sidebar } from './sidebar'
import { ActiveTimerBar } from '~/components/features/timer/active-timer-bar'
import { useTimerStore } from '@/store/timer-store'
import { formatElapsed } from '@/utils'

export default function AppLayout() {
  const { activeSession, elapsed } = useTimerStore()

  return (
    <div className="flex h-screen bg-surface-DEFAULT overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-12 border-b border-surface-border flex items-center justify-end px-6 shrink-0 gap-3">
          {activeSession && (
            <div className="flex items-center gap-2 px-3 py-1 bg-brand-500/10 border border-brand-500/20 rounded-full text-xs text-brand-400 font-mono">
              <span className="w-1.5 h-1.5 bg-brand-500 rounded-full animate-pulse" />
              {formatElapsed(elapsed)}
            </div>
          )}
          <button className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all">
            <Bell className="w-4 h-4" />
          </button>
        </header>

        {/* Page */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>

        {activeSession && <ActiveTimerBar />}
      </div>
    </div>
  )
}
