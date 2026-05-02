import { Avatar } from '~/components/ui'
import { TIMELINE_EVENT_CONFIG } from '@/constants'
import { formatDate, formatRelative, formatDuration } from '@/utils'
import { cn } from '~/lib/utils'
import type { TimelineEvent } from '@/types'

function DiffView({ prev, next }: { prev?: Record<string, unknown>; next?: Record<string, unknown> }) {
  if (!prev && !next) return null
  return (
    <div className="mt-2 text-[11px] font-mono bg-[#0a0a0c] border border-surface-border rounded-lg p-2.5 space-y-1">
      {prev && Object.entries(prev).map(([k, v]) => (
        <div key={k} className="flex gap-2">
          <span className="text-slate-600 min-w-[80px] shrink-0">{k}:</span>
          <span className="text-red-400 line-through">{String(v)}</span>
        </div>
      ))}
      {next && Object.entries(next).map(([k, v]) => (
        <div key={k} className="flex gap-2">
          {!prev?.[k] && <span className="text-slate-600 min-w-[80px] shrink-0">{k}:</span>}
          <span className="text-emerald-400">{String(v)}</span>
        </div>
      ))}
    </div>
  )
}

export function TimelineEventItem({ event }: { event: TimelineEvent }) {
  const cfg = TIMELINE_EVENT_CONFIG[event.eventType] ?? {
    label: event.eventType, color: 'text-slate-400', dot: 'bg-slate-400',
  }

  return (
    <div className="flex gap-4">
      <div className="shrink-0 w-14 flex justify-center pt-4">
        <div className={cn('w-3 h-3 rounded-full border-2 border-surface-DEFAULT z-10', cfg.dot)} />
      </div>
      <div className="flex-1 bg-surface-card border border-surface-border rounded-xl p-4 mb-2 hover:border-brand-500/20 transition-colors">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {event.user && <Avatar name={event.user.fullName} size="xs" />}
            <span className="text-xs font-medium text-white">{event.user?.fullName ?? 'System'}</span>
            <span className={cn('inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-white/5', cfg.color)}>
              <span className={cn('w-1.5 h-1.5 rounded-full', cfg.dot)} />
              {cfg.label}
            </span>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[10px] text-slate-500">{formatRelative(event.eventTimestamp)}</div>
            <div className="text-[10px] text-slate-600 font-mono">{formatDate(event.eventTimestamp, 'MMM d, HH:mm:ss')}</div>
          </div>
        </div>

        {event.durationSinceLastEvent != null && event.durationSinceLastEvent > 0 && (
          <div className="mt-1.5 text-[10px] text-slate-500 flex items-center gap-1.5">
            <span className="w-4 h-px bg-slate-700" />
            Δ since last event: <span className="text-slate-400 font-mono">{formatDuration(event.durationSinceLastEvent)}</span>
          </div>
        )}

        <DiffView prev={event.previousValue} next={event.newValue} />
      </div>
    </div>
  )
}
