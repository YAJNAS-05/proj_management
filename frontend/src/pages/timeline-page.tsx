import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Activity } from 'lucide-react'
import { Spinner, EmptyState } from '~/components/ui'
import { Button } from '~/components/ui'
import { TimelineEventItem } from '~/components/features/timeline/timeline-event-item'
import { timelineApi, projectsApi } from '@/api'

export default function TimelinePage() {
  const { id: projectId = '' } = useParams()
  const [page, setPage] = useState(0)

  const { data: project } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => projectsApi.get(projectId),
    enabled: !!projectId,
  })

  const { data: timeline, isLoading } = useQuery({
    queryKey: ['timeline', projectId, page],
    queryFn: () => timelineApi.byProject(projectId, page),
    enabled: !!projectId,
  })

  const events    = timeline?.content    ?? []
  const totalPages = timeline?.totalPages ?? 0

  return (
    <div className="p-6 max-w-4xl mx-auto animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-2 text-xs text-slate-500">
        <Link
          to={`/projects/${projectId}`}
          className="flex items-center gap-1 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3 h-3" />
          {project?.name ?? 'Project'}
        </Link>
      </div>

      <div className="flex items-center gap-2 mb-1">
        <Activity className="w-5 h-5 text-indigo-400" />
        <h1 className="text-2xl font-bold text-white">Timeline</h1>
      </div>
      <p className="text-sm text-slate-500 mb-6">
        {timeline?.totalElements ?? 0} events · {project?.name}
      </p>

      {isLoading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={<Activity className="w-12 h-12" />}
          title="No timeline events yet"
          description="Events appear here as you create tasks, track time, and update statuses"
        />
      ) : (
        <>
          {/* Vertical feed */}
          <div className="relative">
            <div className="absolute left-[26px] top-0 bottom-0 w-px bg-[#2a2a35]" />
            <div className="space-y-1">
              {events.map(event => (
                <TimelineEventItem key={event.id} event={event} />
              ))}
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-8">
              <Button size="sm" onClick={() => setPage(p => p - 1)} disabled={page === 0}>
                Previous
              </Button>
              <span className="text-xs text-slate-500">
                Page {page + 1} of {totalPages}
              </span>
              <Button size="sm" onClick={() => setPage(p => p + 1)} disabled={page >= totalPages - 1}>
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
