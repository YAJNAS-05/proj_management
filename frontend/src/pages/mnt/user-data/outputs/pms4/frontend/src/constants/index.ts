import type { Priority, TaskStatus, ProjectStatus } from '@/types'

export const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; bg: string; dot: string; border: string }> = {
  CRITICAL: { label: 'Critical', color: 'text-red-400',    bg: 'bg-red-400/10',    dot: 'bg-red-400',    border: 'border-red-400/20'    },
  HIGH:     { label: 'High',     color: 'text-orange-400', bg: 'bg-orange-400/10', dot: 'bg-orange-400', border: 'border-orange-400/20' },
  MEDIUM:   { label: 'Medium',   color: 'text-yellow-400', bg: 'bg-yellow-400/10', dot: 'bg-yellow-400', border: 'border-yellow-400/20' },
  LOW:      { label: 'Low',      color: 'text-emerald-400',bg: 'bg-emerald-400/10',dot: 'bg-emerald-400',border: 'border-emerald-400/20'},
}

export const TASK_STATUS_CONFIG: Record<TaskStatus, { label: string; color: string; bg: string; border: string }> = {
  TODO:        { label: 'To Do',       color: 'text-slate-300',  bg: 'bg-slate-600/30',   border: 'border-slate-600/30'   },
  IN_PROGRESS: { label: 'In Progress', color: 'text-blue-400',   bg: 'bg-blue-500/20',    border: 'border-blue-500/20'    },
  IN_REVIEW:   { label: 'In Review',   color: 'text-purple-400', bg: 'bg-purple-500/20',  border: 'border-purple-500/20'  },
  DONE:        { label: 'Done',        color: 'text-emerald-400',bg: 'bg-emerald-500/20', border: 'border-emerald-500/20' },
  CANCELLED:   { label: 'Cancelled',   color: 'text-slate-500',  bg: 'bg-slate-600/20',   border: 'border-slate-600/20'   },
}

export const PROJECT_STATUS_CONFIG: Record<ProjectStatus, { label: string; color: string; bg: string }> = {
  ACTIVE:    { label: 'Active',    color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  ON_HOLD:   { label: 'On Hold',   color: 'text-yellow-400',  bg: 'bg-yellow-400/10'  },
  COMPLETED: { label: 'Completed', color: 'text-blue-400',    bg: 'bg-blue-400/10'    },
  ARCHIVED:  { label: 'Archived',  color: 'text-slate-500',   bg: 'bg-slate-500/10'   },
}

export const TIMELINE_EVENT_CONFIG: Record<string, { label: string; color: string; dot: string }> = {
  TIMER_STARTED:   { label: 'Started',  color: 'text-emerald-400', dot: 'bg-emerald-400' },
  TIMER_PAUSED:    { label: 'Paused',   color: 'text-amber-400',   dot: 'bg-amber-400'   },
  TIMER_RESUMED:   { label: 'Resumed',  color: 'text-blue-400',    dot: 'bg-blue-400'    },
  TIMER_STOPPED:   { label: 'Stopped',  color: 'text-red-400',     dot: 'bg-red-400'     },
  STATUS_CHANGED:  { label: 'Status ↔', color: 'text-purple-400',  dot: 'bg-purple-400'  },
  TASK_CREATED:    { label: 'Created',  color: 'text-brand-400',   dot: 'bg-brand-500'   },
  PROJECT_CREATED: { label: 'Created',  color: 'text-brand-400',   dot: 'bg-brand-500'   },
  PROJECT_UPDATED: { label: 'Updated',  color: 'text-slate-300',   dot: 'bg-slate-400'   },
  ASSIGNEE_CHANGED:{ label: 'Assigned', color: 'text-cyan-400',    dot: 'bg-cyan-400'    },
}

export const KANBAN_COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: 'TODO',        label: 'To Do'      },
  { status: 'IN_PROGRESS', label: 'In Progress'},
  { status: 'IN_REVIEW',   label: 'In Review'  },
  { status: 'DONE',        label: 'Done'       },
]

export const PROJECT_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b',
  '#10b981', '#3b82f6', '#ef4444', '#14b8a6',
]
