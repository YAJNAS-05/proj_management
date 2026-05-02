import { Pause, Square } from 'lucide-react'
import { Button } from '~/components/ui'
import { useTimerStore } from '@/store/timer-store'
import { usePauseTimer, useStopTimer } from '@/hooks/use-timer'
import { formatElapsed } from '@/utils'

export function ActiveTimerBar() {
  const { activeSession, elapsed } = useTimerStore()
  const pause = usePauseTimer()
  const stop  = useStopTimer()

  if (!activeSession) return null

  return (
    <div className="h-12 bg-[#0c0c0e] border-t border-brand-500/30 flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-2 h-2 bg-brand-500 rounded-full animate-pulse" />
        <span className="text-sm text-slate-400">
          Tracking: <span className="text-white font-medium truncate max-w-[180px] inline-block align-bottom">{activeSession.task?.title ?? 'task'}</span>
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span className="font-mono text-white tabular-nums">{formatElapsed(elapsed)}</span>
        <div className="flex gap-1.5">
          <Button size="sm" onClick={() => pause.mutate()} loading={pause.isPending}>
            <Pause className="w-3 h-3" /> Pause
          </Button>
          <Button variant="danger" size="sm" onClick={() => stop.mutate()} loading={stop.isPending}>
            <Square className="w-3 h-3" /> Stop
          </Button>
        </div>
      </div>
    </div>
  )
}
