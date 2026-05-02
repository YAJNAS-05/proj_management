import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Send, MessageSquare, Clock, Tag, Calendar, User, ArrowLeft } from 'lucide-react'
import { Button } from '~/components/ui'
import { Input } from '~/components/ui'
import { Avatar, Card, Spinner } from '~/components/ui'
import { TimerControls } from '~/components/features/timer/timer-controls'
import { useTask, useTaskComments, useTaskTimers, useAddComment, useUpdateTaskStatus } from '@/hooks/use-tasks'
import { PRIORITY_CONFIG, TASK_STATUS_CONFIG } from '@/constants'
import { formatDate, formatRelative, formatDuration, cn } from '@/utils'
import type { TaskStatus } from '@/types'

export default function TaskDetailPage() {
  const { id = '' } = useParams()
  const [activeTab, setActiveTab] = useState<'comments' | 'timer' | 'sessions'>('comments')
  const [commentText, setCommentText] = useState('')

  const { data: task, isLoading } = useTask(id)
  const { data: comments = [] } = useTaskComments(id)
  const { data: sessions = [] } = useTaskTimers(id)
  const addComment = useAddComment(id)
  const updateStatus = useUpdateTaskStatus(task?.project?.id || '')

  if (isLoading) return <div className="flex justify-center py-20"><Spinner /></div>
  if (!task) return <div className="p-6 text-slate-500">Task not found</div>

  const priorityCfg = PRIORITY_CONFIG[task.priority]
  const statusCfg   = TASK_STATUS_CONFIG[task.status]
  const totalTime   = sessions.reduce((acc, s) => acc + s.totalDurationSeconds, 0)

  const handleComment = () => {
    if (!commentText.trim()) return
    addComment.mutate(commentText, { onSuccess: () => setCommentText('') })
  }

  return (
    <div className="max-w-5xl mx-auto p-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-5 text-xs text-slate-500">
        {task.project && (
          <Link to={`/projects/${task.project.id}`} className="flex items-center gap-1 hover:text-white transition-colors">
            <ArrowLeft className="w-3 h-3" /> {task.project.name}
          </Link>
        )}
        <span>/</span>
        <span className="text-slate-300 truncate max-w-xs">{task.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main */}
        <div className="lg:col-span-2 space-y-5">
          {/* Task header */}
          <Card>
            <div className="flex items-start gap-3 mb-4">
              <div className="flex-1">
                <h1 className="text-xl font-bold text-white mb-2">{task.title}</h1>
                {task.description && (
                  <p className="text-sm text-slate-400 leading-relaxed">{task.description}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {/* Priority badge */}
              <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border', priorityCfg.color, priorityCfg.bg, priorityCfg.border)}>
                <span className={cn('w-1.5 h-1.5 rounded-full', priorityCfg.dot)} />
                {priorityCfg.label}
              </span>
              {/* Status dropdown */}
              <select
                value={task.status}
                onChange={e => updateStatus.mutate({ taskId: id, status: e.target.value as TaskStatus })}
                className={cn(
                  'px-2 py-0.5 rounded-md text-xs font-medium border bg-transparent cursor-pointer appearance-none',
                  statusCfg.bg, statusCfg.color, statusCfg.border
                )}
              >
                {(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE', 'CANCELLED'] as TaskStatus[]).map(s => (
                  <option key={s} value={s} className="bg-[#16161a] text-white">{s.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
          </Card>

          {/* Tabs */}
          <Card padding={false} className="overflow-hidden">
            <div className="flex border-b border-[#2a2a35]">
              {([
                ['comments', MessageSquare, 'Comments'],
                ['timer',    Clock,         'Timer'],
                ['sessions', Clock,         'Sessions'],
              ] as const).map(([tab, Icon, label]) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={cn(
                    'flex items-center gap-1.5 px-4 py-3 text-xs font-medium border-b-2 transition-colors',
                    activeTab === tab
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-slate-500 hover:text-white'
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />{label}
                </button>
              ))}
            </div>

            <div className="p-5">
              {/* Comments Tab */}
              {activeTab === 'comments' && (
                <div className="space-y-4">
                  {comments.length === 0 && (
                    <p className="text-slate-500 text-sm text-center py-6">No comments yet. Start the conversation.</p>
                  )}
                  {comments.map(c => (
                    <div key={c.id} className="flex gap-3">
                      <Avatar name={c.user?.fullName || 'U'} size="sm" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium text-white">{c.user?.fullName}</span>
                          <span className="text-xs text-slate-500">{formatRelative(c.createdAt)}</span>
                        </div>
                        <div className="text-sm text-slate-300 bg-[#0f0f11] rounded-lg p-3 border border-[#1e1e26]">
                          {c.content}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="flex gap-2 pt-2 border-t border-[#2a2a35]">
                    <Input
                      placeholder="Add a comment..."
                      value={commentText}
                      onChange={e => setCommentText(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleComment()}
                    />
                    <Button
                      variant="primary"
                      size="md"
                      onClick={handleComment}
                      loading={addComment.isPending}
                      disabled={!commentText.trim()}
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Timer Tab */}
              {activeTab === 'timer' && (
                <TimerControls taskId={id} />
              )}

              {/* Sessions Tab */}
              {activeTab === 'sessions' && (
                <div className="space-y-2">
                  <div className="text-xs text-slate-500 mb-3">
                    Total logged: <span className="text-white font-medium">{formatDuration(totalTime)}</span>
                  </div>
                  {sessions.length === 0 && (
                    <p className="text-slate-500 text-sm py-4">No time sessions yet</p>
                  )}
                  {sessions.map(s => (
                    <div key={s.id} className="flex items-center gap-3 p-3 rounded-lg bg-[#0f0f11] border border-[#1e1e26] text-xs">
                      <div className={cn(
                        'w-1.5 h-1.5 rounded-full flex-shrink-0',
                        s.state === 'RUNNING' ? 'bg-indigo-500 animate-pulse' :
                        s.state === 'PAUSED' ? 'bg-amber-400' : 'bg-slate-600'
                      )} />
                      <span className="text-slate-400">{formatDate(s.createdAt, 'MMM d, HH:mm')}</span>
                      {s.notes && <span className="text-slate-600 truncate flex-1">{s.notes}</span>}
                      {s.billable && <span className="text-emerald-400 ml-auto">Billable</span>}
                      <span className="font-mono text-white tabular-nums">{formatDuration(s.totalDurationSeconds)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Sidebar details */}
        <Card className="h-fit">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Details</h3>
          <dl className="space-y-3">
            {[
              { label: 'Assignee', value: task.assignee?.fullName || '—', icon: User },
              { label: 'Reporter', value: task.reporter?.fullName || '—', icon: User },
              { label: 'Start Date', value: formatDate(task.startDate), icon: Calendar },
              { label: 'Due Date', value: formatDate(task.dueDate), icon: Calendar },
              { label: 'Est. Hours', value: task.estimatedHours ? `${task.estimatedHours}h` : '—', icon: Clock },
              { label: 'Time Logged', value: formatDuration(totalTime), icon: Clock },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-start gap-2">
                <Icon className="w-3.5 h-3.5 text-slate-600 mt-0.5 flex-shrink-0" />
                <div>
                  <dt className="text-[10px] text-slate-600">{label}</dt>
                  <dd className="text-xs text-slate-300">{value}</dd>
                </div>
              </div>
            ))}

            {task.tags && task.tags.length > 0 && (
              <div className="flex items-start gap-2 pt-2 border-t border-[#2a2a35]">
                <Tag className="w-3.5 h-3.5 text-slate-600 mt-0.5 flex-shrink-0" />
                <div>
                  <dt className="text-[10px] text-slate-600 mb-1">Tags</dt>
                  <dd className="flex gap-1 flex-wrap">
                    {task.tags.map(tag => (
                      <span key={tag} className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] text-indigo-400 bg-indigo-500/10 border border-indigo-500/20">
                        {tag}
                      </span>
                    ))}
                  </dd>
                </div>
              </div>
            )}
          </dl>
        </Card>
      </div>
    </div>
  )
}
