import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Plus, Activity, List, LayoutGrid, ArrowLeft } from 'lucide-react'
import { Button } from '~/components/ui'
import { Spinner, EmptyState } from '~/components/ui'
import { TaskCard } from '~/components/features/tasks/task-card'
import { CreateTaskModal } from '~/components/features/tasks/create-task-modal'
import { useProject } from '@/hooks/use-projects'
import { useProjectTasks, useUpdateTaskStatus } from '@/hooks/use-tasks'
import { KANBAN_COLUMNS, TASK_STATUS_CONFIG, PROJECT_STATUS_CONFIG } from '@/constants'
import { cn } from '@/utils'
import type { Task, TaskStatus } from '@/types'

export default function ProjectDetailPage() {
  const { id = '' } = useParams()
  const [view, setView] = useState<'kanban' | 'list'>('kanban')
  const [showCreate, setShowCreate] = useState(false)
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>('TODO')

  const { data: project, isLoading: projectLoading } = useProject(id)
  const { data: tasks = [], isLoading: tasksLoading } = useProjectTasks(id)
  const updateStatus = useUpdateTaskStatus(id)

  const tasksByStatus = KANBAN_COLUMNS.reduce((acc, col) => {
    acc[col.status] = tasks.filter(t => t.status === col.status)
    return acc
  }, {} as Record<TaskStatus, Task[]>)

  if (projectLoading) return <div className="flex justify-center py-20"><Spinner /></div>
  if (!project) return <div className="p-6 text-slate-500">Project not found</div>

  const statusCfg = PROJECT_STATUS_CONFIG[project.status]

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#1e1e26] flex-shrink-0">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
          <Link to="/projects" className="hover:text-white transition-colors flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" /> Projects
          </Link>
          <span>/</span>
          <span className="text-white">{project.name}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full" style={{ background: project.color || '#6366f1' }} />
            <h1 className="text-xl font-bold text-white">{project.name}</h1>
            <span className={cn('inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium', statusCfg.bg, statusCfg.color)}>
              {statusCfg.label}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link to={`/projects/${id}/timeline`}>
              <Button variant="ghost" size="sm">
                <Activity className="w-3.5 h-3.5" /> Timeline
              </Button>
            </Link>
            <Button variant="primary" size="sm" onClick={() => { setDefaultStatus('TODO'); setShowCreate(true) }}>
              <Plus className="w-3.5 h-3.5" /> Add Task
            </Button>
          </div>
        </div>

        {/* View toggle */}
        <div className="flex gap-1 mt-3">
          {([['kanban', LayoutGrid], ['list', List]] as const).map(([v, Icon]) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize',
                view === v ? 'bg-indigo-500/15 text-indigo-400' : 'text-slate-500 hover:text-white'
              )}
            >
              <Icon className="w-3.5 h-3.5" />{v}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {tasksLoading ? (
          <div className="flex justify-center py-12"><Spinner /></div>
        ) : view === 'kanban' ? (
          /* Kanban */
          <div className="flex gap-3 h-full min-w-max pb-4">
            {KANBAN_COLUMNS.map(col => {
              const cfg = TASK_STATUS_CONFIG[col.status]
              const colTasks = tasksByStatus[col.status] ?? []
              return (
                <div key={col.status} className="flex flex-col w-72 flex-shrink-0">
                  <div className="flex items-center gap-2 mb-2 px-1">
                    <div className={cn('w-2 h-2 rounded-full', cfg.bg.replace('/20', ''))} />
                    <span className={cn('text-xs font-semibold', cfg.color)}>{col.label}</span>
                    <span className="ml-auto text-[10px] text-slate-600 bg-[#1e1e26] rounded-full px-1.5 py-0.5">
                      {colTasks.length}
                    </span>
                  </div>
                  <div className="flex-1 p-2 rounded-xl bg-[#0c0c0e] border border-[#1e1e26] space-y-2 min-h-[100px]">
                    {colTasks.map(task => <TaskCard key={task.id} task={task} />)}
                    <button
                      onClick={() => { setDefaultStatus(col.status); setShowCreate(true) }}
                      className="w-full py-2 text-xs text-slate-700 hover:text-slate-400 flex items-center justify-center gap-1 border border-dashed border-[#2a2a35] rounded-lg hover:border-indigo-500/30 transition-colors"
                    >
                      <Plus className="w-3 h-3" /> Add
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          /* List */
          <div className="max-w-4xl bg-[#16161a] border border-[#2a2a35] rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#2a2a35]">
                  {['Task', 'Status', 'Priority', 'Assignee', 'Due Date'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tasks.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-12 text-slate-500 text-sm">No tasks yet</td></tr>
                ) : tasks.map(task => {
                  const sc = TASK_STATUS_CONFIG[task.status]
                  return (
                    <tr key={task.id} className="border-b border-[#1e1e26] hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-4">
                        <Link to={`/tasks/${task.id}`} className="text-white hover:text-indigo-400 transition-colors font-medium">
                          {task.title}
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <span className={cn('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', sc.bg, sc.color)}>
                          {sc.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-400">{task.priority}</td>
                      <td className="py-3 px-4 text-xs text-slate-400">{task.assignee?.fullName || '—'}</td>
                      <td className="py-3 px-4 text-xs text-slate-400">{task.dueDate || '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CreateTaskModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        projectId={id}
        defaultStatus={defaultStatus}
      />
    </div>
  )
}
