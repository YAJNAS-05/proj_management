import { useState } from 'react'
import { Play, Pause, Square } from 'lucide-react'
import { Button } from '~/components/ui'
import { useTimerStore } from '@/store/timer-store'
import { useStartTimer, usePauseTimer, useResumeTimer, useStopTimer } from '@/hooks/use-timer'
import { formatElapsed } from '@/utils'

interface TimerControlsProps {
  taskId: string
  compact?: boolean
}

export function TimerControls({ taskId, compact = false }: TimerControlsProps) {
  const [billable, setBillable] = useState(false)
  const { activeSession, elapsed } = useTimerStore()

  const isRunning = activeSession?.task?.id === taskId && activeSession.state === 'RUNNING'
  const isPaused  = activeSession?.task?.id === taskId && activeSession.state === 'PAUSED'

  const start  = useStartTimer(taskId)
  const pause  = usePauseTimer()
  const resume = useResumeTimer()
  const stop   = useStopTimer()

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {!isRunning && !isPaused && (
          <Button variant="primary" size="sm" onClick={() => start.mutate()} loading={start.isPending}>
            <Play className="w-3 h-3" /> Start
          </Button>
        )}
        {isRunning && (
          <>
            <span className="font-mono text-sm text-white tabular-nums">{formatElapsed(elapsed)}</span>
            <Button size="sm" onClick={() => pause.mutate()} loading={pause.isPending}>
              <Pause className="w-3 h-3" />
            </Button>
            <Button variant="danger" size="sm" onClick={() => stop.mutate()} loading={stop.isPending}>
              <Square className="w-3 h-3" />
            </Button>
          </>
        )}
        {isPaused && (
          <>
            <span className="font-mono text-sm text-amber-400 tabular-nums">{formatElapsed(elapsed)} ⏸</span>
            <Button variant="primary" size="sm" onClick={() => resume.mutate()} loading={resume.isPending}>
              <Play className="w-3 h-3" />
            </Button>
            <Button variant="danger" size="sm" onClick={() => stop.mutate()} loading={stop.isPending}>
              <Square className="w-3 h-3" />
            </Button>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="bg-surface-DEFAULT rounded-xl p-6 text-center space-y-5 border border-surface-border">
      <div className="font-mono text-5xl font-bold text-white tabular-nums tracking-wider">
        {isRunning || isPaused ? formatElapsed(elapsed) : '00:00:00'}
      </div>

      <div className="flex items-center justify-center gap-2 text-sm">
        {isRunning && <><span className="w-2 h-2 bg-brand-500 rounded-full animate-pulse" /><span className="text-brand-400">Running</span></>}
        {isPaused  && <><span className="w-2 h-2 bg-amber-400 rounded-full" /><span className="text-amber-400">Paused</span></>}
        {!isRunning && !isPaused && <span className="text-slate-500">Ready to track</span>}
      </div>

      <div className="flex items-center justify-center gap-2">
        {!isRunning && !isPaused && (
          <Button variant="primary" size="lg" onClick={() => start.mutate({ billable })} loading={start.isPending}>
            <Play className="w-4 h-4" /> Start Timer
          </Button>
        )}
        {isRunning && (
          <>
            <Button size="md" onClick={() => pause.mutate()} loading={pause.isPending}>
              <Pause className="w-4 h-4" /> Pause
            </Button>
            <Button variant="danger" size="md" onClick={() => stop.mutate()} loading={stop.isPending}>
              <Square className="w-4 h-4" /> Stop
            </Button>
          </>
        )}
        {isPaused && (
          <>
            <Button variant="primary" size="md" onClick={() => resume.mutate()} loading={resume.isPending}>
              <Play className="w-4 h-4" /> Resume
            </Button>
            <Button variant="danger" size="md" onClick={() => stop.mutate()} loading={stop.isPending}>
              <Square className="w-4 h-4" /> Stop
            </Button>
          </>
        )}
      </div>

      {!isRunning && !isPaused && (
        <label className="flex items-center justify-center gap-2 text-sm text-slate-500 cursor-pointer hover:text-white transition-colors">
          <input type="checkbox" checked={billable} onChange={e => setBillable(e.target.checked)} className="accent-brand-500" />
          Billable
        </label>
      )}
    </div>
  )
}
