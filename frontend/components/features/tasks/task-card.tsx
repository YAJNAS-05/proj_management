import { Link } from 'react-router-dom'
import { Calendar } from 'lucide-react'
import { Avatar } from '~/components/ui'
import { PRIORITY_CONFIG } from '@/constants'
import { formatDate } from '@/utils'
import { cn } from '~/lib/utils'
import type { Task } from '@/types'

export function TaskCard({ task }: { task: Task }) {
  const priority = PRIORITY_CONFIG[task.priority]

  return (
    <Link to={`/tasks/${task.id}`} className="block group">
      <div className="bg-surface-card border border-surface-border rounded-lg p-3 hover:border-brand-500/30 transition-all">
        <div className="mb-2">
          <span className={cn('inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium border', priority.color, priority.bg, priority.border)}>
            <span className={cn('w-1 h-1 rounded-full', priority.dot)} />
            {priority.label}
          </span>
        </div>

        <p className="text-sm text-white font-medium group-hover:text-brand-400 transition-colors line-clamp-2 mb-2">
          {task.title}
        </p>

        <div className="flex items-center justify-between">
          {task.dueDate ? (
            <span className="flex items-center gap-1 text-[10px] text-slate-500">
              <Calendar className="w-3 h-3" />
              {formatDate(task.dueDate, 'MMM d')}
            </span>
          ) : <span />}
          {task.assignee && <Avatar name={task.assignee.fullName} size="xs" />}
        </div>
      </div>
    </Link>
  )
}
