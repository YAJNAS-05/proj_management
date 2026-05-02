import { Link } from 'react-router-dom'
import { Calendar } from 'lucide-react'
import { Card } from '~/components/ui'
import { PRIORITY_CONFIG, PROJECT_STATUS_CONFIG } from '@/constants'
import { formatDate } from '@/utils'
import { cn } from '~/lib/utils'
import type { Project } from '@/types'

export function ProjectCard({ project }: { project: Project }) {
  const status   = PROJECT_STATUS_CONFIG[project.status]
  const priority = PRIORITY_CONFIG[project.priority]

  return (
    <Link to={`/projects/${project.id}`} className="block group">
      <Card hover className="overflow-hidden">
        {/* Colour accent */}
        <div
          className="h-1 -mx-5 -mt-5 mb-4 rounded-t-xl"
          style={{ background: project.color ?? '#6366f1' }}
        />

        <h3 className="font-semibold text-white group-hover:text-brand-400 transition-colors line-clamp-1 mb-1">
          {project.name}
        </h3>

        {project.description && (
          <p className="text-xs text-slate-500 line-clamp-2 mb-3">{project.description}</p>
        )}

        <div className="flex items-center gap-2 flex-wrap mt-3">
          <span className={cn('inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium', status.bg, status.color)}>
            {status.label}
          </span>
          <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border', priority.color, priority.bg, priority.border)}>
            <span className={cn('w-1.5 h-1.5 rounded-full', priority.dot)} />
            {priority.label}
          </span>
        </div>

        {project.dueDate && (
          <div className="mt-3 pt-3 border-t border-surface-border flex items-center gap-1.5 text-xs text-slate-500">
            <Calendar className="w-3 h-3" />
            Due {formatDate(project.dueDate)}
          </div>
        )}
      </Card>
    </Link>
  )
}
